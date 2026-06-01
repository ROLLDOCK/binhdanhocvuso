import jwt from 'jsonwebtoken';

export interface TokenUser {
  id: number;
  role: string;
  type?: 'user' | 'admin';
}

const accessSecret = () => process.env.JWT_SECRET || 'dev-access-secret';
const refreshSecret = () => process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret';

export const generateAccessToken = (user: TokenUser): string =>
  jwt.sign({ id: user.id, role: user.role, type: user.type ?? 'user' }, accessSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  } as jwt.SignOptions);

export const generateRefreshToken = (user: TokenUser): string =>
  jwt.sign({ id: user.id, type: user.type ?? 'user' }, refreshSecret(), {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  } as jwt.SignOptions);

export const generateTokens = (user: TokenUser) => ({
  accessToken: generateAccessToken(user),
  refreshToken: generateRefreshToken(user),
});

export const verifyToken = (token: string, isRefresh = false) => {
  try {
    const decoded = jwt.verify(token, isRefresh ? refreshSecret() : accessSecret(), {
      algorithms: ['HS256'],
    }) as jwt.JwtPayload & TokenUser;
    return { valid: true as const, decoded };
  } catch (error) {
    const e = error as Error;
    return { valid: false as const, error: e.name, message: e.message };
  }
};
