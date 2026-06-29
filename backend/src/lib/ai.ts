import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createAnthropic } from '@ai-sdk/anthropic';

/**
 * Provider AI cho Vercel AI SDK. Hỗ trợ 2 nhà cung cấp:
 *  - Anthropic (Claude): ANTHROPIC_API_KEY  -> chat/tutor/anti-scam/vision/sinh câu hỏi.
 *  - Google (Gemini):    GOOGLE_GENERATIVE_AI_API_KEY -> chat + EMBEDDINGS (RAG từ điển).
 *
 * Ưu tiên Claude cho phần CHAT nếu có ANTHROPIC_API_KEY.
 * Lưu ý: Anthropic KHÔNG có API embeddings -> RAG cần Google key; thiếu thì RAG tự bỏ qua
 * (retrieve() trả [] êm), Ong Số vẫn trả lời nhưng không có ngữ cảnh từ điển.
 * Thiếu cả hai key -> aiAvailable() = false, các endpoint AI trả lỗi thân thiện (503).
 */
const anthropicKey = process.env.ANTHROPIC_API_KEY || '';
const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || '';

const useAnthropic = anthropicKey.trim().length > 0;

export const aiAvailable = (): boolean => useAnthropic || googleKey.trim().length > 0;
/** Embeddings (RAG) chỉ Google hỗ trợ. */
export const embedAvailable = (): boolean => googleKey.trim().length > 0;

const google = createGoogleGenerativeAI({ apiKey: googleKey });
const anthropic = createAnthropic({ apiKey: anthropicKey });

/** Model chat: Claude nếu có ANTHROPIC_API_KEY, ngược lại Gemini. */
export const chatModel = () => {
  if (useAnthropic) {
    // AI_MODEL chỉ áp dụng cho Claude khi đặt đúng dạng "claude-..."; mặc định Opus 4.8.
    const m = process.env.AI_MODEL;
    const model = m && m.startsWith('claude') ? m : 'claude-opus-4-8';
    return anthropic(model);
  }
  return google(process.env.AI_MODEL || 'gemini-2.0-flash');
};

/** Model embedding: chỉ Google (Anthropic không có embeddings). */
export const embedModel = () =>
  google.textEmbeddingModel(process.env.AI_EMBED_MODEL || 'text-embedding-004');

export class AINotConfiguredError extends Error {
  status = 503;
  constructor() {
    super('Chưa cấu hình khóa AI (ANTHROPIC_API_KEY hoặc GOOGLE_GENERATIVE_AI_API_KEY) — tính năng AI tạm thời chưa sẵn sàng.');
    this.name = 'AINotConfiguredError';
  }
}
