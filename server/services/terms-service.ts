import { prisma } from '@/lib/prisma';

export const termsService = {
  getLatest: async () => prisma.terms.findFirst({ orderBy: { updatedAt: 'desc' } }),
  update: async (content: string) =>
    prisma.terms.upsert({
      where: { id: 'default-terms' },
      update: { content },
      create: { id: 'default-terms', content },
    }),
};
