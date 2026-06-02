import type { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma.js';
import { generateTokens, verifyToken } from '../utils/jwt.js';
import { touchStreak } from '../services/gamification.js';
import { logSecurityEvent } from '../lib/auditLog.js';
import type { AuthedRequest } from '../middleware/auth.js';
import { serializeUser } from './user.controller.js';
import { verifyZaloLogin, getZaloPhone } from '../services/zalo.service.js';

/** Đăng nhập / tạo hồ sơ đơn giản bằng tên + SĐT (+ xã). */
export async function login(req: AuthedRequest & { valid?: any }, res: Response) {
  const { fullName, phone, communeId, ageGroup } = req.valid;

  const lowestLevel = await prisma.level.findFirst({ orderBy: { sortOrder: 'asc' } });

  let user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        fullName,
        phone,
        communeId: communeId ?? null,
        ageGroup: ageGroup ?? null,
        levelId: lowestLevel?.id ?? null,
      },
    });
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { fullName, communeId: communeId ?? user.communeId, ageGroup: ageGroup ?? user.ageGroup },
    });
  }

  await touchStreak(user.id);
  const tokens = generateTokens({ id: user.id, role: user.role, type: 'user' });
  const full = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    include: { commune: true, level: true },
  });

  res.json({ success: true, data: { user: serializeUser(full), ...tokens } });
}

/** Đăng nhập Zalo Mini App: xác minh access token (+ phone token) qua Zalo Graph API. */
export async function zaloLogin(req: AuthedRequest & { valid?: any }, res: Response) {
  const { accessToken, phoneToken } = req.valid;
  const profile = await verifyZaloLogin(accessToken);

  let phone: string | null = null;
  if (phoneToken) {
    try {
      phone = await getZaloPhone(accessToken, phoneToken);
    } catch {
      /* không lấy được SĐT thì bỏ qua */
    }
  }
  // Tránh đụng ràng buộc unique phone nếu số đã thuộc về người khác
  if (phone) {
    const other = await prisma.user.findUnique({ where: { phone } });
    if (other && other.zaloId !== profile.zaloId) phone = null;
  }

  const lowestLevel = await prisma.level.findFirst({ orderBy: { sortOrder: 'asc' } });
  let user = await prisma.user.findUnique({ where: { zaloId: profile.zaloId } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        fullName: profile.name || 'Người dùng Zalo',
        zaloId: profile.zaloId,
        avatarUrl: profile.avatar ?? null,
        phone,
        levelId: lowestLevel?.id ?? null,
      },
    });
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: profile.name || user.fullName,
        avatarUrl: profile.avatar ?? user.avatarUrl,
        phone: phone ?? user.phone,
      },
    });
  }

  await touchStreak(user.id);
  const tokens = generateTokens({ id: user.id, role: user.role, type: 'user' });
  const full = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    include: { commune: true, level: true },
  });
  res.json({ success: true, data: { user: serializeUser(full), ...tokens } });
}

export async function adminLogin(req: AuthedRequest & { valid?: any }, res: Response) {
  const { username, password } = req.valid;
  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    logSecurityEvent('admin_login_failed', { username });
    res.status(401).json({ success: false, message: 'Sai tài khoản hoặc mật khẩu' });
    return;
  }
  const tokens = generateTokens({ id: admin.id, role: 'admin', type: 'admin' });
  res.json({ success: true, data: { admin: { id: admin.id, username: admin.username }, ...tokens } });
}

export async function refresh(req: AuthedRequest & { valid?: any }, res: Response) {
  const { refreshToken } = req.valid;
  const result = verifyToken(refreshToken, true);
  if (!result.valid) {
    res.status(401).json({ success: false, message: 'Refresh token không hợp lệ' });
    return;
  }
  const type = (result.decoded.type as 'user' | 'admin') ?? 'user';
  const role = type === 'admin' ? 'admin' : 'user';
  const tokens = generateTokens({ id: result.decoded.id, role, type });
  res.json({ success: true, data: tokens });
}
