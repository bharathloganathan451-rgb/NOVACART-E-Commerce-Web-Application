import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateCartOrOrderTotals } from '../utils/pricing.js';

async function getOrCreateCart(userId) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
  });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }
  return cart;
}

export async function getCartSummary(userId) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'asc' },
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return {
      cartId: cart?.id || null,
      items: [],
      totalItems: 0,
      subtotal: 0,
      discountAmount: 0,
      discountedSubtotal: 0,
      shippingFee: 0,
      totalAmount: 0,
      freeShippingThreshold: 100,
    };
  }

  const computed = calculateCartOrOrderTotals(cart.items);
  return {
    cartId: cart.id,
    items: computed.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        brand: item.product.brand,
        images: item.product.images,
        stock: item.product.stock,
        isActive: item.product.isActive,
        category: item.product.category,
        price: item.pricing.unitPrice,
        discountPercent: item.pricing.discountPercent,
        discountedPrice: item.pricing.finalUnitPrice,
      },
      lineOriginal: item.pricing.lineOriginal,
      lineDiscount: item.pricing.lineDiscount,
      lineTotal: item.pricing.lineTotal,
    })),
    totalItems: computed.totalItems,
    subtotal: computed.subtotal,
    discountAmount: computed.discountAmount,
    discountedSubtotal: computed.discountedSubtotal,
    shippingFee: computed.shippingFee,
    totalAmount: computed.totalAmount,
    freeShippingThreshold: computed.freeShippingThreshold,
  };
}

export async function addItemToCart(userId, productId, quantity) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new ApiError(404, 'This product is currently unavailable.');
  }
  if (product.stock < 1) {
    throw new ApiError(400, 'This product is out of stock.');
  }

  const cart = await getOrCreateCart(userId);
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  const targetQty = (existingItem?.quantity || 0) + quantity;
  if (targetQty > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} unit(s) of "${product.name}" available in stock.`
    );
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: targetQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity: targetQty },
    });
  }

  return getCartSummary(userId);
}

export async function updateCartItemQuantity(userId, itemId, quantity) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, product: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new ApiError(404, 'Cart item not found.');
  }

  if (!item.product.isActive || item.product.stock < 1) {
    throw new ApiError(400, `"${item.product.name}" is no longer available.`);
  }

  if (quantity > item.product.stock) {
    throw new ApiError(
      400,
      `Cannot exceed available stock (${item.product.stock} units).`
    );
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  return getCartSummary(userId);
}

export async function removeCartItem(userId, itemId) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new ApiError(404, 'Cart item not found.');
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  return getCartSummary(userId);
}

export async function clearCart(userId) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return getCartSummary(userId);
}
