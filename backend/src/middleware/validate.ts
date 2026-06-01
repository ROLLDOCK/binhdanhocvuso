import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';

/** Validate req.body bằng Zod, gắn dữ liệu đã parse vào req.valid. */
export function validateBody(schema: ZodTypeAny) {
  return (req: Request & { valid?: unknown }, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        success: false,
        message: result.error.issues[0]?.message || 'Dữ liệu không hợp lệ',
        errors: result.error.flatten().fieldErrors,
      });
      return;
    }
    req.valid = result.data;
    next();
  };
}

/** Validate query string. */
export function validateQuery(schema: ZodTypeAny) {
  return (req: Request & { validQuery?: unknown }, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      res.status(400).json({
        success: false,
        message: result.error.issues[0]?.message || 'Tham số không hợp lệ',
      });
      return;
    }
    req.validQuery = result.data;
    next();
  };
}
