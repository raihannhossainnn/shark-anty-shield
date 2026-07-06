import { Router } from 'express';
import { ProxyService } from '../services/proxyService';
const router = Router();

router.post('/test', async (req, res, next) => {
  try {
    const outcome = await ProxyService.testProxyConnectivity(req.body);
    res.json(outcome);
  } catch (e) { next(e); }
});

export default router;