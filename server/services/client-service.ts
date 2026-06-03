import { prisma } from '@/lib/prisma';

export const clientService = {
  getAll: async (search?: string) => {
    const where = search
      ? {
          OR: [
            { name: { contains: search } },
            { mobileNumber: { contains: search } },
            { email: { contains: search } },
            { segment: { contains: search } },
          ],
        }
      : {};

    return prisma.client.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });
  },
  getById: async (id: string) => prisma.client.findUnique({ where: { id } }),
  create: async (data: {
    name: string;
    mobileNumber: string;
    whatsappNumber?: string | null;
    email?: string | null;
    address?: string | null;
    birthDate?: string | null;
    anniversaryDate?: string | null;
    segment?: string | null;
    notes?: string | null;
  }) =>
    prisma.client.create({
      data: {
        ...data,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
        anniversaryDate: data.anniversaryDate ? new Date(data.anniversaryDate) : undefined,
      },
    }),
  update: async (
    id: string,
    data: {
      name: string;
      mobileNumber: string;
      whatsappNumber?: string | null;
      email?: string | null;
      address?: string | null;
      birthDate?: string | null;
      anniversaryDate?: string | null;
      segment?: string | null;
      notes?: string | null;
    }
  ) =>
    prisma.client.update({
      where: { id },
      data: {
        ...data,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
        anniversaryDate: data.anniversaryDate ? new Date(data.anniversaryDate) : undefined,
      },
    }),
  delete: async (id: string) => prisma.client.delete({ where: { id } }),
};
