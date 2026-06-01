import { generateObject } from 'ai';
import { z } from 'zod';
import { aiAvailable, chatModel, AINotConfiguredError } from '../lib/ai.js';
import { ANTI_SCAM_SYSTEM } from './prompts.js';

const scamResult = z.object({
  riskLevel: z.enum(['an_toan', 'nghi_ngo', 'nguy_hiem']).describe('Mức độ rủi ro'),
  score: z.number().min(0).max(100).describe('Điểm rủi ro 0-100'),
  reasons: z.array(z.string()).describe('Các dấu hiệu phát hiện, ngắn gọn'),
  advice: z.array(z.string()).describe('Việc nên làm ngay, dễ hiểu cho người cao tuổi'),
  summary: z.string().describe('Kết luận một câu, ấm áp, bảo vệ người dân'),
});

export type ScamResult = z.infer<typeof scamResult>;

export async function analyzeScam(input: {
  text?: string;
  imageBuffer?: Buffer;
  mimeType?: string;
}): Promise<ScamResult> {
  if (!aiAvailable()) throw new AINotConfiguredError();

  const content: any[] = [];
  if (input.text) content.push({ type: 'text', text: `Nội dung nghi ngờ:\n${input.text}` });
  if (input.imageBuffer && input.mimeType) {
    content.push({ type: 'text', text: 'Đây là ảnh chụp tin nhắn nghi ngờ:' });
    content.push({ type: 'image', image: input.imageBuffer, mimeType: input.mimeType });
  }
  if (!content.length) content.push({ type: 'text', text: '(không có nội dung)' });

  const { object } = await generateObject({
    model: chatModel(),
    schema: scamResult,
    system: ANTI_SCAM_SYSTEM,
    messages: [{ role: 'user', content }],
  });

  return object;
}
