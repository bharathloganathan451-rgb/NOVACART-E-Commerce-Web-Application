import { z } from 'zod';

export const addToCartSchema = z.object({
  productId: z.string().uuid('Valid productId is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50),
});
