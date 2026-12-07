import { Router } from 'express';
import {
  addAddress,
  changePassword,
  deleteAddress,
  getProfile,
  updateAddress,
  updateProfile,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  addressSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../validators/user.validator.js';

const router = Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.put('/profile', validate({ body: updateProfileSchema }), updateProfile);
router.put('/change-password', validate({ body: changePasswordSchema }), changePassword);

router.post('/addresses', validate({ body: addressSchema }), addAddress);
router.put('/addresses/:id', validate({ body: addressSchema.partial() }), updateAddress);
router.delete('/addresses/:id', deleteAddress);

export default router;
