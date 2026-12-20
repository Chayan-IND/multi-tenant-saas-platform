const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');

// Connects to the MASTER database, which only stores the list of tenants
async function connectMaster() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in .env');
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'tenantos_master' });
  console.log('Connected to master database: tenantos_master');
}

module.exports = connectMaster;