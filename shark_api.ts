import { Request, Response, Router } from 'express';
import { exec } from 'child_process';
import { logger } from '../utils/logger';
import { RecycleBinComponent } from './recycle_bin'; // রিসাইকেল বিন মডিউল ইম্পোর্ট

export const sharkApiRouter = Router();

// গ্লোবাল ইঞ্জিন সেটিংস স্টেট (ফ্রন্টএন্ড কন্ট্রোল প্যানেল থেকে পরিবর্তনযোগ্য)
export const sharkEngineSettings = {
  enabled: 'true',
  shortcut: 'ctrl+shift+v',
  speed: 'medium',       // slow | medium | fast | very_fast
  indicator: 'true'
};

/**
 * GET /api/shark/settings
 * এক্সটেনশন এই এন্ডপয়েন্ট থেকে লাইভ স্পিড এবং সেটিংস কনফিগারেশন রিড করে
 */
sharkApiRouter.get('/settings', (req: Request, res: Response) => {
  res.json({
    'human_typing.enabled': sharkEngineSettings.enabled,
    'human_typing.shortcut': sharkEngineSettings.shortcut,
    'human_typing.speed': sharkEngineSettings.speed,
    'human_typing.indicator': sharkEngineSettings.indicator,
  });
});

/**
 * GET /api/shark/clipboard
 * এক্সটেনশনের ক্যাসকেড মেথডের সবচেয়ে শক্তিশালী লেয়ার। ওএস ক্লিপবোর্ড রিড করে।
 */
sharkApiRouter.get('/clipboard', (req: Request, res: Response) => {
  const platform = process.platform;

  if (platform === 'win32') {
    exec('powershell -NoProfile -Command "Get-Clipboard"', (err, stdout) => {
      if (err) {
        return res.json({ ok: false, error: 'Failed to read Windows clipboard' });
      }
      res.json({ ok: true, text: stdout.trim() });
    });
  } else if (platform === 'darwin') {
    exec('pbpaste', (err, stdout) => {
      if (err) {
        return res.json({ ok: false, error: 'Failed to read macOS clipboard' });
      }
      res.json({ ok: true, text: stdout });
    });
  } else {
    exec('xclip -selection clipboard -o', (err, stdout) => {
      if (err) {
        return res.json({ ok: false, error: 'Linux clipboard tools missing' });
      }
      res.json({ ok: true, text: stdout });
    });
  }
});

/**
 * POST /api/shark/update-settings
 * ড্যাশবোর্ড বা সেটিংস প্যানেল থেকে স্পিড বা অন/অফ স্টেট চেঞ্জ করার এপিআই
 */
sharkApiRouter.post('/update-settings', (req: Request, res: Response) => {
  const { enabled, shortcut, speed, indicator } = req.body;

  if (enabled !== undefined) sharkEngineSettings.enabled = String(enabled);
  if (shortcut !== undefined) sharkEngineSettings.shortcut = String(shortcut);
  if (speed !== undefined) sharkEngineSettings.speed = String(speed);
  if (indicator !== undefined) sharkEngineSettings.indicator = String(indicator);

  logger.info(`[Shark Typing] Configuration updated via Control Panel -> Speed: ${sharkEngineSettings.speed}`);
  res.json({ success: true, currentSettings: sharkEngineSettings });
});


// =========================================================================
// 🗑️ RECYCLE BIN SYSTEM ENDPOINTS (RESTORE & PERMANENT DELETE)
// =========================================================================

/**
 * GET /api/shark/recycle-bin
 * রিসাইকেল বিনে বর্তমানে কতটি প্রোফাইল ট্র্যাশড অবস্থায় আছে তার লিস্ট দেখা
 */
sharkApiRouter.get('/recycle-bin', async (req: Request, res: Response) => {
  try {
    const trashList = await RecycleBinComponent.getTrashManifest();
    res.json({ success: true, data: trashList });
  } catch (error) {
    logger.error(`Error fetching recycle bin manifest: ${error}`);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

/**
 * POST /api/shark/recycle-bin/restore
 * রিসাইকেল বিন থেকে প্রোফাইল পুনরায় অ্যাক্টিভ ক্লাস্টারে ফিরিয়ে আনা (Restore)
 * সাপোর্ট করে: একটা profileId, একাধিক profileIds[], অথবা all: true (সব রিস্টোর — "Select All")
 */
sharkApiRouter.post('/recycle-bin/restore', async (req: Request, res: Response) => {
  try {
    const { profileId, profileIds, all } = req.body;

    if (all) {
      const restored = await RecycleBinComponent.restoreAllFromTrash();
      return res.json({ success: true, message: `${restored.length} profile(s) restored.`, profiles: restored });
    }

    if (Array.isArray(profileIds) && profileIds.length > 0) {
      const restored = await RecycleBinComponent.restoreManyFromTrash(profileIds);
      return res.json({ success: true, message: `${restored.length} profile(s) restored.`, profiles: restored });
    }

    if (!profileId) {
      return res.status(400).json({ success: false, error: 'Profile ID is required for restoration.' });
    }

    const restoredProfile = await RecycleBinComponent.restoreFromTrash(profileId);
    if (restoredProfile) {
      logger.info(`[Recycle Bin] Restored profile successfully: ${profileId}`);
      return res.json({
        success: true,
        message: 'Profile successfully restored to active storage.',
        profile: restoredProfile
      });
    }

    res.status(404).json({ success: false, error: 'Requested profile not found inside the Recycle Bin.' });
  } catch (error) {
    logger.error(`Error during profile restoration: ${error}`);
    res.status(500).json({ success: false, error: 'Failed to restore profile.' });
  }
});

/**
 * POST /api/shark/recycle-bin/purge
 * রিসাইকেল বিন থেকে স্থায়ীভাবে (Permanently) প্রোফাইল ডেটা মুছে ফেলা
 * সাপোর্ট করে: একটা profileId, একাধিক profileIds[], অথবা all: true (সব পার্জ — "Select All + Remove")
 */
sharkApiRouter.post('/recycle-bin/purge', async (req: Request, res: Response) => {
  try {
    const { profileId, profileIds, all } = req.body;

    if (all) {
      const count = await RecycleBinComponent.permanentDeleteAll();
      return res.json({ success: true, message: `${count} profile(s) permanently destroyed.` });
    }

    if (Array.isArray(profileIds) && profileIds.length > 0) {
      const count = await RecycleBinComponent.permanentDeleteMany(profileIds);
      return res.json({ success: true, message: `${count} profile(s) permanently destroyed.` });
    }

    if (!profileId) {
      return res.status(400).json({ success: false, error: 'Profile ID is required for permanent purging.' });
    }

    const success = await RecycleBinComponent.permanentDelete(profileId);
    if (success) {
      // ঐচ্ছিক এন্টারপ্রাইজ লজিক: আপনি চাইলে এখানে fs.rmSync(`./browser_profiles/${profileId}`, { recursive: true })
      // ব্যবহার করে ডিরেক্টরি ফোল্ডারটিও হার্ডডিস্ক থেকে সম্পূর্ণ ডিলিট করে দিতে পারেন।
      logger.warn(`[Recycle Bin] Permanently purged profile data for ID: ${profileId}`);
      return res.json({
        success: true,
        message: 'Profile records permanently destroyed from system storage.'
      });
    }

    res.status(404).json({ success: false, error: 'Target profile not found inside the Recycle Bin.' });
  } catch (error) {
    logger.error(`Error during permanent profile purge: ${error}`);
    res.status(500).json({ success: false, error: 'Failed to permanently purge profile.' });
  }
});
