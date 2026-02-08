import { badRequest, notFound } from '../middleware/errorHandler.js';
import { prisma } from '../lib/prisma.js';


export interface ClientInput {
  phone: string;
  name: string;
  email?: string;
  notes?: string;
}

export async function getAllClients(
  businessId: string,
  options?: {
    search?: string;
    page?: number;
    limit?: number;
  }
) {
  const where: any = { businessId };

  if (options?.search) {
    where.OR = [
      { name: { contains: options.search, mode: 'insensitive' } },
      { phone: { contains: options.search } },
      { email: { contains: options.search, mode: 'insensitive' } },
    ];
  }

  const page = options?.page || 1;
  const limit = options?.limit || 20;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    prisma.client.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { appointments: true },
        },
      },
      skip,
      take: limit,
    }),
    prisma.client.count({ where }),
  ]);

  return { data, total };
}

export async function getClientById(id: string, businessId: string) {
  const client = await prisma.client.findFirst({
    where: { id, businessId },
    include: {
      appointments: {
        include: {
          service: true,
        },
        orderBy: { date: 'desc' },
        take: 10,
      },
    },
  });

  if (!client) {
    throw notFound('Client not found');
  }

  return client;
}

export async function getClientByPhone(phone: string, businessId: string) {
  return prisma.client.findFirst({
    where: { phone, businessId },
    include: {
      appointments: {
        where: {
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: {
          service: true,
        },
        orderBy: { date: 'asc' },
      },
    },
  });
}

export async function createClient(input: ClientInput, businessId: string) {
  const existing = await prisma.client.findFirst({
    where: { phone: input.phone, businessId },
  });

  if (existing) {
    throw badRequest('Client with this phone number already exists');
  }

  return prisma.client.create({
    data: {
      ...input,
      businessId,
    },
  });
}

export async function updateClient(id: string, input: Partial<ClientInput>, businessId: string) {
  const client = await prisma.client.findFirst({
    where: { id, businessId },
  });

  if (!client) {
    throw notFound('Client not found');
  }

  // Check phone uniqueness if updating phone
  if (input.phone && input.phone !== client.phone) {
    const existing = await prisma.client.findFirst({
      where: { phone: input.phone, businessId },
    });
    if (existing) {
      throw badRequest('Client with this phone number already exists');
    }
  }

  return prisma.client.update({
    where: { id },
    data: input,
  });
}

export async function deleteClient(id: string, businessId: string) {
  const client = await prisma.client.findFirst({
    where: { id, businessId },
    include: {
      _count: {
        select: {
          appointments: {
            where: {
              status: { in: ['PENDING', 'CONFIRMED'] },
            },
          },
        },
      },
    },
  });

  if (!client) {
    throw notFound('Client not found');
  }

  if (client._count.appointments > 0) {
    throw badRequest('Cannot delete client with active appointments');
  }

  return prisma.client.delete({
    where: { id },
  });
}

export async function getOrCreateClient(input: ClientInput, businessId: string) {
  let client = await prisma.client.findFirst({
    where: { phone: input.phone, businessId },
  });

  if (!client) {
    client = await prisma.client.create({
      data: {
        ...input,
        businessId,
      },
    });
  } else if (input.name && input.name !== client.name) {
    // Update name if provided and different
    client = await prisma.client.update({
      where: { id: client.id },
      data: { name: input.name, email: input.email || client.email },
    });
  }

  return client;
}
