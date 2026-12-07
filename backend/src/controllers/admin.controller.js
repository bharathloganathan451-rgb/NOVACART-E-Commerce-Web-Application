import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getAdminDashboardStats, updateOrderByAdmin } from '../services/admin.service.js';
import { listProducts } from '../services/product.service.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getAdminDashboardStats();
  res.status(200).json({ success: true, data });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const result = await listProducts(req.query, true);
  res.status(200).json({ success: true, data: result });
});

export const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please select at least one image file to upload.');
  }
  const urls = req.files.map((file) => `/uploads/${file.filename}`);
  res.status(201).json({
    success: true,
    message: 'Images uploaded successfully.',
    data: { urls },
  });
});

export const getAdminOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
  const search = req.query.search?.trim();
  const status = req.query.status?.trim();

  const where = {};
  if (status && status !== 'ALL') {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { shippingName: { contains: search, mode: 'insensitive' } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
        payment: true,
      },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

export const updateAdminOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderByAdmin(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: 'Order updated successfully.',
    data: { order },
  });
});

export const getAdminCustomers = asyncHandler(async (req, res) => {
  const search = req.query.search?.trim();
  const where = { role: 'CUSTOMER' };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
    ];
  }

  const customers = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
      orders: {
        select: { totalAmount: true, status: true },
      },
    },
  });

  const formatted = customers.map((c) => {
    const totalSpent = c.orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.totalAmount), 0);
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      isActive: c.isActive,
      createdAt: c.createdAt,
      orderCount: c._count.orders,
      totalSpent: Number(totalSpent.toFixed(2)),
    };
  });

  res.status(200).json({
    success: true,
    data: { customers: formatted },
  });
});

export const getAdminCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      addresses: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        include: { items: true, payment: true },
      },
    },
  });

  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  res.status(200).json({
    success: true,
    data: { customer },
  });
});

export const updateCustomerAccountStatus = asyncHandler(async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) {
    throw new ApiError(404, 'Customer not found.');
  }
  if (target.role === 'ADMIN') {
    throw new ApiError(400, 'Administrator accounts cannot be deactivated here.');
  }

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: { isActive: req.body.isActive },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
    },
  });

  res.status(200).json({
    success: true,
    message: `Customer account ${updated.isActive ? 'activated' : 'deactivated'}.`,
    data: { customer: updated },
  });
});
