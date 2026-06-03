import { prisma } from '@/lib/prisma';

export const expenseService = {
  getExpenses: async () => prisma.expense.findMany({ orderBy: { expenseDate: 'desc' } }),
  createExpense: async (data: any) =>
    prisma.expense.create({
      data: {
        category: data.category,
        amount: data.amount || 0,
        description: data.description || undefined,
        vendor: data.vendor || undefined,
        paymentMethod: data.paymentMethod || undefined,
        expenseDate: data.expenseDate || new Date(),
      },
    }),
  getArtistExpenses: async () => prisma.artistExpense.findMany({ orderBy: { expenseDate: 'desc' } }),
  createArtistExpense: async (data: any) =>
    prisma.artistExpense.create({
      data: {
        artistId: data.artistId,
        amount: data.amount || 0,
        description: data.description || undefined,
        expenseDate: data.expenseDate || new Date(),
      },
    }),
  getTravelExpenses: async () => prisma.travelExpense.findMany({ orderBy: { travelDate: 'desc' } }),
  createTravelExpense: async (data: any) =>
    prisma.travelExpense.create({
      data: {
        bookingId: data.bookingId || undefined,
        amount: data.amount || 0,
        fromLocation: data.fromLocation || undefined,
        toLocation: data.toLocation || undefined,
        description: data.description || undefined,
        travelDate: data.travelDate || new Date(),
      },
    }),
  getTotalExpenseAmount: async () => {
    const [general, artist, travel] = await Promise.all([
      prisma.expense.aggregate({ _sum: { amount: true } }),
      prisma.artistExpense.aggregate({ _sum: { amount: true } }),
      prisma.travelExpense.aggregate({ _sum: { amount: true } }),
    ]);
    return (
      Number(general._sum.amount || 0) +
      Number(artist._sum.amount || 0) +
      Number(travel._sum.amount || 0)
    );
  },
};
