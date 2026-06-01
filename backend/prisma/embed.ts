import 'dotenv/config';
import { reindexDictionary } from '../src/services/rag.js';
import prisma from '../src/lib/prisma.js';

async function main() {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.log('⚠️  Chưa có GOOGLE_GENERATIVE_AI_API_KEY — bỏ qua tạo embedding. Tính năng RAG sẽ tắt cho tới khi có key.');
    return;
  }
  console.log('🧠 Đang tạo embedding cho Bộ Từ Điển Số...');
  const n = await reindexDictionary();
  console.log(`✅ Đã tạo embedding cho ${n} mục từ điển.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
