import { prisma } from '@/lib/prisma';

export const earningService = {
  getAll: async (artistId?: string) =>
    prisma.artistEarning.findMany({
      where: artistId ? { artistId } : undefined,
      include: {
        assignment: { include: { booking: { include: { client: true } }, bookingService: { include: { service: true } } } },
        artist: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
  getSummary: async (artistId: string) => {
    const earnings = await prisma.artistEarning.findMany({ where: { artistId } });
    const total = earnings.reduce((sum, earning) => sum + Number(earning.amount), 0);
    return { total, count: earnings.length };
  },
};
