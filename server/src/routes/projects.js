import { Router } from 'express';
import {
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// All project mutations require auth.
router.post('/', requireAuth, createProject);
router.put('/reorder', requireAuth, reorderProjects); // before "/:id"
router.put('/:id', requireAuth, updateProject);
router.delete('/:id', requireAuth, deleteProject);

export default router;
