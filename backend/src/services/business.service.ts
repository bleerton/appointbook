import { badRequest, notFound } from '../middleware/errorHandler.js';
import { prisma } from '../lib/prisma.js';
import { BusinessInput } from '../types/index.js';
import { hashPassword } from '../utils/password.js';


export async function getAllBusinesses() {
  return prisma.business.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          users: true,
          clients: true,
          appointments: true,
        },
      },
    },
  });
}

export async function getBusinessById(id: string) {
  const business = await prisma.business.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          users: true,
          clients: true,
          appointments: true,
          services: true,
        },
      },
      settings: true,
    },
  });

  if (!business) {
    throw notFound('Business not found');
  }

  return business;
}

export async function getBusinessBySlug(slug: string) {
  const business = await prisma.business.findUnique({
    where: { slug },
  });

  if (!business) {
    throw notFound('Business not found');
  }

  return business;
}

export interface CreateBusinessWithAdminInput extends BusinessInput {
  adminEmail: string;
  adminPassword: string;
  adminName: string;
}

export async function createBusiness(input: BusinessInput) {
  // Check slug uniqueness
  const existing = await prisma.business.findUnique({
    where: { slug: input.slug },
  });

  if (existing) {
    throw badRequest('A business with this slug already exists');
  }

  // Create business with default settings
  const business = await prisma.business.create({
    data: {
      name: input.name,
      slug: input.slug,
      email: input.email,
      phone: input.phone,
      address: input.address,
      logo: input.logo,
      settings: {
        create: {
          businessName: input.name,
        },
      },
    },
    include: {
      settings: true,
    },
  });

  return business;
}

export async function createBusinessWithAdmin(input: CreateBusinessWithAdminInput) {
  // Check slug uniqueness
  const existingBusiness = await prisma.business.findUnique({
    where: { slug: input.slug },
  });

  if (existingBusiness) {
    throw badRequest('A business with this slug already exists');
  }

  // Check admin email uniqueness
  const existingUser = await prisma.user.findUnique({
    where: { email: input.adminEmail },
  });

  if (existingUser) {
    throw badRequest('A user with this email already exists');
  }

  const hashedPassword = await hashPassword(input.adminPassword);

  // Create business with settings and admin user in a transaction
  const business = await prisma.$transaction(async (tx) => {
    // Create business
    const newBusiness = await tx.business.create({
      data: {
        name: input.name,
        slug: input.slug,
        email: input.email,
        phone: input.phone,
        address: input.address,
        logo: input.logo,
        settings: {
          create: {
            businessName: input.name,
          },
        },
      },
    });

    // Create admin user for the business
    await tx.user.create({
      data: {
        email: input.adminEmail,
        password: hashedPassword,
        name: input.adminName,
        role: 'ADMIN',
        businessId: newBusiness.id,
      },
    });

    return tx.business.findUnique({
      where: { id: newBusiness.id },
      include: {
        settings: true,
        users: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
        _count: {
          select: {
            users: true,
            clients: true,
            appointments: true,
          },
        },
      },
    });
  });

  return business;
}

export async function updateBusiness(id: string, input: Partial<BusinessInput>) {
  const business = await prisma.business.findUnique({
    where: { id },
  });

  if (!business) {
    throw notFound('Business not found');
  }

  // Check slug uniqueness if updating slug
  if (input.slug && input.slug !== business.slug) {
    const existing = await prisma.business.findUnique({
      where: { slug: input.slug },
    });
    if (existing) {
      throw badRequest('A business with this slug already exists');
    }
  }

  return prisma.business.update({
    where: { id },
    data: input,
  });
}

export async function toggleBusinessActive(id: string, isActive: boolean) {
  const business = await prisma.business.findUnique({
    where: { id },
  });

  if (!business) {
    throw notFound('Business not found');
  }

  return prisma.business.update({
    where: { id },
    data: { isActive },
  });
}

export async function deleteBusiness(id: string) {
  const business = await prisma.business.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          appointments: true,
        },
      },
    },
  });

  if (!business) {
    throw notFound('Business not found');
  }

  // Soft delete by deactivating
  return prisma.business.update({
    where: { id },
    data: { isActive: false },
  });
}
