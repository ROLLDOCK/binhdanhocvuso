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
    data: { correct, correctAnswer: question.answer, xp, explanation: question.explanation },
  });
}

function checkAnswer(type: string, answer: unknown, value: unknown): boolean {
  switch (type) {
    case 'dung_sai':
    case 'doan_hinh':
    case 'nghe_chon': // Ong Số đọc to rồi chọn 1 đáp án — chấm như trắc nghiệm
      return Number(answer) === Number(value);
    case 'keo_tha':
    case 'ghep_cap':
      return JSON.stringify(answer) === JSON.stringify(value);
    case 'chon_nhieu': {
      // Chọn nhiều đáp án đúng: so sánh không phụ thuộc thứ tự.
      // Phòng thủ: cả hai phải là mảng (tránh 2 mảng rỗng bị chấm "đúng").
      if (!Array.isArray(answer) || !Array.isArray(value) || value.length === 0) return false;
      const a = [...answer].map(Number).sort((x, y) => x - y);
      const v = [...value].map(Number).sort((x, y) => x - y);
      return a.length === v.length && a.every((x, i) => x === v[i]);
    }
    case 'kham_pha':
      return true; // khám phá ngoài đời — coi như hoàn thành khi xác nhận
    default:
      return JSON.stringify(answer) === JSON.stringify(value);
  }
}
