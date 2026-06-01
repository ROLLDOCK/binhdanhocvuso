import rateLimit from 'express-rate-limit';

const skipLocalhost = (req: { ip?: string }) =>
  req.ip === '::1' || req.ip === '127.0.0.1' || req.ip === '::ffff:127.0.0.1';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipLocalhost,
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Bạn thử đăng nhập quá nhiều lần, vui lòng đợi ít phút.' },
  skip: skipLocalhost,
});

// AI tốn quota -> giới hạn chặt hơn (không skip localhost để test được giới hạn).
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, message: 'Bạn hỏi hơi nhanh, đợi một chút rồi thử lại nhé.' },
});
