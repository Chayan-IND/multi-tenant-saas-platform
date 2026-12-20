require('dotenv').config();
const mongoose = require('mongoose');
const connectMaster = require('./config/db');
const Tenant = require('./models/Tenant');

const tenants = [
  { slug: 'acme', name: 'Acme Corp', logo: '🚀', primaryColor: '#4f46e5', accentColor: '#8b5cf6', dbName: 'tenant_acme' },
  { slug: 'globex', name: 'Globex Inc', logo: '🌍', primaryColor: '#059669', accentColor: '#14b8a6', dbName: 'tenant_globex' },
];

(async () => {
  await connectMaster();
  for (const t of tenants) {
    await Tenant.updateOne({ slug: t.slug }, t, { upsert: true });
    console.log('Seeded tenant:', t.slug);
  }
  await mongoose.disconnect();
  process.exit(0);
})().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});