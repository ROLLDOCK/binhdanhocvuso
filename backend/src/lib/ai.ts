import { createGoogleGenerativeAI } from '@ai-sdk/google';

/**
 * Khởi tạo Google Gemini provider cho Vercel AI SDK.
 * Đọc GOOGLE_GENERATIVE_AI_API_KEY từ env. Nếu thiếu key, aiAvailable() = false
 * và các endpoint /api/ai/* trả lỗi thân thiện thay vì crash.
 */
const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || '';

export const aiAvailable = (): boolean => apiKey.trim().length > 0;

export const google = createGoogleGenerativeAI({ apiKey });

export const chatModel = () => google(process.env.AI_MODEL || 'gemini-2.0-flash');
export const embedModel = () => google.textEmbeddingModel(process.env.AI_EMBED_MODEL || 'text-embedding-004');

export class AINotConfiguredError extends Error {
  status = 503;
  constructor() {
    super('Chưa cấu hình GOOGLE_GENERATIVE_AI_API_KEY — tính năng AI tạm thời chưa sẵn sàng.');
    this.name = 'AINotConfiguredError';
  }
}
