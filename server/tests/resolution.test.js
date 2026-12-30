process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const Department = require('../models/Department');
const Feedback = require('../models/Feedback');
const { createGrievance } = require('../services/grievanceService');
const { signToken } = require('../utils/token');

const uri = process.env.TEST_MONGO_URI;
test('resolution and feedback', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_resolution' });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (as, method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${as}`, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, ...(await res.json()) };
  };

  try {
    await Feedback.init();
    const make = (email, role) => User.create({ name: 'Test', email, role, password: 'Secret123' });
    const citizen = await make('c@x.com');
    const [asha, ravi, admin] = [signToken(citizen), signToken(await make('r@x.com')), signToken(await make('a@x.com', 'admin'))];
    const water = await Department.create({ name: 'Water Supply' });
    const g = await createGrievance(citizen._id, { title: 'Broken pipe', description: 'Water is leaking badly.', category: 'Water Supply' });
    const path = `/admin/grievances/${g._id}`;
    const mine = `/grievances/${g._id}`;
    const rate = (token, body) => call(token, 'POST', `${mine}/feedback`, body);

    assert.equal((await rate(asha, { rating: 5 })).status, 409);
    await call(admin, 'PATCH', `${path}/assign`, { departmentId: String(water._id) });
    await call(admin, 'PATCH', `${path}/status`, { status: 'In Progress' });
    assert.equal((await call(admin, 'POST', `${path}/resolution-notes`, { description: 'Parts ordered' })).status, 200);
    assert.equal((await call(admin, 'PATCH', `${path}/status`, { status: 'Resolved' })).status, 400);
    assert.equal((await call(admin, 'PATCH', `${path}/status`, { status: 'Resolved', remarks: 'Pipe replaced' })).status, 200);
    assert.equal((await call(admin, 'POST', `${path}/resolution-notes`, { description: 'Too late' })).status, 409);

    const seen = (await call(asha, 'GET', mine)).data.grievance;
    assert.equal(seen.resolutionDetails, 'Pipe replaced');
    assert.ok(seen.resolvedAt);
    assert.equal(seen.resolutions.length, 2);
    assert.equal(seen.feedback, null);

    for (const rating of [0, 6, 2.5, '5', [5]]) assert.equal((await rate(asha, { rating })).status, 400);
    assert.equal((await rate(ravi, { rating: 1 })).status, 404);
    assert.equal((await rate(admin, { rating: 1 })).status, 403);
    const both = await Promise.all([rate(asha, { rating: 4, comment: 'Good' }), rate(asha, { rating: 4 })]);
    assert.deepEqual(both.map((r) => r.status).sort(), [201, 409]);

    assert.equal((await call(asha, 'GET', mine)).data.grievance.feedback.rating, 4);
    assert.equal((await call(admin, 'GET', path)).data.feedback.rating, 4);
    const list = await call(admin, 'GET', '/admin/feedback');
    assert.equal(list.data.summary.averageRating, 4);
    assert.equal(list.data.summary.distribution[4], 1);
    assert.equal((await call(admin, 'GET', '/admin/feedback?rating=1')).meta.total, 0);
    assert.equal((await call(asha, 'GET', '/admin/feedback')).status, 403);
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
