process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const Grievance = require('../models/Grievance');
const { createGrievance } = require('../services/grievanceService');
const { signToken } = require('../utils/token');

const uri = process.env.TEST_MONGO_URI;
test('admin portal', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_admin' });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/admin/grievances`;
  const call = async (token, method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };

  try {
    const make = (email, role) => User.create({ name: 'Test', email, role, password: 'Secret123' });
    const citizen = await make('c@x.com');
    const admin = signToken(await make('a@x.com', 'admin'));
    const a = await createGrievance(citizen._id, { title: 'Broken (pipe)', description: 'Water is leaking badly.', category: 'Water Supply' });
    await createGrievance(citizen._id, { title: 'Street light', description: 'The light has been off.', category: 'Electricity' });

    assert.equal((await call(signToken(citizen), 'GET', '')).status, 403);
    assert.equal((await call(admin, 'GET', '')).meta.total, 2);
    assert.equal((await call(admin, 'GET', '?q=(pipe)')).meta.total, 1);
    assert.equal((await call(admin, 'GET', '?q=.*')).meta.total, 0);
    assert.equal((await call(admin, 'GET', '?category=Electricity&status=Submitted')).meta.total, 1);
    assert.equal((await call(admin, 'GET', '?overdue=true')).meta.total, 0);
    await Grievance.updateOne({ _id: a._id }, { dueAt: new Date(Date.now() - 1000) });
    assert.equal((await call(admin, 'GET', '?overdue=true')).meta.total, 1);
    assert.equal((await call(admin, 'GET', '?from=2000-01-01&to=2000-01-02')).meta.total, 0);
    assert.equal((await call(admin, 'GET', '?from=2026-13-01')).status, 400);

    const path = `/${a.grievanceId}`;
    const detail = await call(admin, 'GET', path);
    assert.equal(detail.data.grievance.user.email, 'c@x.com');
    assert.equal(detail.data.grievance.user.password, undefined);
    assert.deepEqual(detail.data.allowedStatuses, ['Under Review', 'Rejected']);

    const set = (body) => call(admin, 'PATCH', `${path}/status`, body);
    assert.equal((await set({ status: 'Resolved', remarks: 'Fixed' })).status, 409);
    assert.equal((await set({ status: 'In Progress' })).status, 409);
    assert.equal((await set({ status: 'Under Review' })).data.grievance.status, 'Under Review');
    assert.equal((await set({ status: 'Rejected' })).status, 400);

    const priority = await call(admin, 'PATCH', `${path}/priority`, { priority: 'Critical' });
    assert.equal(priority.status, 200);
    const g = priority.data.grievance;
    assert.equal(new Date(g.dueAt) - new Date(g.createdAt), 24 * 3600000);

    assert.equal((await set({ status: 'Rejected', remarks: 'Duplicate report' })).status, 200);
    assert.equal((await set({ status: 'Under Review' })).status, 409);
    assert.equal((await call(admin, 'PATCH', `${path}/priority`, { priority: 'Low' })).status, 409);
    assert.equal((await call(admin, 'GET', '/GRV-0')).status, 404);
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
