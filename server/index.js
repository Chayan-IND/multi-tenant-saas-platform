require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectMaster = require('./config/db');
const resolveTenant = require('./middleware/resolveTenant');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'tenantos-api', time: new Date().toISOString() });
});

// Returns the branding for the tenant found by the middleware
app.get('/api/tenant/config', resolveTenant, (req, res) => {
  const { slug, name, logo, primaryColor, accentColor } = req.tenant;
  res.json({ slug, name, logo, primaryColor, accentColor });
});

const PORT = process.env.PORT || 5000;
connectMaster()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });