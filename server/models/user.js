const mongoose = require('mongoose');

// Schema only. Users live INSIDE each tenant's own database.
module.exports = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'manager', 'viewer'], default: 'viewer' },
  createdAt: { type: Date, default: Date.now },
});