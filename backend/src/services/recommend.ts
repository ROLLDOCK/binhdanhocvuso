import prisma from '../lib/prisma.js';

/**
 * Gợi ý kỹ năng kế tiếp: ưu tiên kỹ năng chưa hoàn thành, độ khó tăng dần,
 * cùng thế giới đang học, rồi tới các kỹ năng dễ chưa bắt đầu.
 */
export async function recommendSkills(userId: number, limit = 3) {
  const userSkills = await prisma.userSkill.findMany({
    where: { userId },
    include: { skill: true },
  });
  const startedIncomplete = userSkills
    .filter((us) => us.progressPercent > 0 && us.progressPercent < 100)
    .sort((a, b) => b.progressPercent - a.progressPercent)
    .map((us) => us.skill);

  const doneIds = new Set(userSkills.filter((us) => us.progressPercent >= 100).map((us) => us.skillId));
  const touchedIds = new Set(userSkills.map((us) => us.skillId));

  const fresh = await prisma.skill.findMany({
    where: { id: { notIn: Array.from(touchedIds) } },
    orderBy: [{ difficulty: 'asc' }, { sortOrder: 'asc' }],
    take: limit,
    include: { world: true },
  });

  const combined = [...startedIncomplete, ...fresh].filter((s) => !doneIds.has(s.id));
  const seen = new Set<number>();
  const result = combined.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
  return result.slice(0, limit);
}
