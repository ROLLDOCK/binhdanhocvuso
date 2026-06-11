import { z } from 'zod';

/**
 * Schema dùng chung giữa backend (validate request) và frontend (type DTO).
 * Import qua alias @shared/schema ở cả hai phía.
 */

// ----- Hằng số miền -----
// chon_nhieu: chọn nhiều đáp án đúng (answer = number[]).
// nghe_chon: Ong Số đọc to tình huống rồi chọn 1 đáp án (answer = number, như trắc nghiệm).
export const QUESTION_TYPES = [
  'doan_hinh',
  'dung_sai',
  'ghep_cap',
  'keo_tha',
  'kham_pha',
  'chon_nhieu',
  'nghe_chon',
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const MEDIA_TYPES = ['image', 'icon', 'video', 'audio'] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const SKILL_STEPS = ['recognize', 'understand', 'practice'] as const;
export type SkillStep = (typeof SKILL_STEPS)[number];

// ----- Auth -----
export const loginSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, 'Số điện thoại phải gồm 10 số và bắt đầu bằng 0'),
  communeId: z.coerce.number().int().positive().optional(),
  ageGroup: z.string().trim().max(40).optional(),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export const zaloLoginSchema = z.object({
  accessToken: z.string().min(5, 'Thiếu access token Zalo'),
  phoneToken: z.string().optional(),
});
export type ZaloLoginInput = z.infer<typeof zaloLoginSchema>;

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  avatarUrl: z.string().trim().max(500).optional(),
  ageGroup: z.string().trim().max(40).optional(),
  communeId: z.coerce.number().int().positive().optional(),
});

// ----- Học tập / Game -----
export const stepCompleteSchema = z.object({
  step: z.enum(SKILL_STEPS),
});

export const answerSchema = z.object({
  // payload trả lời linh hoạt theo loại câu hỏi
  value: z.any(),
});

// ----- AI -----
export const tutorSchema = z.object({
  message: z.string().trim().min(1, 'Hãy nhập câu hỏi').max(2000),
  skillId: z.coerce.number().int().positive().optional(),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .max(20)
    .optional(),
});

export const antiScamSchema = z.object({
  text: z.string().trim().max(4000).optional(),
});

export const generateQuestionSchema = z.object({
  skillId: z.coerce.number().int().positive(),
  type: z.enum(QUESTION_TYPES).default('dung_sai'),
  count: z.coerce.number().int().min(1).max(5).default(3),
});

// ----- Admin CRUD -----
export const skillUpsertSchema = z.object({
  code: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(160),
  worldId: z.coerce.number().int().positive(),
  category: z.string().trim().max(80).optional(),
  description: z.string().trim().max(4000).optional(),
  difficulty: z.coerce.number().int().min(1).max(5).default(1),
  xpReward: z.coerce.number().int().min(0).max(1000).default(20),
  icon: z.string().trim().max(40).optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const lessonUpsertSchema = z.object({
  skillId: z.coerce.number().int().positive(),
  step: z.enum(SKILL_STEPS),
  title: z.string().trim().min(2).max(200),
  content: z.string().trim().min(1),
  mediaUrl: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export const questionUpsertSchema = z.object({
  skillId: z.coerce.number().int().positive(),
  type: z.enum(QUESTION_TYPES),
  prompt: z.string().trim().min(2),
  options: z.any().optional(),
  answer: z.any(),
  mediaUrl: z.string().trim().max(500).optional(),
  xp: z.coerce.number().int().min(0).max(200).default(10),
});

export const dictionaryUpsertSchema = z.object({
  category: z.string().trim().min(1).max(40),
  term: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1),
  example: z.string().trim().max(2000).optional(),
  mediaUrl: z.string().trim().max(500).optional(),
});

export const mediaUpsertSchema = z.object({
  code: z.string().trim().min(2).max(80),
  type: z.enum(MEDIA_TYPES),
  title: z.string().trim().min(1).max(200),
  url: z.string().trim().min(1),
  thumbUrl: z.string().trim().optional(),
  category: z.string().trim().max(80).optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  alt: z.string().trim().max(500).optional(),
  source: z.string().trim().max(200).optional(),
  license: z.string().trim().max(120).optional(),
  sortOrder: z.coerce.number().int().default(0),
});
export type MediaUpsertInput = z.infer<typeof mediaUpsertSchema>;

export const badgeUpsertSchema = z.object({
  code: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(500).optional(),
  icon: z.string().trim().max(40).optional(),
  rarity: z.enum(['common', 'rare', 'epic', 'legendary']).default('common'),
  criteria: z.any().optional(),
});

// ----- DTO types (suy ra cho frontend) -----
export interface LevelDTO {
  id: number;
  code: string;
  name: string;
  minXp: number;
  sortOrder: number;
}

export interface UserDTO {
  id: number;
  fullName: string;
  phone: string;
  avatarUrl: string | null;
  ageGroup: string | null;
  role: string;
  communeId: number | null;
  commune?: { id: number; name: string } | null;
  level?: LevelDTO | null;
  totalXp: number;
  currentStreak: number;
}

export interface MediaAssetDTO {
  id: number;
  code: string;
  type: MediaType;
  title: string;
  url: string;
  thumbUrl: string | null;
  category: string | null;
  tags: string[] | null;
  alt: string | null;
  source: string | null;
  license: string | null;
}

export interface WorldDTO {
  id: number;
  code: string;
  name: string;
  icon: string | null;
  sortOrder: number;
  skillCount?: number;
}

export interface SkillDTO {
  id: number;
  code: string;
  name: string;
  worldId: number;
  category: string | null;
  description: string | null;
  difficulty: number;
  xpReward: number;
  icon: string | null;
  progress?: {
    recognizeCompleted: boolean;
    understandCompleted: boolean;
    practiceCompleted: boolean;
    progressPercent: number;
  } | null;
}
