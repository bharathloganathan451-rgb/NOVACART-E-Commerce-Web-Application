import multer from 'multer';
import { env } from '../config/env.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  // Prisma known request errors
  if (err?.code === 'P2002') {
    statusCode = 409;
    const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    message = `A record with this ${fields} already exists.`;
  } else if (err?.code === 'P2025') {
    statusCode = 404;
    message = 'Requested resource was not found.';
  } else if (err?.code === 'P2003') {
    statusCode = 400;
    message = 'Operation failed due to a related record constraint.';
  }

  // Multer upload errors
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = `Uploaded file exceeds the ${env.maxFileSizeMb}MB size limit.`;
    } else {
      message = err.message;
    }
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('Unhandled API error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && env.nodeEnv === 'production' ? 'Internal Server Error' : message,
    ...(details ? { details } : {}),
  });
};
