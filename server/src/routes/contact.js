import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createMessage, listMessages } from '../controllers/messageController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// A public write endpoint needs a ceiling. Five messages per IP per 15 minutes
// is far above genuine use and well below what makes spamming worthwhile.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many messages sent from this address. Please try again in 15 minutes.',
  },
});

router.post('/', contactLimiter, createMessage); // public
router.get('/', requireAuth, listMessages); // owner's inbox

export default router;
