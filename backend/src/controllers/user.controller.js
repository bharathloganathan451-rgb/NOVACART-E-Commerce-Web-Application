import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      addresses: {
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      },
    },
  });

  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      name: req.body.name,
      phone: req.body.phone || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: updated },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const isCurrentValid = await bcrypt.compare(req.body.currentPassword, user.passwordHash);

  if (!isCurrentValid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash },
  });

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

export const addAddress = asyncHandler(async (req, res) => {
  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }
    return tx.address.create({
      data: {
        ...req.body,
        userId: req.user.id,
      },
    });
  });

  res.status(201).json({
    success: true,
    message: 'Address saved.',
    data: { address },
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) {
    throw new ApiError(404, 'Address not found.');
  }

  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }
    return tx.address.update({
      where: { id: req.params.id },
      data: req.body,
    });
  });

  res.status(200).json({
    success: true,
    message: 'Address updated.',
    data: { address },
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) {
    throw new ApiError(404, 'Address not found.');
  }

  await prisma.address.delete({ where: { id: req.params.id } });
  res.status(200).json({
    success: true,
    message: 'Address deleted.',
  });
});
