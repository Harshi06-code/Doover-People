import { prisma } from '@/lib/prisma';

export const serviceService = {
  getAll: async (search?: string) => {
    const where = search
      ? { name: { contains: search } }
      : {};

    return prisma.service.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });
  },
  getById: async (id: string) => prisma.service.findUnique({ where: { id } }),
  create: async (data: { name: string; durationMinutes: number; price: number; artistPayRate: number; description?: string | null; active: boolean }) =>
    prisma.service.create({ data }),
  update: async (id: string, data: { name: string; durationMinutes: number; price: number; artistPayRate: number; description?: string | null; active: boolean }) =>
    prisma.service.update({ where: { id }, data }),
  delete: async (id: string) => prisma.service.delete({ where: { id } }),
};
