import type { Response } from 'express';
import prisma from '../lib/prisma.js';
import type { AuthedRequest } from '../middleware/auth.js';
import { tutorStream } from '../services/tutor.js';
import { analyzeScam } from '../services/antiScam.js';
import { generateQuestions } from '../services/questionGen.js';
import { recommendSkills } from '../services/recommend.js';

async function logAi(userId: number | undefined, agentName: string, prompt: string, response: string) {
  try {
    await prisma.aiLog.create({
      data: { userId: userId ?? null, agentName, prompt: prompt.slice(0, 4000), response: response.slice(0, 60000) },
    });
  } catch {
    /* không chặn luồng chính nếu ghi log lỗi */
  }
}

/** Ong Số trả lời dạng streaming (text/plain, từng chunk). */
export async function tutor(req: AuthedRequest & { valid?: any }, res: Response) {
  const { message, skillId, history } = req.valid;
  const result = await tutorStream({ message, skillId, history, userId: req.user?.id });

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Accel-Buffering', 'no');

  let full = '';
  try {
    for await (const chunk of result.textStream) {
      full += chunk;
      res.write(chunk);
    }
  } catch (err) {
    console.error('[tutor] iterate error:', (err as Error)?.message ?? err);
  }
  // Nếu stream rỗng (vd hết quota AI), trả thông báo thân thiện thay vì để trống.
  if (!full) {
    res.write('Xin lỗi, Ong Số tạm thời chưa trả lời được (có thể khóa API đã hết lượt AI miễn phí). Bạn thử lại sau giúp Ong Số nhé.');
  }
  res.end();
  await logAi(req.user?.id, 'tutor', message, full);
}

export async function vision(_req: AuthedRequest, res: Response) {
  // Vision đi qua /skills/:id/practice; endpoint này để mở rộng nếu cần.
  res.status(400).json({ success: false, message: 'Dùng /api/skills/:id/practice để gửi ảnh thực hành.' });
}

export async function antiScam(req: AuthedRequest & { valid?: any }, res: Response) {
  const text: string | undefined = req.body?.text;
  const file = (req as any).file as { buffer: Buffer; mimetype: string } | undefined;
  if (!text && !file) {
    res.status(400).json({ success: false, message: 'Hãy dán nội dung hoặc tải ảnh tin nhắn nghi ngờ' });
    return;
  }
  const result = await analyzeScam({
    text,
    imageBuffer: file?.buffer,
    mimeType: file?.mimetype,
  });
  await logAi(req.user?.id, 'anti_scam', text ?? '[image]', JSON.stringify(result));
  res.json({ success: true, data: result });
}

export async function generateQuestion(req: AuthedRequest & { valid?: any }, res: Response) {
  const { skillId, type, count } = req.valid;
  const questions = await generateQuestions(skillId, type, count);
  res.json({ success: true, data: { type, questions } });
}

export async function recommend(req: AuthedRequest, res: Response) {
  const skills = await recommendSkills(req.user!.id, 3);
  res.json({ success: true, data: skills });
}
