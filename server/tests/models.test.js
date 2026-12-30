const { test } = require('node:test');
require('../config/env');
const assert = require('node:assert');
const { Types } = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Grievance = require('../models/Grievance');
const Feedback = require('../models/Feedback');

const id = () => new Types.ObjectId();
const valid = { user: id(), title: 'No water supply', description: 'No water for three days.', category: 'Water Supply' };

test('grievance defaults and ID format', () => {
  const g = new Grievance(valid);
  assert.equal(g.validateSync(), undefined);
  assert.equal(g.status, 'Submitted');
  assert.match(g.grievanceId, /^GRV-\d{8}-[0-9A-F]{6}$/);
});

test('invalid category and rating are rejected', () => {
  assert.ok(new Grievance({ ...valid, category: 'Other' }).validateSync().errors.category);
  for (const rating of [0, 6, 2.5]) {
    assert.ok(new Feedback({ grievance: id(), user: id(), rating }).validateSync().errors.rating);
  }
});

// Needs a real server. Uses and then drops a database named grievance_test.
const uri = process.env.TEST_MONGO_URI;
test('database behaviour', { skip: !uri && 'TEST_MONGO_URI not set' }, async (t) => {
  await connectDB(uri, { dbName: 'grievance_test' });
  try {
    await Promise.all([User.init(), Feedback.init(), Grievance.init()]);

    await t.test('password is hashed, hidden and comparable', async () => {
      const data = { name: 'Asha', email: 'Asha@Example.com', password: 'Secret123!' };
      const created = await User.create(data);
      assert.equal(created.toJSON().password, undefined);
      assert.equal((await User.findById(created._id)).password, undefined);
      const stored = await User.findById(created._id).select('+password');
      assert.notEqual(stored.password, data.password);
      assert.ok(await stored.comparePassword(data.password));
      await assert.rejects(User.create(data), { code: 11000 });
    });

    await t.test('second feedback for a grievance is blocked', async () => {
      const data = { grievance: id(), user: id(), rating: 4 };
      await Feedback.create(data);
      await assert.rejects(Feedback.create(data), { code: 11000 });
    });

    await t.test('stale concurrent update is rejected', async () => {
      const g = await Grievance.create(valid);
      const [a, b] = await Promise.all([Grievance.findById(g._id), Grievance.findById(g._id)]);
      a.status = 'Under Review'; await a.save();
      b.status = 'Rejected';
      await assert.rejects(b.save(), { name: 'VersionError' });
    });
  } finally {
    const { connection } = require('mongoose');
    await connection.dropDatabase();
    await disconnectDB();
  }
});
