process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const { signToken } = require('../utils/token');

const uri = process.env.TEST_MONGO_URI;
test('user portal', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_user' });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (token, method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };

  try {
    const make = async (email, role) => signToken(await User.create({ name: 'Test', email, role, password: 'Secret123' }));
    const [asha, ravi, admin] = [await make('a@x.com'), await make('r@x.com'), await make('ad@x.com', 'admin')];
    const valid = { title: 'No water supply', description: 'No water for three days.', category: 'Water Supply' };

    for (const extra of [{ status: 'Resolved' }, { user: 'x' }, { assignedDepartment: 'x' }, { dueAt: '2030-01-01' }]) {
      assert.equal((await call(asha, 'POST', '/grievances', { ...valid, ...extra })).status, 400);
    }
    assert.equal((await call(asha, 'POST', '/grievances', { ...valid, category: 'Other' })).status, 400);
    assert.equal((await call('bad', 'POST', '/grievances', valid)).status, 401);
    assert.equal((await call(admin, 'POST', '/grievances', valid)).status, 403);

    const made = await call(asha, 'POST', '/grievances', { ...valid, priority: 'Critical' });
    assert.equal(made.status, 201);
    const g = made.data.grievance;
    assert.equal(g.status, 'Submitted');
    assert.ok(Math.abs(new Date(g.dueAt) - new Date(g.submittedAt) - 24 * 3600000) < 5000);
    assert.equal(g.timeline.length, 1);
    assert.equal(g.timeline[0].by, undefined);

    for (const id of [g._id, g.grievanceId]) {
      assert.equal((await call(asha, 'GET', `/grievances/${id}`)).status, 200);
      assert.equal((await call(ravi, 'GET', `/grievances/${id}`)).status, 404);
    }
    assert.equal((await call(asha, 'GET', '/grievances/nonsense')).status, 404);

    assert.equal((await call(asha, 'GET', '/grievances/my')).meta.total, 1);
    assert.equal((await call(ravi, 'GET', '/grievances/my')).meta.total, 0);
    assert.equal((await call(asha, 'GET', '/grievances/my?status=Resolved')).meta.total, 0);
    assert.equal((await call(asha, 'GET', '/grievances/my?limit=500')).status, 400);
    assert.equal((await call(asha, 'GET', '/grievances/my?user=x')).status, 400);

    assert.equal((await call(asha, 'PUT', '/users/profile', { role: 'admin' })).status, 400);
    assert.equal((await call(asha, 'PUT', '/users/profile', {})).status, 400);
    assert.equal((await call(asha, 'PUT', '/users/profile', { phone: '9000000000' })).data.user.phone, '9000000000');
    const profile = (await call(asha, 'GET', '/users/profile')).data.user;
    assert.equal(profile.role, 'user');
    assert.equal(profile.password, undefined);
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
