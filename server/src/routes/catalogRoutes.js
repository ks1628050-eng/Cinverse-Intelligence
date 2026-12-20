import { Router } from 'express';
import { z } from 'zod';
import {
  listMovies,
  listSeries,
  listCharacters,
  getCharacterDetail,
  listEvents,
  listStoryArcs,
  listRelationships,
  createRelationship,
  deleteRelationship,
  listSources,
  createSource,
  listContinuityIssues,
  updateContinuityIssueStatus,
  getTimelines,
} from '../controllers/catalogController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const issueStatusSchema = z.object({
  status: z.enum(['open', 'confirmed', 'disputed', 'resolved']),
  resolutionNote: z.string().max(1000).optional(),
});

router.get('/movies', optionalAuth, asyncHandler(listMovies));
router.get('/series', optionalAuth, asyncHandler(listSeries));
router.get('/characters', optionalAuth, asyncHandler(listCharacters));
router.get('/characters/:id', optionalAuth, asyncHandler(getCharacterDetail));
router.get('/events', optionalAuth, asyncHandler(listEvents));
router.get('/story-arcs', optionalAuth, asyncHandler(listStoryArcs));
router.get('/timelines', optionalAuth, asyncHandler(getTimelines));
router.get('/relationships', optionalAuth, asyncHandler(listRelationships));
router.post('/relationships', requireAuth, asyncHandler(createRelationship));
router.delete('/relationships/:id', requireAuth, asyncHandler(deleteRelationship));
router.get('/sources', optionalAuth, asyncHandler(listSources));
router.post('/sources', requireAuth, asyncHandler(createSource));
router.get('/continuity-issues', optionalAuth, asyncHandler(listContinuityIssues));
router.patch('/continuity-issues/:id', optionalAuth, validateBody(issueStatusSchema), asyncHandler(updateContinuityIssueStatus));

export default router;
