import { embed, embedMany } from 'ai';
import prisma from '../lib/prisma.js';
import { embedAvailable, embedModel, AINotConfiguredError } from '../lib/ai.js';
import { topK } from '../utils/cosine.js';

/** Tạo embedding cho toàn bộ từ điển (chạy ở script embed). */
export async function reindexDictionary(): Promise<number> {
  if (!embedAvailable()) throw new AINotConfiguredError();
  const entries = await prisma.dictionaryEntry.findMany();
  if (!entries.length) return 0;

  const texts = entries.map((e) => `${e.term}. ${e.description} ${e.example ?? ''}`.trim());
  const { embeddings } = await embedMany({ model: embedModel(), values: texts });

  for (let i = 0; i < entries.length; i++) {
    await prisma.dictionaryEmbedding.upsert({
      where: { entryId: entries[i].id },
      create: { entryId: entries[i].id, vector: embeddings[i] },
      update: { vector: embeddings[i] },
    });
  }
  return entries.length;
}

export interface RagHit {
  term: string;
  description: string;
  category: string;
  score: number;
}

/** Truy hồi top-k mục từ điển liên quan tới câu hỏi. */
export async function retrieve(query: string, k = 3): Promise<RagHit[]> {
  if (!embedAvailable()) return [];
  try {
    const rows = await prisma.dictionaryEmbedding.findMany({ include: { entry: true } });
    if (!rows.length) return [];

    const { embedding } = await embed({ model: embedModel(), value: query });
    const items = rows.map((r) => ({
      vector: r.vector as number[],
      term: r.entry.term,
      description: r.entry.description,
      category: r.entry.category,
    }));
    return topK(embedding, items, k)
      .filter((h) => h.score > 0.3)
      .map((h) => ({ term: h.term, description: h.description, category: h.category, score: h.score }));
  } catch (err) {
    // AI/embedding lỗi mạng hay hết hạn mức -> bỏ qua ngữ cảnh, không làm hỏng câu trả lời.
    console.error('[rag] retrieve failed:', err);
    return [];
  }
}

export function formatContext(hits: RagHit[]): string {
  if (!hits.length) return '';
  return (
    'NGỮ CẢNH TỪ ĐIỂN (dùng để trả lời chính xác):\n' +
    hits.map((h, i) => `(${i + 1}) ${h.term}: ${h.description}`).join('\n')
  );
}
