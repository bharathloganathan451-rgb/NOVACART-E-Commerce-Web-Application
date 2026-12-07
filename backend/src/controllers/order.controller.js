import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cancelOrder, placeOrder } from '../services/order.service.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await placeOrder(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    data: { order },
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      items: true,
      payment: true,
    },
  });

  res.status(200).json({
    success: true,
    data: { orders },
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id: req.params.id }, { orderNumber: req.params.id }],
    },
    include: {
      items: {
        include: {
          product: { select: { id: true, slug: true, images: true } },
        },
      },
      payment: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (req.user.role !== 'ADMIN' && order.userId !== req.user.id) {
    throw new ApiError(403, 'You are not authorized to view this order.');
  }

  res.status(200).json({
    success: true,
    data: { order },
  });
});

export const cancelOrderHandler = asyncHandler(async (req, res) => {
  const order = await cancelOrder(req.params.id, req.user, req.body?.note);
  res.status(200).json({
    success: true,
    message: 'Order cancelled and inventory restored.',
    data: { order },
  });
});
