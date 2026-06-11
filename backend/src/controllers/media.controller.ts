import type { Request, Response } from 'express';
import prisma from '../lib/prisma.js';

/** Thư viện media công khai: lọc theo type/category, tìm theo từ khoá. */
export async function listMedia(req: Request, res: Response) {
  const { type, category, q } = req.query as { type?: string; category?: string; q?: string };
  const where: Record<string, unknown> = {};
  if (type) where.type = type;
  if (category) where.category = category;
  if (q) where.title = { contains: q };

  const data = await prisma.mediaAsset.findMany({
    where,
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });
  res.json({ success: true, data });
}

/** Danh mục có sẵn (để FE/admin dựng bộ lọc). */
export async function mediaCategories(_req: Request, res: Response) {
  const rows = await prisma.mediaAsset.findMany({
    where: { category: { not: null } },
    distinct: ['category'],
    select: { category: true },
    orderBy: { category: 'asc' },
  });
  res.json({ success: true, data: rows.map((r) => r.category).filter(Boolean) });
}

// ----- Admin CRUD -----
export async function createMedia(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.mediaAsset.create({ data: req.valid });
  res.status(201).json({ success: true, data });
}
export async function updateMedia(req: Request & { valid?: any }, res: Response) {
  const data = await prisma.mediaAsset.update({ where: { id: Number(req.params.id) }, data: req.valid });
  res.json({ success: true, data });
}
export async function deleteMedia(req: Request, res: Response) {
  await prisma.mediaAsset.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
}
