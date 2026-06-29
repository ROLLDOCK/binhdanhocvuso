import prisma from '../lib/prisma.js';
import { emitToUser, emitLeaderboardChanged } from '../lib/socket.js';

export interface XpResult {
  awarded: number;
  totalXp: number;
  levelUp: boolean;
  newBadges: { code: string; name: string; icon: string | null }[];
  level: { id: number; code: string; name: string } | null;
}

/** Cộng XP, tính lại cấp độ, xét huy hiệu, bắn realtime. Trả về tóm tắt cho FE (confetti...). */
export async function awardXp(
  userId: number,
  amount: number,
  source: string,
  refId?: number,
): Promise<XpResult> {
  const before = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { level: true },
  });

  let totalXp = before.totalXp;
  if (amount > 0) {
    // Ghi sự kiện + tăng totalXp trong 1 transaction, đọc lại giá trị THỰC sau khi tăng
    // (tránh tính lệch level khi nhiều hành động cộng XP đồng thời).
    const [, updated] = await prisma.$transaction([
      prisma.xpEvent.create({ data: { userId, amount, source, refId: refId ?? null } }),
      prisma.user.update({
        where: { id: userId },
        data: { totalXp: { increment: amount } },
        select: { totalXp: true },
      }),
    ]);
    totalXp = updated.totalXp;
  }

  const newLevel = await recomputeLevel(userId, totalXp);
  const levelUp = (before.levelId ?? null) !== (newLevel?.id ?? null);

  const newBadges = await evaluateBadges(userId);

  if (amount > 0 || levelUp || newBadges.length) {
    emitToUser(userId, 'xp:update', { totalXp, levelUp, level: newLevel, newBadges });
    emitLeaderboardChanged('global');
    if (before.communeId) emitLeaderboardChanged(`commune_${before.communeId}`);
  }

  return { awarded: Math.max(0, amount), totalXp, levelUp, newBadges, level: newLevel };
}

export async function recomputeLevel(userId: number, totalXp?: number) {
  const xp =
    totalXp ?? (await prisma.user.findUniqueOrThrow({ where: { id: userId } })).totalXp;
  const level = await prisma.level.findFirst({
    where: { minXp: { lte: xp } },
    orderBy: { minXp: 'desc' },
  });
  if (level) await prisma.user.update({ where: { id: userId }, data: { levelId: level.id } });
  return level ? { id: level.id, code: level.code, name: level.name } : null;
}

/** Cập nhật streak khi user hoạt động (gọi 1 lần / hành động chính). */
export async function touchStreak(userId: number): Promise<number> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const now = new Date();
  const last = user.lastActiveAt;
  let streak = user.currentStreak || 0;
  if (!last) {
    streak = 1;
  } else {
    const dayMs = 24 * 60 * 60 * 1000;
    const d0 = Math.floor(new Date(last).setHours(0, 0, 0, 0) / dayMs);
    const d1 = Math.floor(new Date(now).setHours(0, 0, 0, 0) / dayMs);
    const diff = d1 - d0;
    if (diff === 1) streak += 1;
    else if (diff > 1) streak = 1;
    // diff === 0 -> giữ nguyên
  }
  await prisma.user.update({
    where: { id: userId },
    data: { currentStreak: streak, lastActiveAt: now },
  });
  return streak;
}

/** Xét toàn bộ huy hiệu chưa có, trao những cái đủ điều kiện. */
export async function evaluateBadges(userId: number) {
  const [badges, owned, completedSkills, user, practiceCount] = await Promise.all([
    prisma.badge.findMany(),
    prisma.userBadge.findMany({ where: { userId }, select: { badgeId: true } }),
    prisma.userSkill.findMany({
      where: { userId, practiceCompleted: true, recognizeCompleted: true, understandCompleted: true },
      include: { skill: { include: { world: true } } },
    }),
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    // Đếm MỌI lần thực hành đã hoàn thành (chụp ảnh trực tiếp HOẶC cho nợ rồi làm),
    // không chỉ dựa vào pendingTask (vốn chỉ có khi "cho nợ" trước).
    prisma.userSkill.count({ where: { userId, practiceCompleted: true } }),
  ]);

  const ownedIds = new Set(owned.map((o) => o.badgeId));
  const completedSkillCodes = new Set(completedSkills.map((s) => s.skill.code));
  const completedWorldCounts = new Map<string, number>();
  for (const cs of completedSkills) {
    const w = cs.skill.world.code;
    completedWorldCounts.set(w, (completedWorldCounts.get(w) ?? 0) + 1);
  }
  const worldTotals = new Map<string, number>();
  for (const w of new Set(completedSkills.map((s) => s.skill.world.code))) {
    worldTotals.set(w, await prisma.skill.count({ where: { world: { code: w } } }));
  }

  const newlyEarned: { code: string; name: string; icon: string | null }[] = [];

  for (const badge of badges) {
    if (ownedIds.has(badge.id)) continue;
    const c = (badge.criteria ?? {}) as Record<string, unknown>;
    let ok = false;
    switch (c.type) {
      case 'skill_complete':
        ok = completedSkillCodes.has(String(c.skillCode));
        break;
      case 'skills_count':
        ok = completedSkillCodes.size >= Number(c.count ?? 1);
        break;
      case 'xp':
        ok = user.totalXp >= Number(c.amount ?? 0);
        break;
      case 'streak':
        ok = user.currentStreak >= Number(c.days ?? 1);
        break;
      case 'practice_count':
        ok = practiceCount >= Number(c.count ?? 1);
        break;
      case 'world_complete': {
        const code = String(c.worldCode);
        const total = worldTotals.get(code) ?? Infinity;
        ok = total > 0 && (completedWorldCounts.get(code) ?? 0) >= total;
        break;
      }
      default:
        ok = false;
    }
    if (ok) {
      // upsert thay create: tránh lỗi unique P2002 nếu evaluateBadges chạy đồng thời
      // (vd trả lời nhanh 2 câu liên tiếp). Chỉ thông báo nếu thực sự vừa tạo mới.
      const created = await prisma.userBadge
        .create({ data: { userId, badgeId: badge.id } })
        .then(() => true)
        .catch(() => false);
      if (created) {
        newlyEarned.push({ code: badge.code, name: badge.name, icon: badge.icon });
        emitToUser(userId, 'badge:earned', { code: badge.code, name: badge.name, icon: badge.icon });
      }
    }
  }

  return newlyEarned;
}

/** Tính % tiến độ 1 kỹ năng từ 3 bước. */
export function progressPercent(s: {
  recognizeCompleted: boolean;
  understandCompleted: boolean;
  practiceCompleted: boolean;
}): number {
  const done = [s.recognizeCompleted, s.understandCompleted, s.practiceCompleted].filter(Boolean).length;
  return Math.round((done / 3) * 100);
}
