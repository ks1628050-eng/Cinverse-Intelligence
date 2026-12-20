import { Router } from 'express';
import { z } from 'zod';
import {
  listUniverses,
  getUniverseOverview,
  getUniverseGraph,
  createUniverse,
  updateUniverse,
  deleteUniverse,
} from '../controllers/universeController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const createSchema = z.object({
  name: z.string().min(2).max(120),
  shortName: z.string().max(40).optional(),
  studio: z.string().max(120).optional(),
  overview: z.string().min(10).max(2000),
  continuityModel: z.enum(['single_timeline', 'multiverse', 'branched_eras', 'layered_canon', 'custom']).optional(),
  continuityRules: z.array(z.string()).optional(),
  phases: z.array(z.string()).optional(),
  genres: z.array(z.string()).optional(),
  isOriginal: z.boolean().optional(),
  visibility: z.enum(['public', 'private']).optional(),
});

router.get('/', optionalAuth, asyncHandler(listUniverses));
router.get('/:idOrSlug/overview', optionalAuth, asyncHandler(getUniverseOverview));
router.get('/:idOrSlug/graph', optionalAuth, asyncHandler(getUniverseGraph));
router.post('/', requireAuth, validateBody(createSchema), asyncHandler(createUniverse));
router.patch('/:idOrSlug', requireAuth, asyncHandler(updateUniverse));
router.delete('/:idOrSlug', requireAuth, asyncHandler(deleteUniverse));

export default router;
