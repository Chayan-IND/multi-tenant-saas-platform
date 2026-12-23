const mongoose = require('mongoose');

// Schema only. Each tenant database gets its own copy of this collection.
module.exports = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  createdAt: { type: Date, default: Date.now },
});