import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const mockUserCustomer = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+91 98765 11111',
  role: 'CUSTOMER',
  isActive: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

const mockUserAdmin = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Vikram Mehta',
  email: 'admin@novacart.com',
  phone: '+91 98765 00001',
  role: 'ADMIN',
  isActive: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

const mockProduct = {
  id: '33333333-3333-4333-8333-333333333333',
  name: 'Aether Studio ANC Wireless Headphones',
  slug: 'aether-studio-anc-headphones',
  description: 'Studio ANC headphones',
  brand: 'AetherSound',
  price: 200,
  discountPercent: 10,
  stock: 5,
  images: ['https://example.com/img.jpg'],
  specifications: { Driver: '40mm' },
  isActive: true,
  isFeatured: true,
  isTrending: true,
  salesCount: 10,
  avgRating: 4.8,
  reviewCount: 2,
  categoryId: '44444444-4444-4444-8444-444444444444',
  category: { id: '44444444-4444-4444-8444-444444444444', name: 'Electronics', slug: 'electronics' },
  createdAt: new Date(),
  updatedAt: new Date(),
};

const prismaMock = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
    count: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
  },
  category: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
  },
  product: {
    count: vi.fn(),
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  },
  cart: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  cartItem: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
  },
  order: {
    count: vi.fn(),
    aggregate: vi.fn(),
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  address: {
    count: vi.fn(),
    create: vi.fn(),
  },
  newsletterSubscription: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  $transaction: vi.fn(),
  $connect: vi.fn(),
  $disconnect: vi.fn(),
};

vi.mock('../src/config/prisma.js', () => ({ prisma: prismaMock }));

const { default: app } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');

const customerToken = jwt.sign(
  { userId: mockUserCustomer.id, role: 'CUSTOMER' },
  env.jwtSecret,
  { expiresIn: '1h' }
);
const adminToken = jwt.sign(
  { userId: mockUserAdmin.id, role: 'ADMIN' },
  env.jwtSecret,
  { expiresIn: '1h' }
);

describe('NOVACART REST API & Security Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.user.findUnique.mockImplementation(async ({ where }) => {
      if (where?.id === mockUserCustomer.id) return mockUserCustomer;
      if (where?.id === mockUserAdmin.id) return mockUserAdmin;
      if (where?.email === mockUserCustomer.email) {
        return {
          ...mockUserCustomer,
          passwordHash: await bcrypt.hash('Customer@123', 4),
        };
      }
      return null;
    });
  });

  it('GET /api/health returns 200 healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('NOVACART API');
  });

  it('POST /api/auth/register rejects weak password and duplicate emails', async () => {
    const weakRes = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'new@example.com',
      password: 'weak',
    });
    expect(weakRes.status).toBe(400);

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Aarav',
      email: 'aarav@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(dupRes.status).toBe(409);
  });

  it('POST /api/auth/login rejects invalid credentials with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'aarav@example.com',
      password: 'WrongPassword123',
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/auth/login returns JWT and sanitized user on valid login', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'aarav@example.com',
      password: 'Customer@123',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('blocks unauthenticated access to protected customer routes with 401', async () => {
    const cartRes = await request(app).get('/api/cart');
    expect(cartRes.status).toBe(401);

    const ordersRes = await request(app).get('/api/orders/my-orders');
    expect(ordersRes.status).toBe(401);
  });

  it('prevents CUSTOMER role from accessing ADMIN routes (403 Forbidden)', async () => {
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(dashRes.status).toBe(403);

    const createProdRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Hack' });
    expect(createProdRes.status).toBe(403);
  });

  it('allows ADMIN role to access /api/admin/dashboard', async () => {
    prismaMock.order.count.mockResolvedValue(5);
    prismaMock.user.count.mockResolvedValue(3);
    prismaMock.product.count.mockResolvedValue(32);
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.order.aggregate.mockResolvedValue({ _sum: { totalAmount: 1450 } });
    prismaMock.order.findMany.mockResolvedValue([]);
    prismaMock.category.findMany.mockResolvedValue([]);

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.metrics.totalRevenue).toBe(1450);
  });

  it('GET /api/products returns paginated products with computed discountedPrice', async () => {
    prismaMock.product.count.mockResolvedValue(1);
    prismaMock.product.findMany.mockResolvedValue([mockProduct]);

    const res = await request(app).get('/api/products?sort=price_asc&page=1');
    expect(res.status).toBe(200);
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.data.products[0].discountedPrice).toBe(180);
    expect(res.body.data.pagination.total).toBe(1);
  });

  it('POST /api/cart prevents adding quantity exceeding stock', async () => {
    prismaMock.product.findUnique.mockResolvedValue(mockProduct); // stock = 5
    prismaMock.cart.findUnique.mockResolvedValue({ id: 'cart-1', userId: mockUserCustomer.id });
    prismaMock.cartItem.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: mockProduct.id, quantity: 10 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Only 5 unit/i);
  });

  it('POST /api/orders creates order transactionally using backend prices and clears cart', async () => {
    const txMock = {
      cart: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'cart-1',
          userId: mockUserCustomer.id,
          items: [{ id: 'ci-1', productId: mockProduct.id, quantity: 2, product: mockProduct }],
        }),
      },
      order: {
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 'order-999',
          ...data,
        })),
      },
      product: {
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      cartItem: {
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      address: {
        count: vi.fn().mockResolvedValue(1),
        create: vi.fn(),
      },
    };

    prismaMock.$transaction.mockImplementation(async (cb) => cb(txMock));

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shippingName: 'Aarav Sharma',
        shippingPhone: '9876543210',
        shippingAddress: '42 Indiranagar 100 Feet Road',
        shippingCity: 'Bengaluru',
        shippingState: 'Karnataka',
        shippingPostalCode: '560038',
        paymentMethod: 'SIMULATED_ONLINE',
        // Attempting to tamper price on client side should be ignored
        totalAmount: 1.0,
      });

    expect(res.status).toBe(201);
    // 2 * (200 - 10% = 180) = 360, free shipping >= 100
    expect(res.body.data.order.totalAmount).toBe(360);
    expect(res.body.data.order.status).toBe('CONFIRMED');
    expect(txMock.product.updateMany).toHaveBeenCalledTimes(1);
    expect(txMock.cartItem.deleteMany).toHaveBeenCalledWith({ where: { cartId: 'cart-1' } });
  });

  it('POST /api/newsletter/subscribe validates email and subscribes', async () => {
    prismaMock.newsletterSubscription.findUnique.mockResolvedValue(null);
    prismaMock.newsletterSubscription.create.mockResolvedValue({
      id: 'sub-1',
      email: 'reader@example.com',
    });

    const res = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'reader@example.com' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});
