import { Router } from 'express';
import { AutomationWorker } from '../core/automation_worker';
const router = Router();

router.post('/start', (req, res) => {
  const { profileId, targets } = req.body;
  AutomationWorker.startInfiniteCampaign(profileId, targets);
  res.json({ status: 'Campaign Triggered Safely' });
});

router.post('/stop', (req, res) => {
  AutomationWorker.stopCampaign(req.body.profileId);
  res.json({ status: 'Campaign Paused Successfully' });
});

export default router;