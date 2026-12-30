process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const { errorHandler } = require('../middleware/errorMiddleware');

const uri = process.env.TEST_MONGO_URI;
test('authentication flow', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_auth' });
  // A throwaway admin-only route to check the role middleware.
  const probe = require('express')();
  probe.get('/admin', protect, authorize('admin'), (req, res) => res.json({}));
  probe.use(errorHandler);
  const servers = [app.listen(0), probe.listen(0)];
  const [api, admin] = servers.map((s) => `http://127.0.0.1:${s.address().port}`);

  const call = async (url, { method = 'GET', body, token } = {}) => {
    const res = await fetch(url, {
      method,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };
  const post = (path, body) => call(`${api}/api${path}`, { method: 'POST', body });

  try {
    await User.init();
    const account = { name: 'Asha', email: 'asha@example.com', password: 'Secret123' };

    assert.equal((await post('/auth/register', { ...account, role: 'admin' })).status, 400);
    assert.equal((await post('/auth/register')).status, 400);
    const reg = await post('/auth/register', account);
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.role, 'user');
    assert.equal(reg.data.user.password, undefined);
    assert.equal((await post('/auth/register', account)).status, 409);

    const creds = { email: account.email, password: account.password };
    assert.equal((await post('/auth/login', { ...creds, email: ['a@b.com'] })).status, 400);
    assert.equal((await post('/auth/login', { ...creds, password: 'wrong' })).status, 401);
    assert.equal((await post('/auth/admin/login', creds)).status, 401);
    const { token } = (await post('/auth/login', creds)).data;

    assert.equal((await call(`${api}/api/auth/me`)).status, 401);
    assert.equal((await call(`${api}/api/auth/me`, { token: `${token}x` })).status, 401);
    assert.equal((await call(`${api}/api/auth/me`, { token })).data.user.email, account.email);
    assert.equal((await call(`${admin}/admin`, { token })).status, 403);

    await User.create({ name: 'Admin', email: 'admin@example.com', password: 'AdminSecret123', role: 'admin' });
    const adminLogin = await post('/auth/admin/login', { email: 'admin@example.com', password: 'AdminSecret123' });
    assert.equal((await call(`${admin}/admin`, { token: adminLogin.data.token })).status, 200);

    const change = (currentPassword) => call(`${api}/api/users/change-password`,
      { method: 'PUT', token, body: { currentPassword, newPassword: 'NewSecret456' } });
    assert.equal((await change('wrong')).status, 400);
    const changed = await change(account.password);
    assert.equal(changed.status, 200);
    assert.equal((await call(`${api}/api/auth/me`, { token })).status, 401); // old token revoked
    assert.equal((await call(`${api}/api/auth/me`, { token: changed.data.token })).status, 200);

    let last;
    for (let i = 0; i < 11; i += 1) last = await post('/auth/login', { ...creds, password: 'wrong' });
    assert.equal(last.status, 429);
  } finally {
    servers.forEach((s) => s.close());
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
