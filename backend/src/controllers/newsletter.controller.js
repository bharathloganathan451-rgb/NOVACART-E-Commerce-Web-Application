import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const existing = await prisma.newsletterSubscription.findUnique({ where: { email } });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'You are already subscribed to NOVACART updates.',
      data: { subscription: existing },
    });
  }

  const subscription = await prisma.newsletterSubscription.create({
    data: { email },
  });

  res.status(201).json({
    success: true,
    message: 'Successfully subscribed to NOVACART Insider alerts!',
    data: { subscription },
  });
});
