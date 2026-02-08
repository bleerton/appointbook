import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { notFound } from '../middleware/errorHandler.js';


export async function getBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params;

    const business = await prisma.business.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        phone: true,
        address: true,
        isActive: true,
      },
    });

    if (!business) {
      throw notFound('Business not found');
    }

    res.json(business);
  } catch (error) {
    next(error);
  }
}
