import { prisma } from '@/lib/prisma';

function numeric(value: unknown) {
  if (typeof value === 'string' || typeof value === 'number') {
    return Number(value);
  }
  if (typeof value === 'object' && value !== null && typeof (value as any).toNumber === 'function') {
    return (value as any).toNumber();
  }
  return 0;
}

function computeEarningAmount(bookingService: { artistPayRate: any; quantity: number }) {
  return numeric(bookingService.artistPayRate) * Number(bookingService.quantity || 0);
}

export const assignmentService = {
  getAll: async (artistId?: string) => {
    const where = artistId ? { artistId } : undefined;
    return prisma.artistAssignment.findMany({
      where,
      include: {
        artist: true,
        booking: { include: { client: true } },
        bookingService: { include: { service: true } },
        submissions: true,
        earning: true,
      },
      orderBy: { assignedAt: 'desc' },
    });
  },
  getById: async (id: string) =>
    prisma.artistAssignment.findUnique({
      where: { id },
      include: { artist: true, booking: true, bookingService: { include: { service: true } }, submissions: true, earning: true },
    }),
  create: async (data: any) =>
    prisma.artistAssignment.create({
      data: {
        bookingId: data.bookingId,
        bookingServiceId: data.bookingServiceId,
        artistId: data.artistId,
        notes: data.notes || undefined,
        status: 'ASSIGNED',
      },
    }),
  update: async (id: string, data: any) =>
    prisma.artistAssignment.update({
      where: { id },
      data: {
        status: data.status,
        notes: data.notes || undefined,
        completedAt: data.status === 'COMPLETED' ? new Date() : undefined,
      },
    }),
  submitWork: async (id: string, data: any) => {
    const assignment = await prisma.artistAssignment.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        notes: data.notes || undefined,
        completedAt: new Date(),
        submissions: {
          create: {
            artistId: data.artistId,
            notes: data.notes || undefined,
            completedAt: new Date(),
          },
        },
      },
      include: { bookingService: true, artist: true },
    });

    const amount = computeEarningAmount(assignment.bookingService);
    await prisma.artistEarning.upsert({
      where: { assignmentId: id },
      update: { amount, status: 'ACCRUED' },
      create: {
        assignmentId: id,
        artistId: assignment.artistId,
        amount,
        status: 'ACCRUED',
      },
    });

    return assignment;
  },
};
