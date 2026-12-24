require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectMaster = require('./config/db');
const resolveTenant = require('./middleware/resolveTenant');
const auth = require('./middleware/auth');
const { getTenantModel } = require('./config/tenantDb');

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in .env');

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

// Login: looks the user up ONLY in this tenant's database
app.post('/api/auth/login', resolveTenant, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const User = getTenantModel(req.tenant, 'User');
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user._id, tenant: req.tenant.slug, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Current user: needs a valid token that belongs to THIS tenant
app.get('/api/auth/me', resolveTenant, auth, (req, res) => {
  res.json({ tenant: req.user.tenant, role: req.user.role, userId: req.user.userId });
});

const PORT = process.env.PORT || 5000;
connectMaster()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });