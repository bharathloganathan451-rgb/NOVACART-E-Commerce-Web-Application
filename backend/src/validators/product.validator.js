import { z } from 'zod';

export const productQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  inStock: z.enum(['true', 'false']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  trending: z.enum(['true', 'false']).optional(),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'rating', 'popular'])
    .optional()
    .default('newest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(12),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(200),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  brand: z.string().trim().min(1, 'Brand is required').max(100),
  categoryId: z.string().uuid('Valid categoryId is required'),
  price: z.coerce.number().positive('Price must be greater than zero'),
  discountPercent: z.coerce.number().min(0).max(95).optional().default(0),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  images: z.array(z.string().min(1)).optional().default([]),
  specifications: z.record(z.any()).optional().nullable(),
  isActive: z.coerce.boolean().optional().default(true),
  isFeatured: z.coerce.boolean().optional().default(false),
  isTrending: z.coerce.boolean().optional().default(false),
});

export const updateProductSchema = createProductSchema.partial();
