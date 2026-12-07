import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found.');
  }

  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.review.upsert({
      where: {
        userId_productId: { userId: req.user.id, productId },
      },
      update: {
        rating,
        title: title || null,
        comment,
      },
      create: {
        userId: req.user.id,
        productId,
        rating,
        title: title || null,
        comment,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    const stats = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await tx.product.update({
      where: { id: productId },
      data: {
        avgRating: Number((stats._avg.rating || 0).toFixed(2)),
        reviewCount: stats._count.id,
      },
    });

    return {
      review,
      avgRating: Number((stats._avg.rating || 0).toFixed(2)),
      reviewCount: stats._count.id,
    };
  });

  res.status(201).json({
    success: true,
    message: 'Thank you! Your review has been published.',
    data: result,
  });
});
