import type { Response } from 'express';
import prisma from '../lib/prisma.js';
import type { AuthedRequest } from '../middleware/auth.js';
import { awardXp, touchStreak } from '../services/gamification.js';

/** Chấm 1 câu trả lời, cộng XP nếu đúng (chỉ tính XP lần đúng đầu tiên). */
export async function answerQuestion(req: AuthedRequest & { valid?: any }, res: Response) {
  const questionId = Number(req.params.id);
  const userId = req.user!.id;
  const { value } = req.valid;

  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question) {
    res.status(404).json({ success: false, message: 'Không tìm thấy câu hỏi' });
    return;
  }

  const correct = checkAnswer(question.type, question.answer, value);

  await touchStreak(userId);

  let xp = null;
  if (correct) {
    // Chống cộng XP lặp: dùng XpEvent source 'question' refId=questionId
    const already = await prisma.xpEvent.findFirst({
      where: { userId, source: 'question', refId: questionId },
    });
    if (!already) xp = await awardXp(userId, question.xp, 'question', questionId);
  }

  res.json({
    success: true,
    data: { correct, correctAnswer: question.answer, xp },
  });
}

function checkAnswer(type: string, answer: unknown, value: unknown): boolean {
  switch (type) {
    case 'dung_sai':
    case 'doan_hinh':
      return Number(answer) === Number(value);
    case 'keo_tha':
    case 'ghep_cap':
      return JSON.stringify(answer) === JSON.stringify(value);
    case 'kham_pha':
      return true; // khám phá ngoài đời — coi như hoàn thành khi xác nhận
    default:
      return JSON.stringify(answer) === JSON.stringify(value);
  }
}
