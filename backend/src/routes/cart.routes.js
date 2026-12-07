import { Router } from 'express';
import {
  addToCart,
  clearUserCart,
  deleteCartItem,
  getCart,
  updateCartItem,
} from '../controllers/cart.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { addToCartSchema, updateCartItemSchema } from '../validators/cart.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', getCart);
router.post('/', validate({ body: addToCartSchema }), addToCart);
router.put('/:itemId', validate({ body: updateCartItemSchema }), updateCartItem);
router.delete('/:itemId', deleteCartItem);
router.delete('/', clearUserCart);

export default router;
