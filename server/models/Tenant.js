const mongoose = require('mongoose');

// One document per company. Each company also gets its own database (dbName).
const tenantSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true },
  logo: { type: String, default: '🏢' },
  primaryColor: { type: String, default: '#4f46e5' },
  accentColor: { type: String, default: '#8b5cf6' },
  dbName: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Tenant', tenantSchema);