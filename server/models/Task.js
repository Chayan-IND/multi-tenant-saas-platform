const mongoose = require('mongoose');

// Schema only. Each tenant database gets its own copy of this collection.
module.exports = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date },
  createdBy: { type: String },
  createdAt: { type: Date, default: Date.now },
});