import type { Response } from 'express';
import prisma from '../lib/prisma.js';
import type { AuthedRequest } from '../middleware/auth.js';
import { progressPercent } from '../services/gamification.js';

type UserWithRel = Awaited<ReturnType<typeof fetchFullUser>>;

function fetchFullUser(id: number) {
  return prisma.user.findUniqueOrThrow({
    where: { id },
    include: { commune: true, level: true },
  });
}

export function serializeUser(u: UserWithRel) {
  return {
    id: u.id,
    fullName: u.fullName,
    phone: u.phone,
    avatarUrl: u.avatarUrl,
    ageGroup: u.ageGroup,
    role: u.role,
    communeId: u.communeId,
    commune: u.commune ? { id: u.commune.id, name: u.commune.name } : null,
    level: u.level
      ? { id: u.level.id, code: u.level.code, name: u.level.name, minXp: u.level.minXp, sortOrder: u.level.sortOrder }
      : null,
    totalXp: u.totalXp,
    currentStreak: u.currentStreak,
  };
}

export async function me(req: AuthedRequest, res: Response) {
  const user = await fetchFullUser(req.user!.id);
  res.json({ success: true, data: serializeUser(user) });
}

export async function updateMe(req: AuthedRequest & { valid?: any }, res: Response) {
  await prisma.user.update({ where: { id: req.user!.id }, data: req.valid });
  const user = await fetchFullUser(req.user!.id);
  res.json({ success: true, data: serializeUser(user) });
}

export async function myProgress(req: AuthedRequest, res: Response) {
  const userId = req.user!.id;
  const [userSkills, totalSkills, badges, levels, user, xpByDay] = await Promise.all([
    prisma.userSkill.findMany({ where: { userId }, include: { skill: { include: { world: true } } } }),
    prisma.skill.count(),
    prisma.userBadge.count({ where: { userId } }),
    prisma.level.findMany({ orderBy: { sortOrder: 'asc' } }),
    fetchFullUser(userId),
    prisma.xpEvent.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
  ]);

  const completed = userSkills.filter((s) => s.progressPercent >= 100).length;
  const nextLevel = levels.find((l) => l.minXp > user.totalXp) ?? null;

  // XP cộng dồn theo ngày (cho biểu đồ)
  const byDay = new Map<string, number>();
  let running = 0;
  for (const ev of xpByDay) {
    running += ev.amount;
    const key = new Date(ev.createdAt).toISOString().slice(0, 10);
    byDay.set(key, running);
  }

  res.json({
    success: true,
    data: {
      user: serializeUser(user),
      completedSkills: completed,
      totalSkills,
      badges,
      nextLevel: nextLevel ? { name: nextLevel.name, minXp: nextLevel.minXp } : null,
      xpHistory: Array.from(byDay.entries()).map(([date, xp]) => ({ date, xp })),
      worlds: groupByWorld(userSkills),
    },
  });
}

function groupByWorld(userSkills: { progressPercent: number; skill: { world: { code: string; name: string } } }[]) {
  const m = new Map<string, { name: string; done: number; total: number }>();
  for (const us of userSkills) {
    const code = us.skill.world.code;
    const cur = m.get(code) ?? { name: us.skill.world.name, done: 0, total: 0 };
    cur.total += 1;
    if (us.progressPercent >= 100) cur.done += 1;
    m.set(code, cur);
  }
  return Array.from(m.values());
}

export async function myBadges(req: AuthedRequest, res: Response) {
  const userId = req.user!.id;
  const [earned, all] = await Promise.all([
    prisma.userBadge.findMany({ where: { userId }, include: { badge: true }, orderBy: { earnedAt: 'desc' } }),
    prisma.badge.findMany(),
  ]);
  const earnedIds = new Set(earned.map((e) => e.badgeId));
  res.json({
    success: true,
    data: {
      earned: earned.map((e) => ({ ...e.badge, earnedAt: e.earnedAt })),
      locked: all.filter((b) => !earnedIds.has(b.id)),
    },
  });
}

export async function myPending(req: AuthedRequest, res: Response) {
  const pending = await prisma.pendingTask.findMany({
    where: { userId: req.user!.id, status: 'pending' },
    include: { skill: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: pending });
}

export { progressPercent };
