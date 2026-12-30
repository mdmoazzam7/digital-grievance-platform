require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

(async () => {
  const { ADMIN_NAME = 'Administrator', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12 || Buffer.byteLength(ADMIN_PASSWORD) > 72) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of 12 to 72 characters in .env');
  }
  await connectDB();
  await User.init();
  const existing = await User.findOne({ email: ADMIN_EMAIL.trim().toLowerCase() });
  if (existing) return console.log(`No change: ${existing.email} already exists with role "${existing.role}"`);
  await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.log('Admin created');
})()
  .catch((error) => { console.error('Seeding failed:', error.message); process.exitCode = 1; })
  .finally(disconnectDB);
