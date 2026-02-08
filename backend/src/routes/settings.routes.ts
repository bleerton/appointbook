import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant.middleware';
import { requireFeature } from '../middleware/feature-flag.middleware';
import { csrfProtection } from '../middleware/csrf';
import { validate, settingsSchema } from '../middleware/validate';
import { settingsService, UpdateSettingsInput } from '../services/settings.service';

const router = Router();

// Get settings
router.get('/', authenticate, requireTenant, requireFeature('settings.view'), async (req: Request, res: Response) => {
  try {
    const settings = await settingsService.getSettings(req.user!.businessId!);
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Update settings
router.put(
  '/',
  authenticate,
  csrfProtection,
  requireTenant,
  requireFeature('settings.edit'),
  validate(settingsSchema),
  async (req: Request, res: Response) => {
    try {
      const { businessName, workStart, workEnd, lunchStart, lunchEnd, slotDuration, bufferTime } = req.body;

      const input: UpdateSettingsInput = {
        businessName,
        workStart,
        workEnd,
        lunchStart,
        lunchEnd,
        slotDuration: slotDuration ? parseInt(slotDuration) : undefined,
        bufferTime: bufferTime ? parseInt(bufferTime) : undefined,
      };

      const settings = await settingsService.updateSettings(req.user!.businessId!, input);
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update settings' });
    }
  }
);

export default router;
