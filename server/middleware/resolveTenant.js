const Tenant = require('../models/Tenant');

// Finds the tenant slug from: x-tenant header, then subdomain, then ?slug=
function getSlug(req) {
  if (req.headers['x-tenant']) return String(req.headers['x-tenant']);
  const host = (req.headers.host || '').split(':')[0];
  const parts = host.split('.');
  if (parts.length > 1 && parts[0] !== 'www' && !/^\d+$/.test(parts[0])) return parts[0];
  return String(req.query.slug || '');
}

module.exports = async function resolveTenant(req, res, next) {
  try {
    const slug = getSlug(req).toLowerCase().trim();
    if (!/^[a-z0-9-]{2,40}$/.test(slug)) {
      return res.status(400).json({ error: 'Tenant not specified' });
    }
    const tenant = await Tenant.findOne({ slug });
    if (!tenant) return res.status(404).json({ error: 'Workspace not found' });
    req.tenant = tenant; // later steps use this to pick the right database
    next();
  } catch (err) {
    next(err);
  }
};