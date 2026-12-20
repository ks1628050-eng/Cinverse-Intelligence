import { Router } from 'express';
import { getDashboardSummary, getLabAnalysis } from '../controllers/labController.js';
import { optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get('/dashboard', optionalAuth, asyncHandler(getDashboardSummary));
router.get('/lab/universes/:idOrSlug/analysis', optionalAuth, asyncHandler(getLabAnalysis));

export default router;
