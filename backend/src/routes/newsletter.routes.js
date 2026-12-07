import { Router } from 'express';
import { subscribeNewsletter } from '../controllers/newsletter.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { newsletterSchema } from '../validators/user.validator.js';

const router = Router();

router.post('/subscribe', validate({ body: newsletterSchema }), subscribeNewsletter);

export default router;
