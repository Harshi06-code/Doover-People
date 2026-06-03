import { prisma } from '@/lib/prisma';

export const settlementService = {
  getAll: async () =>
    prisma.artistSettlement.findMany({
      include: { artist: true },
      orderBy: { createdAt: 'desc' },
    }),
  create: async (data: any) =>
    prisma.artistSettlement.create({
      data: {
        artistId: data.artistId,
        periodStart: new Date(data.periodStart),
        periodEnd: new Date(data.periodEnd),
        amount: data.amount,
        notes: data.notes || undefined,
        status: 'PENDING',
      },
    }),
  update: async (id: string, data: any) =>
    prisma.artistSettlement.update({
      where: { id },
      data: {
        status: data.status,
        settledAt: data.status === 'SETTLED' ? new Date() : undefined,
        notes: data.notes || undefined,
      },
    }),
  delete: async (id: string) => prisma.artistSettlement.delete({ where: { id } }),
};
