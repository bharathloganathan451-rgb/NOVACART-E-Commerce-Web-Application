import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateDiscountedUnitPrice } from '../utils/pricing.js';
import { slugify } from '../utils/slugify.js';

function enrichProduct(product) {
  if (!product) return null;
  const pricing = calculateDiscountedUnitPrice(product.price, product.discountPercent);
  return {
    ...product,
    price: pricing.unitPrice,
    discountPercent: pricing.discountPercent,
    discountedPrice: pricing.finalUnitPrice,
    avgRating: Number(product.avgRating),
  };
}

export async function listProducts(query, includeInactive = false) {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    featured,
    trending,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = query;

  const where = {};
  if (!includeInactive) {
    where.isActive = true;
    where.category = { isActive: true };
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { brand: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (category) {
    where.category = {
      ...(where.category || {}),
      OR: [{ slug: category }, { id: category }],
    };
  }

  if (brand) {
    where.brand = { equals: brand, mode: 'insensitive' };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  if (minRating !== undefined) {
    where.avgRating = { gte: minRating };
  }

  if (inStock === 'true') {
    where.stock = { gt: 0 };
  } else if (inStock === 'false') {
    where.stock = { lte: 0 };
  }

  if (featured === 'true') where.isFeatured = true;
  if (trending === 'true') where.isTrending = true;

  const orderByMap = {
    newest: { createdAt: 'desc' },
    price_asc: { price: 'asc' },
    price_desc: { price: 'desc' },
    rating: { avgRating: 'desc' },
    popular: { salesCount: 'desc' },
  };
  const orderBy = orderByMap[sort] || orderByMap.newest;

  const skip = (page - 1) * limit;

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
  ]);

  return {
    products: products.map(enrichProduct),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductByIdOrSlug(idOrSlug) {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    take: 4,
    orderBy: { salesCount: 'desc' },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return {
    product: enrichProduct(product),
    relatedProducts: related.map(enrichProduct),
  };
}

export async function createProduct(data) {
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    throw new ApiError(404, 'Selected category does not exist.');
  }

  let baseSlug = slugify(data.name) || 'product';
  const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
  if (existingSlug) {
    baseSlug = `${baseSlug}-${Date.now().toString().slice(-5)}`;
  }

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug: baseSlug,
      description: data.description,
      brand: data.brand,
      categoryId: data.categoryId,
      price: data.price,
      discountPercent: data.discountPercent ?? 0,
      stock: data.stock,
      images: data.images?.length ? data.images : [],
      specifications: data.specifications ?? null,
      isActive: data.isActive ?? true,
      isFeatured: data.isFeatured ?? false,
      isTrending: data.isTrending ?? false,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return enrichProduct(product);
}

export async function updateProduct(id, data) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Product not found.');
  }

  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new ApiError(404, 'Selected category does not exist.');
    }
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.brand !== undefined ? { brand: data.brand } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.price !== undefined ? { price: data.price } : {}),
      ...(data.discountPercent !== undefined ? { discountPercent: data.discountPercent } : {}),
      ...(data.stock !== undefined ? { stock: data.stock } : {}),
      ...(data.images !== undefined ? { images: data.images } : {}),
      ...(data.specifications !== undefined ? { specifications: data.specifications } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
      ...(data.isTrending !== undefined ? { isTrending: data.isTrending } : {}),
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return enrichProduct(updated);
}
