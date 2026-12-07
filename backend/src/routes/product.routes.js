import { Router } from 'express';
import {
  createProductHandler,
  deleteProductHandler,
  getProduct,
  getProductBrands,
  getProductReviews,
  getProducts,
  updateProductHandler,
} from '../controllers/product.controller.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware.js';
import { uploadProductImages } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createProductSchema,
  productQuerySchema,
  updateProductSchema,
} from '../validators/product.validator.js';

const router = Router();

function parseMultipartFields(req, _res, next) {
  if (typeof req.body?.images === 'string') {
    try {
      req.body.images = JSON.parse(req.body.images);
    } catch {
      req.body.images = req.body.images
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  if (typeof req.body?.specifications === 'string') {
    try {
      req.body.specifications = req.body.specifications.trim()
        ? JSON.parse(req.body.specifications)
        : null;
    } catch {
      req.body.specifications = null;
    }
  }
  next();
}

router.get('/', validate({ query: productQuerySchema }), getProducts);
router.get('/brands', getProductBrands);
router.get('/:id', getProduct);
router.get('/:id/reviews', getProductReviews);

router.post(
  '/',
  authenticate,
  authorizeAdmin,
  uploadProductImages.array('images', 5),
  parseMultipartFields,
  validate({ body: createProductSchema }),
  createProductHandler
);

router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  uploadProductImages.array('images', 5),
  parseMultipartFields,
  validate({ body: updateProductSchema }),
  updateProductHandler
);

router.delete('/:id', authenticate, authorizeAdmin, deleteProductHandler);

export default router;
