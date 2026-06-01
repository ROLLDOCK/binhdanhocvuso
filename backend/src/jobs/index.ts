import cron from 'node-cron';
import prisma from '../lib/prisma.js';
import { logInfo } from '../lib/auditLog.js';

/** Reset streak cho user không hoạt động quá 1 ngày. */
async function resetStaleStreaks() {
  const cutoff = new Date(Date.now() - 36 * 60 * 60 * 1000); // 36h
  const { count } = await prisma.user.updateMany({
    where: { currentStreak: { gt: 0 }, lastActiveAt: { lt: cutoff } },
    data: { currentStreak: 0 },
  });
  if (count) logInfo('CRON', `Reset streak cho ${count} người dùng không hoạt động`);
}

/** Đổi "Thử thách hôm nay" — chọn ngẫu nhiên một kỹ năng. */
async function rotateDailyChallenge() {
  const total = await prisma.skill.count();
  if (!total) return;
  const skip = Math.floor(Math.random() * total);
  const skill = await prisma.skill.findFirst({ skip, orderBy: { id: 'asc' } });
  if (!skill) return;
  await prisma.setting.upsert({
    where: { key: 'daily_challenge' },
    create: { key: 'daily_challenge', value: { skillId: skill.id, date: new Date().toISOString() } },
    update: { value: { skillId: skill.id, date: new Date().toISOString() } },
  });
  logInfo('CRON', `Thử thách hôm nay: ${skill.name}`);
}

/** Dọn ai_logs cũ hơn 30 ngày. */
async function cleanupAiLogs() {
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const { count } = await prisma.aiLog.deleteMany({ where: { createdAt: { lt: cutoff } } });
  if (count) logInfo('CRON', `Đã dọn ${count} ai_logs cũ`);
}

export function startJobs(): void {
  // 00:05 mỗi ngày: reset streak + đổi thử thách
  cron.schedule('5 0 * * *', () => {
    resetStaleStreaks().catch((e) => console.error('[CRON] streak', e));
    rotateDailyChallenge().catch((e) => console.error('[CRON] challenge', e));
  });
  // 03:00 mỗi ngày: dọn log
  cron.schedule('0 3 * * *', () => {
    cleanupAiLogs().catch((e) => console.error('[CRON] cleanup', e));
  });

  // Đảm bảo có thử thách ngay khi khởi động nếu chưa có
  prisma.setting
    .findUnique({ where: { key: 'daily_challenge' } })
    .then((s) => {
      if (!s) return rotateDailyChallenge();
    })
    .catch(() => undefined);

  logInfo('CRON', 'Đã lên lịch các tác vụ tự động');
}
