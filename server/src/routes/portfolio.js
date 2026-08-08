import { Router } from 'express';
import { getPortfolio, updatePortfolio } from '../controllers/portfolioController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', getPortfolio); // public
router.put('/', requireAuth, updatePortfolio); // protected

export default router;
