import { Router } from 'express';
import { createOrUpdateReview } from '../controllers/review.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createReviewSchema } from '../validators/user.validator.js';

const router = Router();

router.post('/', authenticate, validate({ body: createReviewSchema }), createOrUpdateReview);

export default router;
