import { prisma } from '@/lib/prisma';

export const artistService = {
  getAll: async () => prisma.artist.findMany({ orderBy: { name: 'asc' } }),
  getById: async (id: string) => prisma.artist.findUnique({ where: { id } }),
  create: async (data: any) => {
    // If an email is provided, use upsert to avoid unique-constraint races
    if (data.email) {
      return prisma.artist.upsert({
        where: { email: data.email },
        create: {
          name: data.name,
          email: data.email,
          phone: data.phone || undefined,
          designation: data.designation || undefined,
          active: data.active,
        },
        update: {
          name: data.name,
          phone: data.phone || undefined,
          designation: data.designation || undefined,
          active: data.active,
        },
      });
    }
    // Fallback to normal create when no unique email is available
    return prisma.artist.create({
      data: {
        name: data.name,
        email: data.email || undefined,
        phone: data.phone || undefined,
        designation: data.designation || undefined,
        active: data.active,
      },
    });
  },
  update: async (id: string, data: any) =>
    prisma.artist.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email || undefined,
        phone: data.phone || undefined,
        designation: data.designation || undefined,
        active: data.active,
      },
    }),
  delete: async (id: string) =>
    prisma.$transaction(async (tx) => {
      await tx.artistSettlement.deleteMany({ where: { artistId: id } });
      await tx.artistEarning.deleteMany({ where: { artistId: id } });
      await tx.workSubmission.deleteMany({ where: { artistId: id } });
      await tx.artistAssignment.deleteMany({ where: { artistId: id } });
      return tx.artist.delete({ where: { id } });
    }),
};
