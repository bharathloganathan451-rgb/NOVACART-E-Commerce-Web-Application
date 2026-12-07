import { z } from 'zod';

export const createOrderSchema = z.object({
  shippingName: z.string().trim().min(2, 'Recipient name is required').max(100),
  shippingPhone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  shippingAddress: z.string().trim().min(5, 'Shipping street address is required').max(300),
  shippingCity: z.string().trim().min(2, 'City is required').max(100),
  shippingState: z.string().trim().min(2, 'State is required').max(100),
  shippingPostalCode: z.string().trim().min(3, 'Postal code is required').max(20),
  paymentMethod: z.enum(['COD', 'SIMULATED_ONLINE']),
  notes: z.string().trim().max(500).optional().nullable(),
  saveAddress: z.boolean().optional().default(false),
  simulatedCardLast4: z.string().trim().max(4).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z
    .enum([
      'PLACED',
      'CONFIRMED',
      'PROCESSING',
      'SHIPPED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'CANCELLED',
    ])
    .optional(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
  note: z.string().trim().max(300).optional(),
});
