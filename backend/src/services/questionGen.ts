import { generateObject } from 'ai';
import { z } from 'zod';
import { aiAvailable, chatModel, AINotConfiguredError } from '../lib/ai.js';
import prisma from '../lib/prisma.js';
import { QUESTION_GEN_SYSTEM, QUESTION_TYPE_GUIDE } from './prompts.js';
import type { QuestionType } from '@shared/schema';

// Dùng kiểu cụ thể (không dùng z.any) để Google structured output chấp nhận schema.
const genSchema = z.object({
  questions: z.array(
    z.object({
      prompt: z.string().describe('Nội dung câu hỏi'),
      options: z.array(z.string()).describe('Các lựa chọn, vd ["Đúng","Sai"]'),
      answer: z.number().int().describe('Chỉ số đáp án đúng (bắt đầu từ 0)'),
      explanation: z.string().describe('Giải thích ngắn gọn'),
    }),
  ),
});

export async function generateQuestions(skillId: number, type: QuestionType, count: number) {
  if (!aiAvailable()) throw new AINotConfiguredError();

  const skill = await prisma.skill.findUniqueOrThrow({
    where: { id: skillId },
    include: { lessons: true },
  });
  const lessons = skill.lessons.map((l) => `${l.title}: ${l.content}`).join('\n');

  const { object } = await generateObject({
    model: chatModel(),
    schema: genSchema,
    system: QUESTION_GEN_SYSTEM,
    prompt: `Kỹ năng: "${skill.name}".\nNội dung bài học:\n${lessons}\n\nSoạn ${count} câu hỏi loại "${type}". ${QUESTION_TYPE_GUIDE[type]}\nViết bằng tiếng Việt đời thực, dễ hiểu.`,
  });

  return object.questions;
}
