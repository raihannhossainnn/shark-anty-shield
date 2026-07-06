import { Router } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

const router = Router();

// License DB path (simple JSON file)
const LICENSE_DB_PATH = path.join(process.cwd(), 'data', 'licenses.json');

function loadLicenses(): Record<string, any> {
  try {
    if (!fs.existsSync(path.dirname(LICENSE_DB_PATH))) {
      fs.mkdirSync(path.dirname(LICENSE_DB_PATH), { recursive: true });
    }
    if (!fs.existsSync(LICENSE_DB_PATH)) return {};
    return JSON.parse(fs.readFileSync(LICENSE_DB_PATH, 'utf8'));
  } catch { return {}; }
}

function saveLicenses(db: Record<string, any>) {
  fs.writeFileSync(LICENSE_DB_PATH, JSON.stringify(db, null, 2));
}

function generateLicenseKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const seg = () => Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SHARK-${seg()}-${seg()}-${seg()}-${seg()}`;
}

// POST /api/license/generate — Admin generates a license for a hardware ID
router.post('/generate', (req, res) => {
  const { hardwareId, days, adminSecret } = req.body;

  // Simple admin secret check
  if (adminSecret !== (process.env.ADMIN_SECRET || 'shark-admin-2024')) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  if (!hardwareId || !days) {
    return res.status(400).json({ error: 'hardwareId and days required' });
  }

  const validDays = [1, 3, 7, 15, 30];
  if (!validDays.includes(Number(days))) {
    return res.status(400).json({ error: 'Invalid days. Choose: 1, 3, 7, 15, 30' });
  }

  const key = generateLicenseKey();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + Number(days));

  const db = loadLicenses();
  db[key] = {
    hardwareId,
    days: Number(days),
    createdAt: new Date().toISOString(),
    expiresAt: expiresAt.toISOString(),
    activated: false,
  };
  saveLicenses(db);

  res.json({
    success: true,
    key,
    hardwareId,
    days: Number(days),
    expiresAt: expiresAt.toISOString(),
  });
});

// POST /api/license/activate — User activates a license key with their hardware ID
router.post('/activate', (req, res) => {
  const { key, hardwareId } = req.body;
  if (!key || !hardwareId) {
    return res.status(400).json({ error: 'key and hardwareId required' });
  }

  const db = loadLicenses();
  const license = db[key];

  if (!license) {
    return res.status(400).json({ error: 'Invalid license key' });
  }

  // Check expiry
  if (new Date() > new Date(license.expiresAt)) {
    return res.status(400).json({ error: 'License expired', expired: true, expiresAt: license.expiresAt });
  }

  // Check hardware ID match
  if (license.hardwareId !== hardwareId) {
    return res.status(400).json({ error: 'License not valid for this hardware' });
  }

  // Mark as activated
  db[key].activated = true;
  db[key].activatedAt = new Date().toISOString();
  saveLicenses(db);

  res.json({
    success: true,
    status: 'Activated',
    hardwareId,
    expiresAt: license.expiresAt,
    days: license.days,
  });
});

// POST /api/license/verify — Verify current license status
router.post('/verify', (req, res) => {
  const { key, hardwareId } = req.body;
  if (!key || !hardwareId) {
    return res.json({ valid: false, reason: 'Missing key or hardwareId' });
  }

  const db = loadLicenses();
  const license = db[key];

  if (!license) return res.json({ valid: false, reason: 'Invalid key' });
  if (license.hardwareId !== hardwareId) return res.json({ valid: false, reason: 'Hardware mismatch' });
  
  const now = new Date();
  const expires = new Date(license.expiresAt);
  
  if (now > expires) {
    return res.json({ valid: false, reason: 'expired', expiresAt: license.expiresAt });
  }

  const daysLeft = Math.ceil((expires.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  res.json({
    valid: true,
    hardwareId,
    expiresAt: license.expiresAt,
    daysLeft,
    days: license.days,
  });
});

// GET /api/license/list — Admin list all licenses
router.get('/list', (req, res) => {
  const { adminSecret } = req.query;
  if (adminSecret !== (process.env.ADMIN_SECRET || 'shark-admin-2024')) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  const db = loadLicenses();
  res.json({ licenses: db });
});

export default router;
