import { prisma } from '../lib/prisma';
import { User, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

export interface CreateUserInput {
  email: string;
  password: string;
  name: string;
  role: Role;
  phone?: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  role?: Role;
  phone?: string;
  isActive?: boolean;
}

export class UserService {
  async getAllUsers(
    businessId: string,
    options?: {
      role?: string;
      isActive?: boolean;
      page?: number;
      limit?: number;
    }
  ) {
    const where: any = { businessId };

    if (options?.role) {
      where.role = options.role;
    }

    if (options?.isActive !== undefined) {
      where.isActive = options.isActive;
    }

    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return { data, total };
  }

  async getUserById(id: string, businessId: string) {
    return await prisma.user.findFirst({
      where: { id, businessId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async createUser(input: CreateUserInput, businessId: string): Promise<User> {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new Error('Email already in use');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(input.password, 10);

    return await prisma.user.create({
      data: {
        email: input.email,
        password: hashedPassword,
        name: input.name,
        role: input.role,
        phone: input.phone,
        businessId,
        isActive: true,
      },
    });
  }

  async updateUser(
    id: string,
    input: UpdateUserInput,
    businessId: string
  ): Promise<User> {
    // Verify user belongs to business
    const user = await prisma.user.findFirst({
      where: { id, businessId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check email uniqueness if email is being updated
    if (input.email && input.email !== user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: input.email },
      });

      if (existingUser) {
        throw new Error('Email already in use');
      }
    }

    return await prisma.user.update({
      where: { id },
      data: {
        email: input.email,
        name: input.name,
        role: input.role,
        phone: input.phone,
        isActive: input.isActive,
      },
    });
  }

  async deleteUser(id: string, businessId: string): Promise<void> {
    // Verify user belongs to business
    const user = await prisma.user.findFirst({
      where: { id, businessId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Soft delete by marking inactive
    await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async activateUser(id: string, businessId: string): Promise<User> {
    const user = await prisma.user.findFirst({
      where: { id, businessId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return await prisma.user.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async deactivateUser(id: string, businessId: string): Promise<User> {
    const user = await prisma.user.findFirst({
      where: { id, businessId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getUsersByRole(role: Role, businessId: string) {
    return await prisma.user.findMany({
      where: { role, businessId, isActive: true },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
      },
    });
  }
}

export const userService = new UserService();
