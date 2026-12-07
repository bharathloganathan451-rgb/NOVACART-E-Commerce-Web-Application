export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calculateDiscountedUnitPrice(price, discountPercent = 0) {
  const unitPrice = Number(price);
  const pct = Math.max(0, Math.min(95, Number(discountPercent) || 0));
  const discountPerUnit = roundMoney((unitPrice * pct) / 100);
  const finalUnitPrice = roundMoney(unitPrice - discountPerUnit);
  return {
    unitPrice: roundMoney(unitPrice),
    discountPercent: roundMoney(pct),
    discountPerUnit,
    finalUnitPrice,
  };
}

export function calculateCartOrOrderTotals(items) {
  let subtotal = 0;
  let discountAmount = 0;
  let totalItems = 0;

  const normalizedItems = items.map((item) => {
    const qty = Number(item.quantity);
    const product = item.product || item;
    const pricing = calculateDiscountedUnitPrice(product.price, product.discountPercent);
    const lineOriginal = roundMoney(pricing.unitPrice * qty);
    const lineDiscount = roundMoney(pricing.discountPerUnit * qty);
    const lineTotal = roundMoney(pricing.finalUnitPrice * qty);

    subtotal = roundMoney(subtotal + lineOriginal);
    discountAmount = roundMoney(discountAmount + lineDiscount);
    totalItems += qty;

    return {
      ...item,
      pricing: {
        ...pricing,
        lineOriginal,
        lineDiscount,
        lineTotal,
      },
    };
  });

  const discountedSubtotal = roundMoney(subtotal - discountAmount);
  const shippingFee =
    totalItems === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const totalAmount = roundMoney(discountedSubtotal + shippingFee);

  return {
    items: normalizedItems,
    totalItems,
    subtotal,
    discountAmount,
    discountedSubtotal,
    shippingFee,
    totalAmount,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
}
