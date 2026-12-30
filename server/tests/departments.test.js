process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const { createGrievance } = require('../services/grievanceService');
const { signToken } = require('../utils/token');

const uri = process.env.TEST_MONGO_URI;
test('departments and assignment', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_dept' });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  let token;
  const call = async (method, path, body, as = token) => {
    const res = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${as}`, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };

  try {
    const make = (email, role) => User.create({ name: 'Test', email, role, password: 'Secret123' });
    const citizen = await make('c@x.com');
    token = signToken(await make('a@x.com', 'admin'));
    const g = await createGrievance(citizen._id, { title: 'Broken pipe', description: 'Water is leaking badly.', category: 'Water Supply' });

    assert.equal((await call('GET', '/departments', undefined, signToken(citizen))).status, 403);
    const water = (await call('POST', '/departments', { name: 'Water Supply' })).data.department;
    const roads = (await call('POST', '/departments', { name: 'Roads' })).data.department;
    assert.equal((await call('POST', '/departments', { name: 'water supply' })).status, 409);
    const officer = (await call('POST', `/departments/${water._id}/officers`, { name: 'R. Sen' })).data.department.officers[0];

    const path = `/admin/grievances/${g._id}`;
    const assign = (body) => call('PATCH', `${path}/assign`, body);
    assert.equal((await assign({ departmentId: roads._id, officerId: officer._id })).status, 404);
    const first = await assign({ departmentId: water._id, officerId: officer._id });
    assert.equal(first.data.grievance.status, 'Assigned');
    assert.equal((await assign({ departmentId: water._id, officerId: officer._id })).status, 409);

    assert.equal((await call('DELETE', `/departments/${water._id}`)).status, 409);
    assert.equal((await call('PATCH', `/departments/${water._id}/officers/${officer._id}`, { isActive: false })).status, 409);
    assert.equal((await call('PATCH', `${path}/status`, { status: 'In Progress' })).status, 200);

    const moved = await assign({ departmentId: roads._id });
    assert.equal(moved.data.grievance.status, 'Assigned');
    assert.equal(moved.data.grievance.assignedOfficer, undefined);
    assert.equal((await call('DELETE', `/departments/${water._id}`)).data.department.isActive, false);
    assert.equal((await assign({ departmentId: water._id })).status, 409);

    const load = (await call('GET', '/departments/workload')).data;
    assert.equal(load.departments.find((d) => d.name === 'Roads').open, 1);
    assert.equal(load.unassigned.total, 0);
    assert.equal((await call('GET', '/departments/abc')).status, 400);
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
