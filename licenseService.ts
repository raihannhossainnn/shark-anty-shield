import * as fs from 'fs';
import * as path from 'path';

// একই লাইসেন্স JSON স্টোর যা routes/license.ts ব্যবহার করে — এখানে শেয়ার্ড করা হলো
// যাতে মিডলওয়্যার এবং API রুট দুই জায়গাতেই একই সোর্স অফ ট্রুথ থাকে।
const LICENSE_DB_PATH = path.join(process.cwd(), 'data', 'licenses.json');

function loadLicenses(): Record<string, any> {
  try {
    if (!fs.existsSync(LICENSE_DB_PATH)) return {};
    return JSON.parse(fs.readFileSync(LICENSE_DB_PATH, 'utf8'));
  } catch {
    return {};
  }
}

export interface LicenseCheckResult {
  valid: boolean;
  reason?: string;
  daysLeft?: number;
}

export function checkLicense(key: string | undefined | null, hardwareId: string | undefined | null): LicenseCheckResult {
  if (!key || !hardwareId) {
    return { valid: false, reason: 'Missing license key or hardware ID' };
  }

  const db = loadLicenses();
  const license = db[key];

  if (!license) {
    return { valid: false, reason: 'Invalid license key' };
  }

  if (license.hardwareId !== hardwareId) {
    return { valid: false, reason: 'License not valid for this hardware' };
  }

  const now = new Date();
  const expires = new Date(license.expiresAt);
  if (now > expires) {
    return { valid: false, reason: 'License expired' };
  }

  const daysLeft = Math.ceil((expires.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return { valid: true, daysLeft };
}
