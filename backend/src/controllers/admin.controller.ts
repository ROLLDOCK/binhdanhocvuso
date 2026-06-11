import type { Request, Response } from 'express';
import prisma from '../lib/prisma.js';

export async function overview(_req: Request, res: Response) {
  const [users, skills, lessons, questions, badges, dictionary, media, aiCalls, topUsers] = await Promise.all([
    prisma.user.count(),
    prisma.skill.count(),
    prisma.lesson.count(),
    prisma.question.count(),
    prisma.badge.count(),
    prisma.dictionaryEntry.count(),
    prisma.mediaAsset.count(),
    prisma.aiLog.count(),
    prisma.user.findMany({ orderBy: { totalXp: 'desc' }, take: 5, include: { commune: true } }),
  ]);
  res.json({
    success: true,
    data: {
      counts: { users, skills, lessons, questions, badges, dictionary, media, aiCalls },
      topUsers: topUsers.map((u) => ({ id: u.id, fullName: u.fullName, totalXp: u.totalXp, commune: u.commune?.name })),
    },
  });
}

export async function listUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { commune: true, level: true },
  });
  res.json({
    success: true,
    data: users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      phone: u.phone,
      commune: u.commune?.name ?? null,
      level: u.level?.name ?? null,
      totalXp: u.totalXp,
      currentStreak: u.currentStreak,
      createdAt: u.createdAt,
    })),
  });
}

// ---- Generic CRUD helpers cho từng model ----
export async function listSkills(_req: Request, res: Response) {
  const data = await prisma.skill.findMany({ orderBy: { id: 'asc' }, include: { world: true } });
  res.json({ success: true, data });
}
export async function createSkill(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.skill.create({ data: req.valid });
  res.status(201).json({ success: true, data });
}
export async function updateSkill(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.skill.update({ where: { id: Number(req.params.id) }, data: req.valid });
  res.json({ success: true, data });
}
export async function deleteSkill(req: Request, res: Response) {
  await prisma.skill.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
}

export async function listLessons(req: Request, res: Response) {
  const skillId = req.query.skillId ? Number(req.query.skillId) : undefined;
  const data = await prisma.lesson.findMany({
    where: skillId ? { skillId } : undefined,
    orderBy: { id: 'asc' },
  });
  res.json({ success: true, data });
}
export async function createLesson(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.lesson.create({ data: req.valid });
  res.status(201).json({ success: true, data });
}
export async function updateLesson(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.lesson.update({ where: { id: Number(req.params.id) }, data: req.valid });
  res.json({ success: true, data });
}
export async function deleteLesson(req: Request, res: Response) {
  await prisma.lesson.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
}

export async function listQuestions(req: Request, res: Response) {
  const skillId = req.query.skillId ? Number(req.query.skillId) : undefined;
  const data = await prisma.question.findMany({
    where: skillId ? { skillId } : undefined,
    orderBy: { id: 'asc' },
  });
  res.json({ success: true, data });
}
export async function createQuestion(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.question.create({ data: req.valid });
  res.status(201).json({ success: true, data });
}
export async function updateQuestion(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.question.update({ where: { id: Number(req.params.id) }, data: req.valid });
  res.json({ success: true, data });
}
export async function deleteQuestion(req: Request, res: Response) {
  await prisma.question.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
}

export async function listBadgesAdmin(_req: Request, res: Response) {
  const data = await prisma.badge.findMany({ orderBy: { id: 'asc' } });
  res.json({ success: true, data });
}
export async function createBadge(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.badge.create({ data: req.valid });
  res.status(201).json({ success: true, data });
}
export async function updateBadge(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.badge.update({ where: { id: Number(req.params.id) }, data: req.valid });
  res.json({ success: true, data });
}
export async function deleteBadge(req: Request, res: Response) {
  await prisma.badge.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
}

export async function listDictionary(_req: Request, res: Response) {
  const data = await prisma.dictionaryEntry.findMany({ orderBy: { id: 'asc' } });
  res.json({ success: true, data });
}
export async function createDictionary(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.dictionaryEntry.create({ data: req.valid });
  res.status(201).json({ success: true, data });
}
export async function updateDictionary(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.dictionaryEntry.update({ where: { id: Number(req.params.id) }, data: req.valid });
  res.json({ success: true, data });
}
export async function deleteDictionary(req: Request, res: Response) {
  await prisma.dictionaryEntry.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
}
