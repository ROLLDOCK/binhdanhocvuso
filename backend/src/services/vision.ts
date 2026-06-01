import { generateObject } from 'ai';
import { z } from 'zod';
import { aiAvailable, chatModel, AINotConfiguredError } from '../lib/ai.js';
import { VISION_SYSTEM } from './prompts.js';

const visionResult = z.object({
  pass: z.boolean(),
  detected: z.string().describe('Mô tả ngắn đối tượng nhận ra trong ảnh'),
  feedback: z.string().describe('Lời động viên/góp ý ngắn gọn, thân thiện bằng tiếng Việt'),
});

export type VisionResult = z.infer<typeof visionResult>;

/** Xác minh ảnh thực hành đúng đối tượng (vd: mã QR, máy ATM, app...). */
export async function verifyPractice(
  imageBuffer: Buffer,
  mimeType: string,
  expected: string,
): Promise<VisionResult> {
  if (!aiAvailable()) throw new AINotConfiguredError();

  const { object } = await generateObject({
    model: chatModel(),
    schema: visionResult,
    system: VISION_SYSTEM,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Người dùng đang thực hành kỹ năng liên quan tới: "${expected}". Ảnh có đúng đối tượng đó không? Trả pass=true nếu hợp lệ.`,
          },
          { type: 'image', image: imageBuffer, mimeType },
        ],
      },
    ],
  });

  return object;
}
