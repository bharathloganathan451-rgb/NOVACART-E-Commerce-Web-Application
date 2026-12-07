import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { cancelOrder } from './order.service.js';

export async function getAdminDashboardStats() {
  const [
    totalOrders,
    pendingOrders,
    deliveredOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    revenueAgg,
    recentOrders,
    allOrdersForCharts,
    categoriesWithProducts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY'] } },
    }),
    prisma.order.count({ where: { status: 'DELIVERED' } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.product.findMany({
      where: { stock: { lte: 10 }, isActive: true },
      orderBy: { stock: 'asc' },
      take: 8,
      include: { category: { select: { name: true } } },
    }),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { totalAmount: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        user: { select: { id: true, name: true, email: true } },
        payment: true,
      },
    }),
    prisma.order.findMany({
      select: {
        status: true,
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.category.findMany({
      include: {
        products: {
          select: { salesCount: true, price: true },
        },
      },
    }),
  ]);

  // Group revenue by date (last 14 entries / days)
  const revenueByDateMap = new Map();
  const statusCountMap = new Map();

  for (const ord of allOrdersForCharts) {
    statusCountMap.set(ord.status, (statusCountMap.get(ord.status) || 0) + 1);
    if (ord.status !== 'CANCELLED') {
      const dateKey = ord.createdAt.toISOString().slice(0, 10);
      const prev = revenueByDateMap.get(dateKey) || { date: dateKey, revenue: 0, orders: 0 };
      prev.revenue = Number((prev.revenue + Number(ord.totalAmount)).toFixed(2));
      prev.orders += 1;
      revenueByDateMap.set(dateKey, prev);
    }
  }

  const revenueChart = Array.from(revenueByDateMap.values()).slice(-14);
  const statusChart = Array.from(statusCountMap.entries()).map(([status, count]) => ({
    status: status.replaceAll('_', ' '),
    count,
  }));

  const categoryChart = categoriesWithProducts.map((cat) => ({
    name: cat.name,
    unitsSold: cat.products.reduce((sum, p) => sum + p.salesCount, 0),
    productCount: cat.products.length,
  }));

  return {
    metrics: {
      totalRevenue: Number(revenueAgg._sum.totalAmount || 0),
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      deliveredOrders,
      lowStockCount: lowStockProducts.length,
    },
    lowStockProducts,
    recentOrders,
    charts: {
      revenueChart,
      statusChart,
      categoryChart,
    },
  };
}

export async function updateOrderByAdmin(orderId, { status, paymentStatus, note }, adminUser) {
  if (status === 'CANCELLED') {
    return cancelOrder(orderId, adminUser, note || 'Cancelled by administrator.');
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true, items: true },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.status === 'CANCELLED' && status && status !== 'CANCELLED') {
    throw new ApiError(400, 'Cannot reactivate a cancelled order.');
  }

  const history = Array.isArray(order.statusHistory) ? [...order.statusHistory] : [];
  if (status && status !== order.status) {
    history.push({
      status,
      timestamp: new Date().toISOString(),
      note: note || `Order status updated to ${status.replaceAll('_', ' ')}.`,
    });
  }

  // Automatic COD payment settlement when order is marked DELIVERED unless overridden
  let resolvedPaymentStatus = paymentStatus;
  if (!resolvedPaymentStatus && status === 'DELIVERED' && order.payment?.method === 'COD') {
    resolvedPaymentStatus = 'PAID';
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      ...(status ? { status, statusHistory: history } : {}),
      ...(resolvedPaymentStatus && order.payment
        ? {
            payment: {
              update: {
                status: resolvedPaymentStatus,
                paidAt: resolvedPaymentStatus === 'PAID' ? order.payment.paidAt || new Date() : null,
              },
            },
          }
        : {}),
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: true,
      payment: true,
    },
  });
}
