import type { Response } from 'express';
import prisma from '../lib/prisma.js';
import type { AuthedRequest } from '../middleware/auth.js';
import { awardXp, progressPercent, touchStreak } from '../services/gamification.js';
import { verifyPractice } from '../services/vision.js';

export async function listWorlds(_req: AuthedRequest, res: Response) {
  const worlds = await prisma.world.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { skills: true } } },
  });
  res.json({
    success: true,
    data: worlds.map((w) => ({
      id: w.id,
      code: w.code,
      name: w.name,
      icon: w.icon,
      sortOrder: w.sortOrder,
      skillCount: w._count.skills,
    })),
  });
}

export async function listSkills(req: AuthedRequest, res: Response) {
  const worldCode = typeof req.query.world === 'string' ? req.query.world : undefined;
  const skills = await prisma.skill.findMany({
    where: worldCode ? { world: { code: worldCode } } : undefined,
    orderBy: [{ worldId: 'asc' }, { sortOrder: 'asc' }],
    include: { world: true },
  });

  const progressMap = new Map<number, any>();
  if (req.user) {
    const us = await prisma.userSkill.findMany({ where: { userId: req.user.id } });
    us.forEach((u) => progressMap.set(u.skillId, u));
  }

  res.json({
    success: true,
    data: skills.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      worldId: s.worldId,
      worldName: s.world.name,
      category: s.category,
      description: s.description,
      difficulty: s.difficulty,
      xpReward: s.xpReward,
      icon: s.icon,
      progress: toProgress(progressMap.get(s.id)),
    })),
  });
}

export async function getSkill(req: AuthedRequest, res: Response) {
  const id = Number(req.params.id);
  const skill = await prisma.skill.findUnique({
    where: { id },
    include: {
      world: true,
      lessons: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] },
      questions: { orderBy: { id: 'asc' } },
    },
  });
  if (!skill) {
    res.status(404).json({ success: false, message: 'Không tìm thấy kỹ năng' });
    return;
  }

  let progress = null;
  // Tập câu đã trả lời ĐÚNG trước đó (để FE đánh dấu "đã làm" khi ôn tập).
  const answeredSet = new Set<number>();
  if (req.user) {
    progress = toProgress(
      await prisma.userSkill.findUnique({
        where: { userId_skillId: { userId: req.user.id, skillId: id } },
      }),
    );
    const events = await prisma.xpEvent.findMany({
      where: { userId: req.user.id, source: 'question', refId: { in: skill.questions.map((q) => q.id) } },
      select: { refId: true },
    });
    events.forEach((e) => e.refId != null && answeredSet.add(e.refId));
  }

  res.json({
    success: true,
    data: {
      id: skill.id,
      code: skill.code,
      name: skill.name,
      world: { id: skill.world.id, code: skill.world.code, name: skill.world.name },
      category: skill.category,
      description: skill.description,
      difficulty: skill.difficulty,
      xpReward: skill.xpReward,
      icon: skill.icon,
      tips: skill.tips, // "Mẹo nhanh" (mảng chuỗi) hoặc null
      lessons: skill.lessons,
      // Không lộ đáp án ra client — chấm điểm ở server
      questions: skill.questions.map((q) => ({
        id: q.id,
        type: q.type,
        prompt: q.prompt,
        options: q.options,
        mediaUrl: q.mediaUrl,
        xp: q.xp,
        answered: answeredSet.has(q.id), // đã trả lời đúng trước đó chưa
        // Chỉ lộ giải thích cho câu đã trả lời đúng (chế độ ôn tập)
        explanation: answeredSet.has(q.id) ? q.explanation : null,
      })),
      progress,
    },
  });
}

/** Kỹ năng này có đang là "Thử thách hôm nay" không (để thưởng XP x1.5). */
async function isDailyChallenge(skillId: number): Promise<boolean> {
  const s = await prisma.setting.findUnique({ where: { key: 'daily_challenge' } });
  return (s?.value as { skillId?: number } | null)?.skillId === skillId;
}

function toProgress(us: any) {
  if (!us) return { recognizeCompleted: false, understandCompleted: false, practiceCompleted: false, progressPercent: 0 };
  return {
    recognizeCompleted: us.recognizeCompleted,
    understandCompleted: us.understandCompleted,
    practiceCompleted: us.practiceCompleted,
    progressPercent: us.progressPercent,
  };
}

/** Đánh dấu hoàn thành 1 bước (recognize | understand). Practice xử lý riêng. */
export async function completeStep(req: AuthedRequest & { valid?: any }, res: Response) {
  const skillId = Number(req.params.id);
  const { step } = req.valid;
  const result = await applyStep(req.user!.id, skillId, step);
  res.json({ success: true, data: result });
}

/** "Cho nợ": hoàn thành nhận diện+hiểu, hẹn thực hành sau. */
export async function oweSkill(req: AuthedRequest, res: Response) {
  const skillId = Number(req.params.id);
  const userId = req.user!.id;
  await applyStep(userId, skillId, 'recognize', false);
  await applyStep(userId, skillId, 'understand', false);
  const existing = await prisma.pendingTask.findFirst({
    where: { userId, skillId, type: 'practice', status: 'pending' },
  });
  if (!existing) await prisma.pendingTask.create({ data: { userId, skillId, type: 'practice' } });
  res.json({ success: true, data: { owed: true } });
}

/** Upload ảnh thực hành -> AI Vision xác minh -> hoàn thành bước practice nếu đạt. */
export async function practiceSkill(req: AuthedRequest, res: Response) {
  const skillId = Number(req.params.id);
  const userId = req.user!.id;
  const file = (req as any).file as { buffer: Buffer; mimetype: string } | undefined;
  if (!file) {
    res.status(400).json({ success: false, message: 'Vui lòng chụp/tải lên ảnh thực hành' });
    return;
  }

  const skill = await prisma.skill.findUniqueOrThrow({ where: { id: skillId } });
  let vision;
  try {
    vision = await verifyPractice(file.buffer, file.mimetype, skill.name);
  } catch (err) {
    console.error('[practice] verifyPractice failed:', err);
    res.status(400).json({
      success: false,
      message: 'Chưa xác minh được ảnh, bạn chụp lại rõ hơn rồi thử lại nhé.',
    });
    return;
  }

  if (!vision.pass) {
    res.json({ success: true, data: { passed: false, vision } });
    return;
  }

  const stepResult = await applyStep(userId, skillId, 'practice');
  // Đóng pending task nếu có
  await prisma.pendingTask.updateMany({
    where: { userId, skillId, type: 'practice', status: 'pending' },
    data: { status: 'done', doneAt: new Date() },
  });

  res.json({ success: true, data: { passed: true, vision, ...stepResult } });
}

/**
 * Cập nhật 1 bước của user_skill, tính lại % và thưởng XP khi hoàn thành cả kỹ năng.
 * Trả về { progress, xp } để FE bắn confetti / cập nhật.
 */
async function applyStep(
  userId: number,
  skillId: number,
  step: 'recognize' | 'understand' | 'practice',
  awardOnComplete = true,
) {
  const field =
    step === 'recognize'
      ? 'recognizeCompleted'
      : step === 'understand'
        ? 'understandCompleted'
        : 'practiceCompleted';

  // Học bài / thực hành cũng tính là hoạt động trong ngày (giữ streak), không chỉ trả lời câu hỏi.
  await touchStreak(userId);

  const current = await prisma.userSkill.upsert({
    where: { userId_skillId: { userId, skillId } },
    create: { userId, skillId, [field]: true } as any,
    update: { [field]: true } as any,
  });

  const wasComplete = current.progressPercent >= 100;
  const pct = progressPercent({
    recognizeCompleted: step === 'recognize' ? true : current.recognizeCompleted,
    understandCompleted: step === 'understand' ? true : current.understandCompleted,
    practiceCompleted: step === 'practice' ? true : current.practiceCompleted,
  });

  const updated = await prisma.userSkill.update({
    where: { userId_skillId: { userId, skillId } },
    data: { progressPercent: pct },
  });

  let xp = null;
  if (awardOnComplete && pct >= 100 && !wasComplete) {
    // Chống cộng XP lặp khi hoàn thành đồng thời: dùng XpEvent source 'skill' refId=skillId
    // (giống cơ chế ở question.controller). Chỉ thưởng XP lần hoàn thành đầu tiên.
    const already = await prisma.xpEvent.findFirst({
      where: { userId, source: 'skill', refId: skillId },
    });
    if (!already) {
      const skill = await prisma.skill.findUniqueOrThrow({ where: { id: skillId } });
      // Thưởng x1.5 nếu đây là "Thử thách hôm nay" (tạo động lực làm đúng skill trong ngày).
      const isDaily = await isDailyChallenge(skillId);
      const reward = isDaily ? Math.round(skill.xpReward * 1.5) : skill.xpReward;
      xp = await awardXp(userId, reward, 'skill', skillId);
    }
  }

  return { progress: toProgress(updated), xp };
}
