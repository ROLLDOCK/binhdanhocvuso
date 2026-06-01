import { streamText, type CoreMessage } from 'ai';
import { aiAvailable, chatModel, AINotConfiguredError } from '../lib/ai.js';
import prisma from '../lib/prisma.js';
import { ONG_SO_SYSTEM } from './prompts.js';
import { retrieve, formatContext } from './rag.js';

export interface TutorParams {
  message: string;
  skillId?: number;
  history?: { role: 'user' | 'assistant'; content: string }[];
  userId?: number;
}

/** Trả về stream text của Ong Số (RAG + ngữ cảnh kỹ năng đang học). */
export async function tutorStream(params: TutorParams) {
  if (!aiAvailable()) throw new AINotConfiguredError();

  const hits = await retrieve(params.message, 3);
  let context = formatContext(hits);

  if (params.skillId) {
    const skill = await prisma.skill.findUnique({
      where: { id: params.skillId },
      include: { lessons: true },
    });
    if (skill) {
      const lessonText = skill.lessons.map((l) => `- ${l.title}: ${l.content}`).join('\n');
      context += `\n\nNGỮ CẢNH KỸ NĂNG "${skill.name}":\n${lessonText}`;
    }
  }

  const messages: CoreMessage[] = [];
  for (const h of params.history ?? []) messages.push({ role: h.role, content: h.content });
  messages.push({
    role: 'user',
    content: context ? `${context}\n\nCÂU HỎI: ${params.message}` : params.message,
  });

  return streamText({
    model: chatModel(),
    system: ONG_SO_SYSTEM,
    messages,
    temperature: 0.4,
    onError: ({ error }) => console.error('[tutor] stream error:', (error as Error)?.message ?? error),
  });
}
