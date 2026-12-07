import { Router } from 'express';
import {
  cancelOrderHandler,
  createOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createOrderSchema } from '../validators/order.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', validate({ body: createOrderSchema }), createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelOrderHandler);

export default router;
