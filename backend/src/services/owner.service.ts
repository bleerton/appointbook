import { hashPassword, comparePassword } from '../utils/password.js';
import { prisma } from '../lib/prisma.js';
import { generateToken } from '../utils/jwt.js';
import { unauthorized } from '../middleware/errorHandler.js';
import { PlatformStats } from '../types/index.js';


export interface OwnerLoginInput {
  email: string;
  password: string;
}

export async function ownerLogin(input: OwnerLoginInput) {
  const owner = await prisma.owner.findUnique({
    where: { email: input.email },
  });

  if (!owner) {
    throw unauthorized('Invalid email or password');
  }

  const isValid = await comparePassword(input.password, owner.password);
  if (!isValid) {
    throw unauthorized('Invalid email or password');
  }

  const token = generateToken({
    userId: owner.id,
    email: owner.email,
    role: 'OWNER',
    isOwner: true,
  });

  return {
    token,
    user: {
      id: owner.id,
      email: owner.email,
      name: owner.name,
      role: 'OWNER' as const,
      isOwner: true,
    },
  };
}

export async function getOwnerById(id: string) {
  return prisma.owner.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const [totalBusinesses, activeBusinesses, totalUsers, totalAppointments] =
    await Promise.all([
      prisma.business.count(),
      prisma.business.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.appointment.count(),
    ]);

  return {
    totalBusinesses,
    activeBusinesses,
    totalUsers,
    totalAppointments,
  };
}

export async function createOwner(email: string, password: string, name: string) {
  const hashedPassword = await hashPassword(password);

  return prisma.owner.create({
    data: {
      email,
      password: hashedPassword,
      name,
    },
  });
}
