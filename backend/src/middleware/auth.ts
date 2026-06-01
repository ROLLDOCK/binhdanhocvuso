import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/jwt.js';

export interface AuthedRequest extends Request {
  user?: { id: number; role: string; type: 'user' | 'admin' };
}

/** Bắt buộc đăng nhập (user hoặc admin). */
export function authenticateToken(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
    return;
  }
  const result = verifyToken(token);
  if (!result.valid) {
    res.status(401).json({ success: false, message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
    return;
  }
  req.user = {
    id: result.decoded.id,
    role: result.decoded.role ?? 'user',
    type: (result.decoded.type as 'user' | 'admin') ?? 'user',
  };
  next();
}

/** Chỉ cho admin. */
export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (req.user?.type !== 'admin' && req.user?.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Yêu cầu quyền quản trị' });
    return;
  }
  next();
}

/** Gắn user nếu có token, nhưng không bắt buộc (cho endpoint AI công khai). */
export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    const result = verifyToken(token);
    if (result.valid) {
      req.user = {
        id: result.decoded.id,
        role: result.decoded.role ?? 'user',
        type: (result.decoded.type as 'user' | 'admin') ?? 'user',
      };
    }
  }
  next();
}
