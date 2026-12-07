import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const categories = await prisma.category.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { products: true } },
    },
  });

  res.status(200).json({
    success: true,
    data: {
      categories: categories.map((c) => ({
        ...c,
        productCount: c._count.products,
      })),
    },
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, imageUrl, isActive } = req.body;
  const slug = slugify(name);

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: { equals: name, mode: 'insensitive' } }, { slug }] },
  });
  if (existing) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const category = await prisma.category.create({
    data: {
      name,
      slug,
      description: description || null,
      imageUrl: imageUrl || null,
      isActive: isActive ?? true,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: { category },
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, 'Category not found.');
  }

  const data = { ...req.body };
  if (data.name) {
    data.slug = slugify(data.name);
  }
  if (data.imageUrl === '') {
    data.imageUrl = null;
  }

  const category = await prisma.category.update({
    where: { id: req.params.id },
    data,
  });

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    data: { category },
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await prisma.category.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (category._count.products > 0) {
    throw new ApiError(
      400,
      `Cannot delete "${category.name}" because ${category._count.products} product(s) are assigned to it.`
    );
  }

  await prisma.category.delete({ where: { id: req.params.id } });
  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
