import { Router } from 'express';
import { z } from 'zod';
import {
  listProjects,
  getProjectDetail,
  createProject,
  updateProject,
  deleteProject,
  addProjectMovie,
  addProjectCharacter,
  addProjectStoryArc,
  addProjectEvent,
  addProjectRelationship,
  runProjectContinuityCheck,
} from '../controllers/creatorController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const projectSchema = z.object({
  name: z.string().min(2).max(120),
  tagline: z.string().max(240).optional(),
  description: z.string().max(2000).optional(),
  genre: z.string().max(60).optional(),
  continuityModel: z.enum(['single_timeline', 'multiverse', 'branched_eras', 'layered_canon', 'custom']).optional(),
  continuityRules: z.array(z.string()).optional(),
  phases: z.array(z.string()).optional(),
});

router.use(requireAuth);

router.get('/projects', asyncHandler(listProjects));
router.post('/projects', validateBody(projectSchema), asyncHandler(createProject));
router.get('/projects/:id', asyncHandler(getProjectDetail));
router.patch('/projects/:id', asyncHandler(updateProject));
router.delete('/projects/:id', asyncHandler(deleteProject));
router.post('/projects/:id/movies', asyncHandler(addProjectMovie));
router.post('/projects/:id/characters', asyncHandler(addProjectCharacter));
router.post('/projects/:id/storylines', asyncHandler(addProjectStoryArc));
router.post('/projects/:id/events', asyncHandler(addProjectEvent));
router.post('/projects/:id/relationships', asyncHandler(addProjectRelationship));
router.post('/projects/:id/continuity-check', asyncHandler(runProjectContinuityCheck));

export default router;
