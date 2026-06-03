import { prisma } from '@/lib/prisma';

export const notificationService = {
  create: async (type: string, content: string, referenceId?: string) =>
    prisma.notification.create({ data: { type, content, referenceId } }),
  markRead: async (id: string) => prisma.notification.update({ where: { id }, data: { read: true } }),
  list: async (limit = 50) => prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: limit }),
};

export default notificationService;
