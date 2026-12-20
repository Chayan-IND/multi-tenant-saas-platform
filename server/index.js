require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectMaster = require('./config/db');
const Tenant = require('./models/Tenant');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'tenantos-api', time: new Date().toISOString() });
});

// Returns the branding for one tenant. A middleware will replace ?slug= in the next step.
app.get('/api/tenant/config', async (req, res) => {
  const slug = String(req.query.slug || '').toLowerCase().trim();
  const tenant = await Tenant.findOne({ slug }).select('-_id -__v -dbName');
  if (!tenant) return res.status(404).json({ error: 'Workspace not found' });
  res.json(tenant);
});

const PORT = process.env.PORT || 5000;
connectMaster()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });