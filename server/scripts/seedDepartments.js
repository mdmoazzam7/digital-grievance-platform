require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const Department = require('../models/Department');
const { CATEGORIES } = require('../constants');

(async () => {
  await connectDB();
  await Department.init();
  // Upsert: safe to run again, existing departments are not overwritten.
  const result = await Department.bulkWrite(CATEGORIES.map((name) => ({
    updateOne: { filter: { name }, update: { $setOnInsert: { name } }, upsert: true },
  })));
  console.log(`Departments added: ${result.upsertedCount}, total: ${await Department.countDocuments()}`);
})()
  .catch((error) => { console.error('Seeding failed:', error.message); process.exitCode = 1; })
  .finally(disconnectDB);
