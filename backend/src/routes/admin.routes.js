import { Router } from 'express';
import {
  getAdminCustomerDetails,
  getAdminCustomers,
  getAdminOrders,
  getAdminProducts,
  getDashboard,
  updateAdminOrderStatus,
  updateCustomerAccountStatus,
  uploadImages,
} from '../controllers/admin.controller.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware.js';
import { uploadProductImages } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { updateOrderStatusSchema } from '../validators/order.validator.js';
import { productQuerySchema } from '../validators/product.validator.js';
import { updateCustomerStatusSchema } from '../validators/user.validator.js';

const router = Router();

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', getDashboard);
router.get('/products', validate({ query: productQuerySchema }), getAdminProducts);
router.post('/upload', uploadProductImages.array('images', 5), uploadImages);
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', validate({ body: updateOrderStatusSchema }), updateAdminOrderStatus);
router.get('/customers', getAdminCustomers);
router.get('/customers/:id', getAdminCustomerDetails);
router.patch(
  '/customers/:id/status',
  validate({ body: updateCustomerStatusSchema }),
  updateCustomerAccountStatus
);

export default router;
