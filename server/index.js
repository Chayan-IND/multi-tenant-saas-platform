require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectMaster = require('./config/db');
const resolveTenant = require('./middleware/resolveTenant');
const { getTenantModel } = require('./config/tenantDb');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'tenantos-api', time: new Date().toISOString() });
});

app.get('/api/tenant/config', resolveTenant, (req, res) => {
  const { slug, name, logo, primaryColor, accentColor } = req.tenant;
  res.json({ slug, name, logo, primaryColor, accentColor });
});

// TEMPORARY test route: proves each tenant reads and writes its OWN database
app.get('/api/tenant/db-test', resolveTenant, async (req, res) => {
  const Task = getTenantModel(req.tenant, 'Task');
  if ((await Task.countDocuments()) === 0) {
    await Task.create({ title: `First task for ${req.tenant.name}` });
  }
  const tasks = await Task.find().select('title status -_id');
  res.json({ tenant: req.tenant.slug, database: Task.db.name, tasks });
});

const PORT = process.env.PORT || 5000;
connectMaster()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });