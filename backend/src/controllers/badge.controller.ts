import type { Request, Response } from 'express';
import prisma from '../lib/prisma.js';

export async function listBadges(_req: Request, res: Response) {
  const badges = await prisma.badge.findMany({ orderBy: { id: 'asc' } });
  res.json({ success: true, data: badges });
}
