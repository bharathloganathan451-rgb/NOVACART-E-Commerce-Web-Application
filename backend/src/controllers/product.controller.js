import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createProduct,
  getProductByIdOrSlug,
  listProducts,
  updateProduct,
} from '../services/product.service.js';

export const getProducts = asyncHandler(async (req, res) => {
  const result = await listProducts(req.query, false);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getProductBrands = asyncHandler(async (req, res) => {
  const brands = await prisma.product.findMany({
    where: { isActive: true },
    distinct: ['brand'],
    select: { brand: true },
    orderBy: { brand: 'asc' },
  });
  res.status(200).json({
    success: true,
    data: { brands: brands.map((b) => b.brand) },
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const result = await getProductByIdOrSlug(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: req.params.id }, { slug: req.params.id }] },
    select: { id: true, avgRating: true, reviewCount: true },
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const reviews = await prisma.review.findMany({
    where: { productId: product.id },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, name: true } } },
  });

  res.status(200).json({
    success: true,
    data: {
      avgRating: Number(product.avgRating),
      reviewCount: product.reviewCount,
      reviews,
    },
  });
});

export const createProductHandler = asyncHandler(async (req, res) => {
  const uploadedUrls = (req.files || []).map((file) => `/uploads/${file.filename}`);
  const bodyImages = Array.isArray(req.body.images) ? req.body.images : [];
  const product = await createProduct({
    ...req.body,
    images: [...uploadedUrls, ...bodyImages],
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: { product },
  });
});

export const updateProductHandler = asyncHandler(async (req, res) => {
  const uploadedUrls = (req.files || []).map((file) => `/uploads/${file.filename}`);
  const payload = { ...req.body };
  if (uploadedUrls.length > 0) {
    const existingImages = Array.isArray(req.body.images) ? req.body.images : [];
    payload.images = [...existingImages, ...uploadedUrls];
  }

  const product = await updateProduct(req.params.id, payload);
  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    data: { product },
  });
});

export const deleteProductHandler = asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { orderItems: true } } },
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (product._count.orderItems > 0) {
    // Preserve order integrity by deactivating products that have historical orders
    await prisma.product.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    return res.status(200).json({
      success: true,
      message: 'Product has historical orders, so it was archived (deactivated) cleanly.',
    });
  }

  await prisma.product.delete({ where: { id: req.params.id } });
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
