# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc với repo này.

## Tổng quan

**Bình Dân Học Vụ Số** — nền tảng học kỹ năng số bằng AI cho người dân Việt Nam (cuộc thi AI For Life Đắk Lắk 2026). Monorepo 2 server + thư mục `shared`:

- **backend/** — Express + Prisma + MySQL + Socket.IO (TypeScript, chạy bằng `tsx`). Cổng **5000**.
- **frontend/** — React 18 + Vite + Tailwind 4 (TypeScript). Cổng **5173**, proxy `/api`,`/uploads`,`/socket.io` → 5000.
- **shared/schema.ts** — Zod schema + DTO dùng chung, import qua alias `@shared/*` (cấu hình trong cả 2 `tsconfig` + `vite.config.ts`). `zod` được cài ở **package.json gốc** để thư mục `shared` (ngoài 2 project) phân giải được.

## Lệnh hay dùng

```bash
# Gốc
npm run dev:both         # chạy cả backend + frontend (concurrently)
npm run test:e2e         # Playwright (cần 2 server chạy; tự khởi động nếu chưa)

# backend/
npm run dev              # tsx watch src/server.ts
npm run typecheck        # tsc --noEmit
npx prisma migrate dev   # tạo/áp migration + seed
npm run seed             # tsx prisma/seed.ts (idempotent)
npm run embed            # tạo embedding RAG (cần GOOGLE_GENERATIVE_AI_API_KEY)
npx prisma studio        # xem DB

# frontend/
npm run dev | build | typecheck
```

> **Windows gotcha**: dừng backend trước khi `npx prisma generate` (khóa file `.node`). Trong Bash dùng `/c/xampp/...`.

## Kiến trúc backend (`backend/src`)

Phân lớp theo dự án doanthanhnien: `routes → controllers → services + lib + utils + middleware + jobs`.

- `server.ts` — Express app + Socket.IO + cron; CORS theo `FRONTEND_URL`; `requireXhrHeader` (CSRF) cho mọi mutation (bỏ qua GET & multipart); serve `/uploads`.
- `routes/index.ts` — **tất cả route** gom một chỗ, gắn middleware (`authenticateToken`/`optionalAuth`/`requireAdmin`, `validateBody(zodSchema)`, rate limit, upload).
- `lib/prisma.ts` — **PrismaClient singleton**, luôn import từ đây.
- `lib/ai.ts` — provider Gemini cho Vercel AI SDK; `aiAvailable()` kiểm tra có API key; ném `AINotConfiguredError` (status 503) nếu thiếu.
- `lib/socket.ts` — `emitToUser`, `emitLeaderboardChanged`; FE join room `user_{id}`.
- `services/gamification.ts` — **lõi**: `awardXp` (ghi XpEvent, tính lại level, xét huy hiệu, bắn realtime), `evaluateBadges` (đọc `Badge.criteria` JSON: `skill_complete|skills_count|xp|streak|practice_count|world_complete`), `touchStreak`.
- `services/{tutor,vision,antiScam,questionGen,recommend,rag}.ts` — các AI agent. `recommend` thuần DB (không cần key).
- `jobs/index.ts` — node-cron: reset streak, đổi "Thử thách hôm nay" (lưu `Setting`), dọn `AiLog`.

Quy ước response: `{ success, data }` hoặc `{ success: false, message }`. Async handler bọc `asyncHandler`.

## Dữ liệu (`backend/prisma/schema.prisma`)

User, Commune, World, Level, Skill, Lesson(step: recognize|understand|practice), Question(type, options/answer JSON), UserSkill(3 cờ + progressPercent), PendingTask("cho nợ"), Badge(criteria JSON), UserBadge, XpEvent, DictionaryEntry + DictionaryEmbedding(vector JSON — RAG cosine ở `utils/cosine.ts`), AiLog, Setting, Admin.

Seed dữ liệu trong `prisma/seed.ts` (idempotent, upsert). Câu hỏi/lesson cho kỹ năng nổi bật (qr, otp, atm, vneid, lua_dao, ai_chat) viết tay; còn lại sinh theo mẫu an toàn.

## Frontend (`frontend/src`)

- `lib/api.ts` — Axios `/api` tương đối + `X-Requested-With` + **hàng đợi refresh token** (401). KHÔNG set `VITE_API_URL`.
- `context/` — `AuthProvider` (user/token localStorage), `ThemeProvider` (dark), `SocketProvider` (toast realtime + confetti khi `badge:earned`/lên cấp).
- `hooks/useSpeech.ts` — Web Speech API (TTS vi-VN + STT).
- `components/ui/*` — shadcn-style (Button[cva], Card, Progress[Radix], Spinner). Chữ lớn (html 18px), nút lớn cho người cao tuổi.
- `pages/` — Login, Home, Journey, World, Skill (3 bước + TTS + practice/cho nợ), Game, AskOngSo (fetch streaming), AntiScam, Profile (Recharts), Badges, Leaderboard (realtime), admin/AdminApp.
- Auth guard + `React.lazy` trong `App.tsx`. Admin dùng token riêng `adminToken`.

## Khi thêm tính năng

- Thêm DTO/validation → sửa `shared/schema.ts` (dùng cho cả 2 phía).
- Thêm endpoint → controller mới + đăng ký trong `routes/index.ts` (nhớ middleware auth/validate).
- Thêm AI agent → `services/`, dùng `chatModel()`/`embedModel()` từ `lib/ai.ts`, ghi `AiLog`, áp `aiLimiter`.
- Logic XP/huy hiệu → `services/gamification.ts`; thêm huy hiệu chỉ cần seed thêm `Badge.criteria`.
