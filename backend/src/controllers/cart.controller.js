import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addItemToCart,
  clearCart,
  getCartSummary,
  removeCartItem,
  updateCartItemQuantity,
} from '../services/cart.service.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartSummary(req.user.id);
  res.status(200).json({ success: true, data: cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await addItemToCart(req.user.id, productId, quantity);
  res.status(200).json({
    success: true,
    message: 'Added to shopping cart.',
    data: cart,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await updateCartItemQuantity(req.user.id, req.params.itemId, req.body.quantity);
  res.status(200).json({
    success: true,
    message: 'Cart updated.',
    data: cart,
  });
});

export const deleteCartItem = asyncHandler(async (req, res) => {
  const cart = await removeCartItem(req.user.id, req.params.itemId);
  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    data: cart,
  });
});

export const clearUserCart = asyncHandler(async (req, res) => {
  const cart = await clearCart(req.user.id);
  res.status(200).json({
    success: true,
    message: 'Cart cleared.',
    data: cart,
  });
});
