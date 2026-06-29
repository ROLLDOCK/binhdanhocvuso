import type { Server as HttpServer } from 'http';
import { Server as IOServer } from 'socket.io';
import { corsOrigin } from './cors.js';
import { verifyToken } from '../utils/jwt.js';

let io: IOServer | null = null;

export function initSocket(httpServer: HttpServer): IOServer {
  io = new IOServer(httpServer, {
    cors: { origin: corsOrigin, credentials: true },
  });

  io.on('connection', (socket) => {
    // Người dùng tham gia phòng theo userId để nhận thông báo XP/huy hiệu.
    // Bắt buộc kèm token và chỉ cho join đúng phòng của chính mình
    // (tránh nghe lén thông báo của user khác).
    socket.on('join', (userId: number, token?: string) => {
      if (!userId || !token) return;
      const result = verifyToken(token);
      if (result.valid && result.decoded.id === userId) socket.join(`user_${userId}`);
    });
    // Theo dõi leaderboard (toàn quốc hoặc theo xã)
    socket.on('watch:leaderboard', (scope: string) => {
      socket.join(`lb_${scope || 'global'}`);
    });
  });

  return io;
}

export function getIO(): IOServer | null {
  return io;
}

/** Bắn sự kiện tới 1 user (vd: nhận huy hiệu, lên cấp). */
export function emitToUser(userId: number, event: string, payload: unknown): void {
  io?.to(`user_${userId}`).emit(event, payload);
}

/** Báo cho mọi người đang xem leaderboard rằng có thay đổi. */
export function emitLeaderboardChanged(scope = 'global'): void {
  io?.to(`lb_${scope}`).emit('leaderboard:changed', { scope });
  io?.to('lb_global').emit('leaderboard:changed', { scope: 'global' });
}
