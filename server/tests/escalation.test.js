process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
process.env.ESCALATION_STEP_HOURS = '24';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const Grievance = require('../models/Grievance');
const { createGrievance } = require('../services/grievanceService');
const { runAutoEscalation } = require('../services/escalationService');
const { signToken } = require('../utils/token');

const uri = process.env.TEST_MONGO_URI;
test('escalation', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_escalation' });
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
    const create = () => createGrievance(citizen._id, { title: 'Broken pipe', description: 'Water is leaking badly.', category: 'Water Supply' });
    const [manual, overdue, closed] = [await create(), await create(), await create()];
    const hoursAgo = (h) => new Date(Date.now() - h * 3600000);
    await Grievance.updateOne({ _id: closed._id }, { dueAt: hoursAgo(100), status: 'Resolved' });

    const escalate = (body) => call('PATCH', `/admin/grievances/${manual._id}/escalate`, body);
    assert.equal((await escalate({})).status, 400);
    assert.equal((await escalate({ reason: 'Citizen reports flooding' })).data.grievance.escalationLevel, 1);
    assert.equal((await escalate({ reason: 'Still flooding', level: 1 })).status, 409);
    assert.equal((await escalate({ reason: 'Still flooding', level: 3 })).data.grievance.status, 'Escalated');
    assert.equal((await escalate({ reason: 'Still flooding' })).status, 409);

    const seen = await call('GET', `/grievances/${manual._id}`, undefined, signToken(citizen));
    assert.ok(!JSON.stringify(seen).includes('flooding'));

    await Grievance.updateOne({ _id: overdue._id }, { dueAt: hoursAgo(1) });
    assert.equal(await runAutoEscalation(), 1);
    assert.equal(await runAutoEscalation(), 0);
    assert.equal(await runAutoEscalation(new Date(Date.now() + 24 * 3600000)), 1);
    const after = await Grievance.findById(overdue._id);
    assert.equal(after.escalationLevel, 2);
    assert.equal(after.escalations.length, 2);
    assert.equal(after.escalations[0].isAutomatic, true);
    assert.equal((await Grievance.findById(closed._id)).escalationLevel, 0);

    assert.equal((await call('GET', '/admin/escalations')).meta.total, 2);
    assert.equal((await call('GET', '/admin/escalations?level=3')).meta.total, 1);
    assert.equal((await call('POST', '/admin/escalations/run')).status, 200);
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
