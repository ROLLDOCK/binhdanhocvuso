import type { Request, Response } from 'express';
import prisma from '../lib/prisma.js';
import type { AuthedRequest } from '../middleware/auth.js';

export async function stats(_req: Request, res: Response) {
  const [users, skills, badges, communes, completedSkills, totalXp] = await Promise.all([
    prisma.user.count(),
    prisma.skill.count(),
    prisma.badge.count(),
    prisma.commune.count(),
    prisma.userSkill.count({ where: { progressPercent: { gte: 100 } } }),
    prisma.xpEvent.aggregate({ _sum: { amount: true } }),
  ]);
  res.json({
    success: true,
    data: {
      users,
      skills,
      badges,
      communes,
      completedSkills,
      totalXp: totalXp._sum.amount ?? 0,
    },
  });
}

/** Bảng xếp hạng: scope=global (mặc định) hoặc commune (theo xã của user hiện tại / communeId truyền vào). */
export async function leaderboard(req: AuthedRequest, res: Response) {
  const scope = req.query.scope === 'commune' ? 'commune' : 'global';
  let communeId: number | undefined;
  if (scope === 'commune') {
    communeId = req.query.communeId
      ? Number(req.query.communeId)
      : req.user
        ? (await prisma.user.findUnique({ where: { id: req.user.id } }))?.communeId ?? undefined
        : undefined;
  }

  const users = await prisma.user.findMany({
    where: scope === 'commune' && communeId ? { communeId } : undefined,
    orderBy: [{ totalXp: 'desc' }, { currentStreak: 'desc' }],
    take: 50,
    include: { commune: true, level: true },
  });

  res.json({
    success: true,
    data: {
      scope,
      communeId: communeId ?? null,
      entries: users.map((u, i) => ({
        rank: i + 1,
        id: u.id,
        fullName: u.fullName,
        avatarUrl: u.avatarUrl,
        commune: u.commune?.name ?? null,
        level: u.level?.name ?? null,
        totalXp: u.totalXp,
        currentStreak: u.currentStreak,
        isMe: req.user?.id === u.id,
      })),
    },
  });
}
