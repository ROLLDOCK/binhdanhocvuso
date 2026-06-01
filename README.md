# 🐝 Bình Dân Học Vụ Số ứng dụng AI

Nền tảng học **kỹ năng số bằng AI** dành cho mọi người dân Việt Nam (đặc biệt người cao tuổi) — học mà chơi, chơi mà thành thạo số. Dự án thuộc bối cảnh cuộc thi **AI For Life — Đắk Lắk 2026**.

> Triết lý: **AI + Game hóa + Cuộc sống thực**. Mascot: **Ong Số** 🐝.

## ✨ Tính năng chính (MVP)

- **Đăng nhập đơn giản** bằng tên + số điện thoại + xã/phường (chừa sẵn đường tích hợp Zalo).
- **6 thế giới học tập** · **48+ kỹ năng** · mỗi kỹ năng học theo **3 bước**: Nhận diện → Hiểu → Thực hành.
- **Game hóa**: trả lời câu hỏi (đúng/sai, đoán hình…), **XP**, **6 cấp độ** (Mầm số → Đại sứ số), **20 huy hiệu**, **streak**.
- **Cơ chế "cho nợ"**: hoàn thành lý thuyết trước, thực hành ngoài đời sau.
- **Ong Số AI** (Google Gemini): trợ lý hỏi đáp **streaming**, có **RAG** trên Bộ Từ Điển Số Quốc Dân, **đọc to (TTS)** và **hỏi bằng giọng nói (STT)**.
- **AI Vision**: chụp ảnh thực hành (QR, ATM…) để AI xác nhận.
- **AI Chống lừa đảo**: dán/chụp tin nhắn nghi ngờ → cảnh báo + khuyến nghị.
- **Realtime** (Socket.IO): thông báo nhận huy hiệu/lên cấp, **bảng xếp hạng theo xã** cập nhật trực tiếp.
- **Trang quản trị**: tổng quan, quản lý kỹ năng/câu hỏi, **sinh câu hỏi bằng AI**.
- Giao diện **mobile-first, chữ lớn, nút lớn, dark mode**, accessibility (shadcn/Radix).

## 🧱 Công nghệ

| Lớp | Công nghệ |
|---|---|
| Frontend | React 18 + Vite + TypeScript, Tailwind 4, shadcn-style + Radix, Motion, Recharts, socket.io-client |
| Backend | Node + Express + TypeScript (tsx), Prisma ORM, Socket.IO, node-cron, multer |
| Database | MySQL (XAMPP) |
| AI | Google Gemini qua Vercel AI SDK (`ai` + `@ai-sdk/google`) — streaming, RAG (embeddings + cosine), multimodal |
| Validate | Zod (schema dùng chung FE↔BE ở `shared/`) |
| Test | Playwright E2E |

## 🚀 Chạy dự án (Windows + XAMPP)

**Yêu cầu:** Node 18+, MySQL đang chạy (XAMPP).

```bash
# 1) Backend
cd backend
cp .env.example .env          # sửa DATABASE_URL nếu cần; điền GOOGLE_GENERATIVE_AI_API_KEY để bật AI
npm install
npx prisma migrate dev        # tạo DB + bảng + chạy seed (48 kỹ năng, 20 huy hiệu...)
npm run embed                 # (tùy chọn) tạo embedding cho RAG — cần có API key
npm run dev                   # API tại http://localhost:5000

# 2) Frontend (terminal khác)
cd frontend
npm install
npm run dev                   # Web tại http://localhost:5173
```

Hoặc chạy cả hai cùng lúc từ thư mục gốc:

```bash
npm install                   # cài zod (shared) + playwright + concurrently
npm run dev:both
```

- **App người dùng:** http://localhost:5173
- **Trang quản trị:** http://localhost:5173/admin (mặc định `Admin` / `Admin@123`)

> AI cần `GOOGLE_GENERATIVE_AI_API_KEY` trong `backend/.env`. Thiếu key thì các tính năng AI (Ong Số, Vision, Chống lừa đảo, Sinh câu hỏi) trả thông báo thân thiện, phần còn lại vẫn chạy bình thường.

## 🧪 Kiểm thử E2E

```bash
npm install
npx playwright install chromium
npm run test:e2e              # chạy luồng demo Bác Lan, đăng nhập, game, chống lừa đảo
```

## 📁 Cấu trúc

```
binhdanhocvuso/
├── shared/schema.ts      # Zod schema + DTO dùng chung FE↔BE (@shared)
├── backend/              # Express + Prisma + MySQL + Socket.IO (TypeScript)
│   ├── prisma/           # schema.prisma, seed.ts, embed.ts
│   └── src/              # server.ts, routes, controllers, services (AI), jobs, middleware, lib, utils
├── frontend/             # React + Vite (TypeScript)
│   └── src/              # pages, components (ui, OngSo, ...), context, hooks, lib
├── e2e/                  # Playwright tests
└── playwright.config.ts
```

## 🗺️ Lộ trình tiếp theo

- Đăng nhập **Zalo Mini App** (đã scaffold `backend/src/services/zalo.service.ts`).
- PWA + offline, thông báo đẩy.
- Mở rộng tới **500 kỹ năng** và sinh nội dung/ảnh minh hoạ bằng AI.
- Tutor agentic (tool-calling), AI sinh ảnh (Imagen).

---
*AI không thay thế con người — AI giúp mọi người dân học kỹ năng số dễ dàng hơn.*
