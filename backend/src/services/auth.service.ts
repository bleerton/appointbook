import { hashPassword, comparePassword } from '../utils/password.js';
import { prisma } from '../lib/prisma.js';
import { generateToken } from '../utils/jwt.js';
import { badRequest, unauthorized } from '../middleware/errorHandler.js';
import { addDays } from 'date-fns';


export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  businessId: string;
}

/**
 * Generate a refresh token and store it in the database
 */
async function generateRefreshToken(
  userId?: string,
  ownerId?: string
): Promise<string> {
  const refreshToken = require('crypto').randomBytes(32).toString('hex');

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      expiresAt: addDays(new Date(), 7), // 7 days
      userId,
      ownerId,
    },
  });

  return refreshToken;
}

export async function login(input: LoginInput) {
  // First, check if this is a platform owner
  const owner = await prisma.owner.findUnique({
    where: { email: input.email },
  });

  if (owner) {
    // Check if account is locked
    if (owner.lockedUntil && new Date() < owner.lockedUntil) {
      throw unauthorized('Account is locked. Please try again later.');
    }

    const isValid = await comparePassword(input.password, owner.password);
    if (!isValid) {
      // Increment failed attempts
      await prisma.owner.update({
        where: { id: owner.id },
        data: {
          failedLoginAttempts: owner.failedLoginAttempts + 1,
          lockedUntil:
            owner.failedLoginAttempts + 1 >= 5
              ? new Date(Date.now() + 30 * 60 * 1000) // Lock for 30 minutes
              : null,
        },
      });

      throw unauthorized('Invalid email or password');
    }

    // Reset failed attempts on successful login
    const updatedOwner = await prisma.owner.update({
      where: { id: owner.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    const accessToken = generateToken({
      userId: owner.id,
      email: owner.email,
      role: 'OWNER',
      isOwner: true,
    });

    const refreshToken = await generateRefreshToken(undefined, owner.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: updatedOwner.id,
        email: updatedOwner.email,
        name: updatedOwner.name,
        role: 'OWNER' as const,
        isOwner: true,
      },
    };
  }

  // Otherwise, check if this is a business user
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: {
      business: {
        select: {
          id: true,
          name: true,
          slug: true,
          isActive: true,
        },
      },
    },
  });

  if (!user) {
    throw unauthorized('Invalid email or password');
  }

  // Check if account is locked
  if (user.lockedUntil && new Date() < user.lockedUntil) {
    throw unauthorized('Account is locked. Please try again later.');
  }

  // Check if business is active
  if (!user.business.isActive) {
    throw unauthorized('Business account is inactive');
  }

  const isValid = await comparePassword(input.password, user.password);
  if (!isValid) {
    // Increment failed attempts
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: user.failedLoginAttempts + 1,
        lockedUntil:
          user.failedLoginAttempts + 1 >= 5
            ? new Date(Date.now() + 30 * 60 * 1000) // Lock for 30 minutes
            : null,
      },
    });

    throw unauthorized('Invalid email or password');
  }

  // Reset failed attempts on successful login
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  const accessToken = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    businessId: user.businessId,
    isOwner: false,
  });

  const refreshToken = await generateRefreshToken(user.id, undefined);

  return {
    accessToken,
    refreshToken,
    user: {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
      businessId: updatedUser.businessId,
      business: user.business,
      isOwner: false,
    },
  };
}

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw badRequest('Email already registered');
  }

  // Verify business exists and is active
  const business = await prisma.business.findUnique({
    where: { id: input.businessId },
  });

  if (!business) {
    throw badRequest('Business not found');
  }

  if (!business.isActive) {
    throw badRequest('Business is inactive');
  }

  const hashedPassword = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      password: hashedPassword,
      name: input.name,
      role: 'RECEPTIONIST',
      businessId: input.businessId,
    },
    include: {
      business: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  const accessToken = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    businessId: user.businessId,
    isOwner: false,
  });

  const refreshToken = await generateRefreshToken(user.id, undefined);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      businessId: user.businessId,
      business: user.business,
      isOwner: false,
    },
  };
}

export async function getUserById(id: string) {
  // First check if this is an owner
  const owner = await prisma.owner.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });

  if (owner) {
    return {
      ...owner,
      role: 'OWNER' as const,
      isOwner: true,
    };
  }

  // Otherwise, check for business user
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      businessId: true,
      createdAt: true,
      business: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  if (!user) {
    return null;
  }

  return {
    ...user,
    isOwner: false,
  };
}

// Create initial admin for a business
export async function createBusinessAdmin(
  email: string,
  password: string,
  name: string,
  businessId: string
) {
  const hashedPassword = await hashPassword(password);

  return prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      role: 'ADMIN',
      businessId,
    },
  });
}
