import { Router } from 'express';
import { postChatMessage } from '../controllers/chatbot.controller';
import { authenticate } from '../middleware/auth.middleware';
import { createRateLimiter } from '../middleware/rateLimit.middleware';
import { validate } from '../middleware/validate.middleware';
import { chatMessageSchema } from '../validators/chatbot.validator';

const router = Router();

const chatRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  message: 'You have sent too many assistant messages. Please wait a minute and try again.',
});

router.use(authenticate, chatRateLimiter);

router.post('/message', validate({ body: chatMessageSchema }), postChatMessage);

export default router;
