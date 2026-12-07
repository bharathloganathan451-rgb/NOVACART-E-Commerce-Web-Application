import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { loginUser, registerUser } from '../services/auth.service.js';

function getCookieOptions(rememberMe = true) {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  res.cookie('novacart_token', token, getCookieOptions(true));
  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  res.cookie('novacart_token', token, getCookieOptions(req.body.rememberMe ?? true));
  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: { user, token },
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('novacart_token', {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  // Intentionally return a generic success response to prevent account enumeration
  res.status(200).json({
    success: true,
    message:
      'If an account is registered with that email address, password reset instructions have been queued.',
  });
});
