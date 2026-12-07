import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

export const validate =
  (schemas = {}) =>
  (req, res, next) => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formatted = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        return next(new ApiError(400, formatted[0]?.message || 'Validation failed', formatted));
      }
      next(error);
    }
  };
