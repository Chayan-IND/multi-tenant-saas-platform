require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectMaster = require('./config/db');
const Tenant = require('./models/Tenant');
const { getTenantModel } = require('./config/tenantDb');

const users = {
  acme: [
    { name: 'Alice Admin', email: 'admin@acme.com', password: 'Admin@123', role: 'admin' },
    { name: 'Mark Manager', email: 'manager@acme.com', password: 'Manager@123', role: 'manager' },
    { name: 'Vera Viewer', email: 'viewer@acme.com', password: 'Viewer@123', role: 'viewer' },
  ],
  globex: [
    { name: 'Gina Admin', email: 'admin@globex.com', password: 'Admin@123', role: 'admin' },
    { name: 'Max Manager', email: 'manager@globex.com', password: 'Manager@123', role: 'manager' },
    { name: 'Victor Viewer', email: 'viewer@globex.com', password: 'Viewer@123', role: 'viewer' },
  ],
};

(async () => {
  await connectMaster();
  for (const slug of Object.keys(users)) {
    const tenant = await Tenant.findOne({ slug });
    if (!tenant) { console.log('Tenant not found:', slug); continue; }
    const User = getTenantModel(tenant, 'User');
    for (const u of users[slug]) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      await User.updateOne(
        { email: u.email },
        { name: u.name, email: u.email, role: u.role, passwordHash },
        { upsert: true }
      );
      console.log(`Seeded ${u.email} into ${tenant.dbName}`);
    }
  }
  await mongoose.disconnect();
  process.exit(0);
})().catch((err) => {
  console.error('Seed users failed:', err.message);
  process.exit(1);
});