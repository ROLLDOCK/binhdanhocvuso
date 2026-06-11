import { Router } from 'express';
import {
  loginSchema,
  adminLoginSchema,
  zaloLoginSchema,
  refreshSchema,
  updateProfileSchema,
  stepCompleteSchema,
  answerSchema,
  tutorSchema,
  generateQuestionSchema,
  skillUpsertSchema,
  lessonUpsertSchema,
  questionUpsertSchema,
  badgeUpsertSchema,
  dictionaryUpsertSchema,
  mediaUpsertSchema,
} from '@shared/schema';

import prisma from '../lib/prisma.js';
import { authenticateToken, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { loginLimiter, aiLimiter } from '../middleware/rateLimit.js';
import { uploadImage, uploadMemory } from '../middleware/upload.js';

import * as auth from '../controllers/auth.controller.js';
import * as user from '../controllers/user.controller.js';
import * as skill from '../controllers/skill.controller.js';
import * as question from '../controllers/question.controller.js';
import * as badge from '../controllers/badge.controller.js';
import * as statsCtrl from '../controllers/stats.controller.js';
import * as ai from '../controllers/ai.controller.js';
import * as admin from '../controllers/admin.controller.js';
import * as media from '../controllers/media.controller.js';

const r = Router();

// ---- Meta (công khai) ----
r.get(
  '/communes',
  asyncHandler(async (_req, res) => {
    const data = await prisma.commune.findMany({ orderBy: { name: 'asc' } });
    res.json({ success: true, data });
  }),
);
r.get(
  '/levels',
  asyncHandler(async (_req, res) => {
    const data = await prisma.level.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ success: true, data });
  }),
);
r.get(
  '/daily-challenge',
  asyncHandler(async (_req, res) => {
    const s = await prisma.setting.findUnique({ where: { key: 'daily_challenge' } });
    const skillId = (s?.value as { skillId?: number } | null)?.skillId;
    const skill = skillId
      ? await prisma.skill.findUnique({ where: { id: skillId }, include: { world: true } })
      : null;
    res.json({
      success: true,
      data: skill
        ? { id: skill.id, name: skill.name, icon: skill.icon, xpReward: skill.xpReward, worldName: skill.world.name }
        : null,
    });
  }),
);

// ---- Auth ----
r.post('/auth/login', loginLimiter, validateBody(loginSchema), asyncHandler(auth.login));
r.post('/auth/zalo-login', loginLimiter, validateBody(zaloLoginSchema), asyncHandler(auth.zaloLogin));
r.post('/auth/admin/login', loginLimiter, validateBody(adminLoginSchema), asyncHandler(auth.adminLogin));
r.post('/auth/refresh', validateBody(refreshSchema), asyncHandler(auth.refresh));

// ---- User ----
r.get('/users/me', authenticateToken, asyncHandler(user.me));
r.patch('/users/me', authenticateToken, validateBody(updateProfileSchema), asyncHandler(user.updateMe));
r.get('/users/me/progress', authenticateToken, asyncHandler(user.myProgress));
r.get('/users/me/badges', authenticateToken, asyncHandler(user.myBadges));
r.get('/users/me/pending', authenticateToken, asyncHandler(user.myPending));

// ---- Worlds & Skills ----
r.get('/worlds', optionalAuth, asyncHandler(skill.listWorlds));
r.get('/skills', optionalAuth, asyncHandler(skill.listSkills));
r.get('/skills/:id', optionalAuth, asyncHandler(skill.getSkill));
r.post('/skills/:id/step', authenticateToken, validateBody(stepCompleteSchema), asyncHandler(skill.completeStep));
r.post('/skills/:id/owe', authenticateToken, asyncHandler(skill.oweSkill));
r.post('/skills/:id/practice', authenticateToken, uploadMemory.single('image'), asyncHandler(skill.practiceSkill));

// ---- Game ----
r.post('/questions/:id/answer', authenticateToken, validateBody(answerSchema), asyncHandler(question.answerQuestion));

// ---- Thư viện media (công khai) ----
r.get('/media', asyncHandler(media.listMedia));
r.get('/media/categories', asyncHandler(media.mediaCategories));

// ---- Badges / Stats / Leaderboard ----
r.get('/badges', asyncHandler(badge.listBadges));
r.get('/stats', asyncHandler(statsCtrl.stats));
r.get('/leaderboard', optionalAuth, asyncHandler(statsCtrl.leaderboard));

// ---- AI ----
r.post('/ai/tutor', aiLimiter, optionalAuth, validateBody(tutorSchema), asyncHandler(ai.tutor));
r.post('/ai/anti-scam', aiLimiter, optionalAuth, uploadMemory.single('image'), asyncHandler(ai.antiScam));
r.post('/ai/generate-question', aiLimiter, authenticateToken, requireAdmin, validateBody(generateQuestionSchema), asyncHandler(ai.generateQuestion));
r.get('/ai/recommend', authenticateToken, asyncHandler(ai.recommend));

// ---- Admin ----
const a = Router();
a.use(authenticateToken, requireAdmin);
a.get('/overview', asyncHandler(admin.overview));
a.get('/users', asyncHandler(admin.listUsers));
a.get('/skills', asyncHandler(admin.listSkills));
a.post('/skills', validateBody(skillUpsertSchema), asyncHandler(admin.createSkill));
a.put('/skills/:id', validateBody(skillUpsertSchema), asyncHandler(admin.updateSkill));
a.delete('/skills/:id', asyncHandler(admin.deleteSkill));
a.get('/lessons', asyncHandler(admin.listLessons));
a.post('/lessons', validateBody(lessonUpsertSchema), asyncHandler(admin.createLesson));
a.put('/lessons/:id', validateBody(lessonUpsertSchema), asyncHandler(admin.updateLesson));
a.delete('/lessons/:id', asyncHandler(admin.deleteLesson));
a.get('/questions', asyncHandler(admin.listQuestions));
a.post('/questions', validateBody(questionUpsertSchema), asyncHandler(admin.createQuestion));
a.put('/questions/:id', validateBody(questionUpsertSchema), asyncHandler(admin.updateQuestion));
a.delete('/questions/:id', asyncHandler(admin.deleteQuestion));
a.get('/badges', asyncHandler(admin.listBadgesAdmin));
a.post('/badges', validateBody(badgeUpsertSchema), asyncHandler(admin.createBadge));
a.put('/badges/:id', validateBody(badgeUpsertSchema), asyncHandler(admin.updateBadge));
a.delete('/badges/:id', asyncHandler(admin.deleteBadge));
a.get('/dictionary', asyncHandler(admin.listDictionary));
a.post('/dictionary', validateBody(dictionaryUpsertSchema), asyncHandler(admin.createDictionary));
a.put('/dictionary/:id', validateBody(dictionaryUpsertSchema), asyncHandler(admin.updateDictionary));
a.delete('/dictionary/:id', asyncHandler(admin.deleteDictionary));
a.get('/media', asyncHandler(media.listMedia));
a.post('/media', validateBody(mediaUpsertSchema), asyncHandler(media.createMedia));
a.put('/media/:id', validateBody(mediaUpsertSchema), asyncHandler(media.updateMedia));
a.delete('/media/:id', asyncHandler(media.deleteMedia));
r.use('/admin', a);

export default r;
