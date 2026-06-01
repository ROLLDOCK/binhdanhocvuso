/** Cosine similarity cho RAG (từ điển nhỏ -> brute-force đủ nhanh). */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export function topK<T extends { vector: number[] }>(
  query: number[],
  items: T[],
  k = 3,
): (T & { score: number })[] {
  return items
    .map((it) => ({ ...it, score: cosineSimilarity(query, it.vector) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, k);
}
