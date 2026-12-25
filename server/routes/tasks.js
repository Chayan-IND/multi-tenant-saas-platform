const express = require('express');
const mongoose = require('mongoose');
const { getTenantModel } = require('../config/tenantDb');

const router = express.Router();

// Viewers can only read. Admins and managers can change tasks.
function canEdit(req, res, next) {
  if (!['admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'You do not have permission to do this' });
  }
  next();
}

function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid task id' });
  }
  next();
}

// Only these fields can be set from the request body
function pick(body) {
  const out = {};
  for (const key of ['title', 'description', 'status', 'priority', 'dueDate']) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

router.get('/', async (req, res) => {
  const Task = getTenantModel(req.tenant, 'Task');
  res.json(await Task.find().sort({ createdAt: -1 }));
});

router.post('/', canEdit, async (req, res) => {
  try {
    const Task = getTenantModel(req.tenant, 'Task');
    const task = await Task.create({ ...pick(req.body), createdBy: req.user.userId });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id', canEdit, validId, async (req, res) => {
  try {
    const Task = getTenantModel(req.tenant, 'Task');
    const task = await Task.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', canEdit, validId, async (req, res) => {
  const Task = getTenantModel(req.tenant, 'Task');
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json({ deleted: true });
});

module.exports = router;