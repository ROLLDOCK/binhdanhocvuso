import type { NextFunction, Request, Response } from 'express';

/**
 * Defense-in-depth (theo doanthanhnien): mọi mutation phải có header
 * X-Requested-With: XMLHttpRequest. Bỏ qua GET/HEAD/OPTIONS và multipart upload.
 */
export function requireXhrHeader(req: Request, res: Response, next: NextFunction): void {
  const safe = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  const isMultipart = (req.headers['content-type'] || '').includes('multipart/form-data');
  if (safe || isMultipart) {
    next();
    return;
  }
  if (req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    res.status(403).json({ success: false, message: 'Yêu cầu không hợp lệ (thiếu X-Requested-With)' });
    return;
  }
  next();
}
