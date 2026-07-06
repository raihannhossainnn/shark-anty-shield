import { Router } from 'express';
import { MacManager } from '../core/mac_manager';
import { MacSpoofEngine } from '../core/mac_spoof';
const router = Router();

// Get current MAC address for a network interface
router.get('/current', async (req, res, next) => {
  try {
    const interfaceName = String(req.query.interface || 'Ethernet');
    const mac = await MacManager.getCurrentMac(interfaceName);
    res.json({ success: true, mac });
  } catch (e) { next(e); }
});

// Spoof MAC address
router.post('/spoof', async (req, res, next) => {
  try {
    const { interfaceName, targetMac } = req.body;
    const success = await MacManager.spoofMac(interfaceName, targetMac);
    res.json({ success });
  } catch (e) { next(e); }
});

// Generate a random MAC for a given seed (profile-based)
router.get('/generate', (req, res) => {
  const seed = String(req.query.seed || Math.random().toString());
  const mac = MacSpoofEngine.generateMacForProfile(seed);
  res.json({ mac });
});

export default router;
