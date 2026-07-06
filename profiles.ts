import { Router } from 'express';
import { ProfileService } from '../services/profileService';
import { BrowserLauncherService } from '../services/browserService';
import { RecycleBinComponent } from '../core/recycle_bin';
import { requireValidLicense } from '../middleware/auth';

const router = Router();

// GET all profiles
router.get('/', async (req, res, next) => {
  try {
    const list = await ProfileService.fetchAllActiveProfiles();
    res.json(list);
  } catch (err) { next(err); }
});

// POST /profiles — Create a new profile (frontend calls POST /profiles)
router.post('/', requireValidLicense, async (req, res, next) => {
  try {
    const profile = await ProfileService.createNewProfile(req.body);
    res.status(201).json(profile);
  } catch (err) { next(err); }
});

// Also keep /create for compatibility
router.post('/create', requireValidLicense, async (req, res, next) => {
  try {
    const profile = await ProfileService.createNewProfile(req.body);
    res.status(201).json(profile);
  } catch (err) { next(err); }
});

// POST bulk create
router.post('/bulk', requireValidLicense, async (req, res, next) => {
  try {
    const { profiles } = req.body;
    if (!Array.isArray(profiles)) {
      return res.status(400).json({ error: 'profiles array required' });
    }
    const created = await Promise.all(profiles.map(p => ProfileService.createNewProfile(p)));
    res.status(201).json({ success: true, count: created.length, profiles: created });
  } catch (err) { next(err); }
});

// Launch profile — requires an active license (this is the core paid action)
router.post('/:id/launch', requireValidLicense, async (req, res, next) => {
  try {
    const pid = await BrowserLauncherService.startSession(req.body.profile, process.env.DEFAULT_BROWSER_PATH!);
    res.json({ success: true, pid });
  } catch (err) { next(err); }
});

// Stop profile
router.post('/:id/stop', (req, res) => {
  const killed = BrowserLauncherService.stopSession(req.params.id);
  res.json({ success: killed });
});

// DELETE profile — Soft delete (move to recycle bin).
// FIX: this now actually persists isDeleted=true to the database via RecycleBinComponent ->
// ProfileService.softDeleteProfile(). Previously it only wrote to an in-memory Map, so the
// database row was never updated and GET /profiles kept returning the "deleted" profile again.
router.delete('/:id', async (req, res, next) => {
  try {
    const trashed = await RecycleBinComponent.moveToTrash(req.params.id);
    if (!trashed) {
      return res.status(404).json({ success: false, error: 'Profile not found.' });
    }
    res.json({ success: true, message: 'Profile moved to Recycle Bin.' });
  } catch (err) { next(err); }
});

// POST /profiles/bulk-delete — Soft delete many profiles at once (used by "select all -> delete")
router.post('/bulk-delete', async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'ids array required' });
    }
    const trashed = await RecycleBinComponent.moveManyToTrash(ids);
    res.json({ success: true, count: trashed.length, message: `${trashed.length} profile(s) moved to Recycle Bin.` });
  } catch (err) { next(err); }
});

// Legacy trash route
router.post('/:id/trash', async (req, res, next) => {
  try {
    const trashed = await RecycleBinComponent.moveToTrash(req.params.id);
    if (!trashed) {
      return res.status(404).json({ success: false, error: 'Profile not found.' });
    }
    res.json({ success: true, message: 'Profile moved to Recycle Bin.' });
  } catch (err) { next(err); }
});

export default router;
