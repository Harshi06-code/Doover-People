import { prisma } from '@/lib/prisma';

export const paymentService = {
  getAll: async () =>
    prisma.payment.findMany({
      include: { invoice: { include: { client: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  create: async (data: any) => {
    return prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findUnique({ where: { id: data.invoiceId } });
      if (!invoice) {
        throw new Error('Invoice not found');
      }

      const payment = await tx.payment.create({
        data: {
          invoiceId: data.invoiceId,
          method: data.method,
          amount: data.amount,
          status: data.status ?? 'COMPLETED',
          reference: data.reference,
          razorpayPaymentId: data.razorpayPaymentId,
        },
      });

      const newPaidAmount = Number(invoice.paidAmount) + Number(data.amount);
      const newBalanceDue = Math.max(Number(invoice.totalAmount) - newPaidAmount, 0);
      const status = newBalanceDue === 0 ? 'PAID' : 'PARTIAL';

      const updatedInvoice = await tx.invoice.update({
        where: { id: data.invoiceId },
        data: {
          paidAmount: { increment: data.amount },
          balanceDue: newBalanceDue,
          status,
        },
      });
      return { payment, invoice: updatedInvoice };
    });
  },
};
