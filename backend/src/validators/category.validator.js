import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(80),
  description: z.string().trim().max(500).optional().nullable(),
  imageUrl: z.string().trim().url('Image URL must be valid').optional().nullable().or(z.literal('')),
  isActive: z.boolean().optional().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();
