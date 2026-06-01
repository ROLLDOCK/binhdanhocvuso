import { generateObject } from 'ai';
import { z } from 'zod';
import { aiAvailable, chatModel, AINotConfiguredError } from '../lib/ai.js';
import prisma from '../lib/prisma.js';
import { QUESTION_GEN_SYSTEM, QUESTION_TYPE_GUIDE } from './prompts.js';
import type { QuestionType } from '@shared/schema';

const genSchema = z.object({
  questions: z.array(
    z.object({
      prompt: z.string(),
      options: z.array(z.any()).optional(),
      answer: z.any(),
      explanation: z.string().optional(),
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
