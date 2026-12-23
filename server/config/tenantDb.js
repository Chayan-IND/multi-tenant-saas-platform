const mongoose = require('mongoose');
const taskSchema = require('../models/Task');

const schemas = { Task: taskSchema };

// Each tenant uses its own database (tenant.dbName), e.g. tenant_acme
function getTenantModel(tenant, modelName) {
  const conn = mongoose.connection.useDb(tenant.dbName, { useCache: true });
  return conn.models[modelName] || conn.model(modelName, schemas[modelName]);
}

module.exports = { getTenantModel };