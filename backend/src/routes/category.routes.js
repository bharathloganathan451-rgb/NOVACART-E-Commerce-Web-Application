import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../controllers/category.controller.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/category.validator.js';

const router = Router();

router.get('/', getCategories);
router.post('/', authenticate, authorizeAdmin, validate({ body: createCategorySchema }), createCategory);
router.put('/:id', authenticate, authorizeAdmin, validate({ body: updateCategorySchema }), updateCategory);
router.delete('/:id', authenticate, authorizeAdmin, deleteCategory);

export default router;
