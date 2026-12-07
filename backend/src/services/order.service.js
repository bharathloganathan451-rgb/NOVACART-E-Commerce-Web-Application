import crypto from 'node:crypto';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateCartOrOrderTotals } from '../utils/pricing.js';

const CANCELLABLE_STATUSES = new Set(['PLACED', 'CONFIRMED', 'PROCESSING']);

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(100000, 999999);
  return `NC-${year}-${suffix}`;
}

export async function placeOrder(userId, payload) {
  const {
    shippingName,
    shippingPhone,
    shippingAddress,
    shippingCity,
    shippingState,
    shippingPostalCode,
    paymentMethod,
    notes,
    saveAddress,
  } = payload;

  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, 'Your shopping cart is empty.');
    }

    // Re-verify every product's availability and stock inside the transaction
    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new ApiError(400, `Product "${item.product.name}" is no longer available.`);
      }
      if (item.product.stock < item.quantity) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}.`
        );
      }
    }

    // Always recalculate financial totals on the backend from database prices
    const totals = calculateCartOrOrderTotals(cart.items);
    const orderNumber = generateOrderNumber();
    const isOnline = paymentMethod === 'SIMULATED_ONLINE';
    const initialStatus = isOnline ? 'CONFIRMED' : 'PLACED';
    const nowIso = new Date().toISOString();

    const statusHistory = [
      {
        status: 'PLACED',
        timestamp: nowIso,
        note: 'Order placed by customer.',
      },
    ];
    if (isOnline) {
      statusHistory.push({
        status: 'CONFIRMED',
        timestamp: nowIso,
        note: 'Simulated online payment authorized and order confirmed.',
      });
    }

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: initialStatus,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        shippingFee: totals.shippingFee,
        totalAmount: totals.totalAmount,
        shippingName,
        shippingPhone,
        shippingAddress,
        shippingCity,
        shippingState,
        shippingPostalCode,
        notes: notes || null,
        statusHistory,
        items: {
          create: totals.items.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            productImage: item.product.images?.[0] || null,
            unitPrice: item.pricing.unitPrice,
            discountPercent: item.pricing.discountPercent,
            finalUnitPrice: item.pricing.finalUnitPrice,
            quantity: item.quantity,
            lineTotal: item.pricing.lineTotal,
          })),
        },
        payment: {
          create: {
            method: paymentMethod,
            status: isOnline ? 'PAID' : 'PENDING',
            amount: totals.totalAmount,
            transactionRef: isOnline
              ? `SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
              : null,
            paidAt: isOnline ? new Date() : null,
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    // Atomically decrement product stock and increment salesCount
    for (const item of cart.items) {
      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
          salesCount: { increment: item.quantity },
        },
      });
      if (updated.count === 0) {
        throw new ApiError(
          409,
          `Stock changed during checkout for "${item.product.name}". Please review your cart.`
        );
      }
    }

    // Clear purchased cart items
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    // Optionally persist shipping address to user's saved addresses
    if (saveAddress) {
      const existingAddresses = await tx.address.count({ where: { userId } });
      await tx.address.create({
        data: {
          userId,
          fullName: shippingName,
          phone: shippingPhone,
          street: shippingAddress,
          city: shippingCity,
          state: shippingState,
          postalCode: shippingPostalCode,
          isDefault: existingAddresses === 0,
        },
      });
    }

    return order;
  });
}

export async function cancelOrder(orderId, requester, note = 'Cancelled by request') {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });

    if (!order) {
      throw new ApiError(404, 'Order not found.');
    }

    if (requester.role !== 'ADMIN' && order.userId !== requester.id) {
      throw new ApiError(403, 'You are not authorized to cancel this order.');
    }

    if (order.status === 'CANCELLED') {
      throw new ApiError(400, 'Order is already cancelled.');
    }

    if (requester.role !== 'ADMIN' && !CANCELLABLE_STATUSES.has(order.status)) {
      throw new ApiError(
        400,
        `Orders in "${order.status}" stage can no longer be cancelled by the customer.`
      );
    }

    const history = Array.isArray(order.statusHistory) ? [...order.statusHistory] : [];
    history.push({
      status: 'CANCELLED',
      timestamp: new Date().toISOString(),
      note: note || (requester.role === 'ADMIN' ? 'Cancelled by administrator.' : 'Cancelled by customer.'),
    });

    // Restore stock for each ordered item
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { increment: item.quantity },
          salesCount: { decrement: item.quantity },
        },
      });
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        statusHistory: history,
        ...(order.payment
          ? {
              payment: {
                update: {
                  status: order.payment.status === 'PAID' ? 'REFUNDED' : 'FAILED',
                },
              },
            }
          : {}),
      },
      include: { items: true, payment: true },
    });

    return updated;
  });
}
