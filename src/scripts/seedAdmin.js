require('dotenv').config();
const { connectDB } = require('../config/db');
const { User } = require('../models/User');

async function seedAdmin() {
  await connectDB();

  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const name = process.env.ADMIN_NAME || 'Store Admin';

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.isActive = true;
    if (password) {
      existing.password = password;
    }
    await existing.save();
    console.log(`Updated admin user: ${email}`);
  } else {
    await User.create({ name, email, password, role: 'admin' });
    console.log(`Created admin user: ${email}`);
  }

  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
