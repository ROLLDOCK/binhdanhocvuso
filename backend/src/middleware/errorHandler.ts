import type { NextFunction, Request, Response } from 'express';

/** Bọc async handler để tự bắt lỗi đẩy về errorHandler. */
export function asyncHandler<T extends Request>(
  fn: (req: T, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as T, res, next)).catch(next);
  };
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ success: false, message: 'Không tìm thấy endpoint' });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction): void {
  const status = err?.status || err?.statusCode || 500;
  if (status >= 500) console.error('[ERROR]', err);
  res.status(status).json({
    success: false,
    message: err?.message || 'Lỗi máy chủ',
  });
}
