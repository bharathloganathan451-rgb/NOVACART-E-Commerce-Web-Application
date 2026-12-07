import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from '../store/store';
import ProductCard from '../components/common/ProductCard';
import Navbar from '../components/common/Navbar';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    categoryService: {
      ...actual.categoryService,
      getAll: vi.fn().mockResolvedValue({ data: { categories: [] } }),
    },
  };
});

describe('NOVACART Frontend Components', () => {
  it('renders ProductCard with discounted price, rating, and Add button', () => {
    const store = createStore();
    const product = {
      id: 'p-1',
      slug: 'aether-headphones',
      name: 'Aether Studio Headphones',
      brand: 'AetherSound',
      price: 200,
      discountPercent: 15,
      discountedPrice: 170,
      stock: 12,
      avgRating: 4.9,
      images: [],
      category: { name: 'Electronics & Audio' },
    };

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Aether Studio Headphones')).toBeInTheDocument();
    expect(screen.getByText('$170.00')).toBeInTheDocument();
    expect(screen.getByText('-15%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add aether studio headphones to cart/i })).toBeEnabled();
  });

  it('disables Add button on out-of-stock products', () => {
    const store = createStore();
    const product = {
      id: 'p-2',
      slug: 'sold-out-item',
      name: 'Sold Out Item',
      brand: 'NovaTech',
      price: 99,
      discountPercent: 0,
      discountedPrice: 99,
      stock: 0,
      avgRating: 4.5,
      images: [],
      category: { name: 'Computing' },
    };

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add sold out item to cart/i })).toBeDisabled();
  });

  it('renders Navbar with NOVACART brand and cart badge count from Redux store', async () => {
    const store = createStore({
      auth: { user: null, isAuthenticated: false, loading: false, initialized: true, error: null },
      cart: {
        cartId: null,
        items: [],
        totalItems: 3,
        subtotal: 0,
        discountAmount: 0,
        discountedSubtotal: 0,
        shippingFee: 0,
        totalAmount: 0,
        freeShippingThreshold: 100,
        loading: false,
        updatingId: null,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText('3')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
  });
});
