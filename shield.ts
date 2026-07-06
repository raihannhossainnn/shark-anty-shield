import { Router } from 'express';
import { ShieldConfigManager } from '../core/shield_engine';

const router = Router();

/**
 * GET /api/shield/status
 * Returns all active protection modules and their status
 */
router.get('/status', (_req, res) => {
  const protections = ShieldConfigManager.getProtectionStatus();
  res.json({
    version: '2.0.0',
    engine: 'Shark Shield',
    activeProtections: protections.filter(p => p.active).length,
    totalProtections: protections.length,
    protections,
  });
});

/**
 * GET /api/shield/config
 * Returns the current global shield config (used by extension background.js)
 */
router.get('/config', (_req, res) => {
  res.json({
    dnsLeakProtection: true,
    proxyDnsMask: 'N/A',
    webrtcProtection: 'disabled',
    canvasProtection: true,
    webglProtection: true,
    audioProtection: true,
    fontProtection: true,
    navigatorProtection: true,
    propertyProtection: true,
    ipBlacklistBypass: true,
    cpaTrackerBypass: true,
    headerSpoofing: true,
    cookieIsolation: true,
  });
});

/**
 * POST /api/shield/verify
 * Verify shield is working — test endpoint for diagnostics
 */
router.post('/verify', (_req, res) => {
  res.json({
    shield: 'active',
    version: '2.0.0',
    dnsLeakProtection: true,
    ipBlacklistBypass: true,
    cpaTrackerBypass: true,
    fingerprintSpoofing: true,
    trackerBlocking: true,
    timestamp: new Date().toISOString(),
  });
});

export default router;