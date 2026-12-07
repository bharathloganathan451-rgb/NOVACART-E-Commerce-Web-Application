import { describe, expect, it } from 'vitest';
import {
  calculateCartOrOrderTotals,
  calculateDiscountedUnitPrice,
  roundMoney,
} from '../src/utils/pricing.js';

describe('Backend Pricing & Order Calculation Engine', () => {
  it('rounds monetary values accurately to 2 decimal places', () => {
    expect(roundMoney(19.995)).toBe(20);
    expect(roundMoney(10.234)).toBe(10.23);
  });

  it('calculates unit discount and final unit price accurately', () => {
    const result = calculateDiscountedUnitPrice(200, 15);
    expect(result.unitPrice).toBe(200);
    expect(result.discountPercent).toBe(15);
    expect(result.discountPerUnit).toBe(30);
    expect(result.finalUnitPrice).toBe(170);
  });

  it('adds standard $9.99 shipping when discounted subtotal is under $100', () => {
    const totals = calculateCartOrOrderTotals([
      {
        quantity: 1,
        product: { price: 80, discountPercent: 10 }, // 72.00
      },
    ]);
    expect(totals.subtotal).toBe(80);
    expect(totals.discountAmount).toBe(8);
    expect(totals.discountedSubtotal).toBe(72);
    expect(totals.shippingFee).toBe(9.99);
    expect(totals.totalAmount).toBe(81.99);
  });

  it('applies FREE shipping when discounted subtotal is $100 or above', () => {
    const totals = calculateCartOrOrderTotals([
      {
        quantity: 2,
        product: { price: 100, discountPercent: 10 }, // 2 * 90 = 180
      },
    ]);
    expect(totals.totalItems).toBe(2);
    expect(totals.subtotal).toBe(200);
    expect(totals.discountAmount).toBe(20);
    expect(totals.shippingFee).toBe(0);
    expect(totals.totalAmount).toBe(180);
  });

  it('returns zero shipping and totals for an empty cart', () => {
    const totals = calculateCartOrOrderTotals([]);
    expect(totals.totalItems).toBe(0);
    expect(totals.shippingFee).toBe(0);
    expect(totals.totalAmount).toBe(0);
  });
});
