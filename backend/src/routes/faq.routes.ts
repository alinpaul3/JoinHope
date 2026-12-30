import { Router } from 'express';
import { getPublishedFaqs } from '../controllers/faq.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { listFaqsQuerySchema } from '../validators/faq.validator';

const router = Router();

router.use(authenticate);
router.get('/', validate({ query: listFaqsQuerySchema }), getPublishedFaqs);

export default router;
