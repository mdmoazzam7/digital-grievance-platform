process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-chars';
const { test } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const Grievance = require('../models/Grievance');
const Department = require('../models/Department');
const Feedback = require('../models/Feedback');
const { analytics } = require('../services/analyticsService');
const { signToken } = require('../utils/token');

const uri = process.env.TEST_MONGO_URI;
test('analytics', { skip: !uri && 'TEST_MONGO_URI not set' }, async () => {
  await connectDB(uri, { dbName: 'grievance_test_analytics' });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/admin`;
  const get = async (token, path) => {
    const res = await fetch(base + path, { headers: { Authorization: `Bearer ${token}` } });
    return { status: res.status, ...(await res.json()) };
  };

  try {
    const admin = signToken(await User.create({ name: 'Admin', email: 'a@x.com', role: 'admin', password: 'Secret123' }));
    const empty = (await get(admin, '/dashboard')).data;
    assert.equal(empty.total, 0);
    assert.equal(empty.averageResolutionHours, null);

    const water = await Department.create({ name: 'Water Supply' });
    const at = (s) => new Date(s);
    const row = (n, data) => ({ _id: new mongoose.Types.ObjectId(), grievanceId: `T${n}`, category: 'Water Supply',
      escalationLevel: 0, dueAt: at('2030-01-01T00:00:00Z'), ...data });
    // Inserted directly so that dates are exact. 31 Aug 20:00 UTC is 1 Sept in India.
    const rows = [
      row(1, { status: 'Resolved', assignedDepartment: water._id, createdAt: at('2026-08-31T20:00:00Z'), resolvedAt: at('2026-09-02T20:00:00Z') }),
      row(2, { status: 'Escalated', escalationLevel: 2, assignedDepartment: water._id, createdAt: at('2026-10-05T00:00:00Z'), dueAt: at('2026-10-06T00:00:00Z') }),
      row(3, { status: 'Rejected', createdAt: at('2026-10-07T00:00:00Z') }),
      row(4, { status: 'In Progress', createdAt: at('2026-10-08T00:00:00Z') }),
    ];
    await Grievance.collection.insertMany(rows);
    await Feedback.create({ grievance: rows[0]._id, user: rows[0]._id, rating: 4 });

    const d = (await get(admin, '/dashboard')).data;
    assert.deepEqual(
      [d.total, d.pending, d.inProgress, d.resolved, d.rejected, d.escalated, d.overdue],
      [4, 2, 1, 1, 1, 1, 1]);
    assert.equal(d.resolutionRate, 25);
    assert.equal(d.averageResolutionHours, 48);
    assert.equal(d.averageRating, 4);

    const a = await analytics({ months: 3, now: at('2026-10-15T00:00:00Z') });
    assert.deepEqual(a.monthly, [
      { month: '2026-08', submitted: 0, resolved: 0 },
      { month: '2026-09', submitted: 1, resolved: 1 },
      { month: '2026-10', submitted: 3, resolved: 0 },
    ]);
    const [dept] = a.departmentPerformance;
    assert.deepEqual([dept.total, dept.open, dept.resolutionRate, dept.onTimeRate, dept.averageRating], [2, 1, 50, 100, 4]);
    assert.equal(a.departmentDistribution.at(-1).count, 2);

    assert.equal((await get(admin, '/analytics')).data.monthly.length, 12);
    assert.equal((await get(admin, '/analytics?months=99')).status, 400);
    assert.equal((await get('bad', '/dashboard')).status, 401);
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  }
});
