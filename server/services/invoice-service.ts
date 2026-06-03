import { prisma } from '@/lib/prisma';

function buildInvoiceNumber() {
  const date = new Date();
  return `INV-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 900 + 100)}`;
}

function computeInvoiceTotals(items: Array<any>, discount: number, tax: number, paidAmount = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const totalAmount = subtotal - discount + tax;
  const balanceDue = Math.max(totalAmount - paidAmount, 0);
  return { subtotal, totalAmount, paidAmount, balanceDue };
}

export const invoiceService = {
  getAll: async (search?: string) => {
    const where = search
      ? {
          OR: [
            { invoiceNumber: { contains: search } },
            { notes: { contains: search } },
            { status: { equals: search.toUpperCase() as any } },
            {
              client: {
                OR: [{ name: { contains: search } }, { email: { contains: search } }, { mobileNumber: { contains: search } }],
              },
            },
          ],
        }
      : {};

    return prisma.invoice.findMany({
      where,
      include: { client: true, items: true, payments: true },
      orderBy: { updatedAt: 'desc' },
    });
  },
  getById: async (id: string) =>
    prisma.invoice.findUnique({
      where: { id },
      include: { client: true, items: true, payments: true, quotation: true },
    }),
  create: async (data: any) => {
    const totals = computeInvoiceTotals(data.items, Number(data.discount || 0), Number(data.tax || 0), Number(data.paidAmount || 0));
    return prisma.invoice.create({
      data: {
        clientId: data.clientId,
        quotationId: data.quotationId || undefined,
        invoiceNumber: buildInvoiceNumber(),
        issueDate: new Date(data.issueDate),
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        status: data.status,
        paymentMethod: data.paymentMethod,
        paymentLink: data.paymentLink,
        notes: data.notes,
        terms: data.terms,
        subtotal: totals.subtotal,
        discount: data.discount,
        tax: data.tax,
        totalAmount: totals.totalAmount,
        paidAmount: totals.paidAmount,
        balanceDue: totals.balanceDue,
        items: {
          create: data.items.map((item: any) => ({
            serviceId: item.serviceId || undefined,
            description: item.description,
            category: item.category,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total,
          })),
        },
      },
    });
  },
  update: async (id: string, data: any) => {
    const totals = computeInvoiceTotals(data.items, Number(data.discount || 0), Number(data.tax || 0), Number(data.paidAmount || 0));
    return prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
      return tx.invoice.update({
        where: { id },
        data: {
          clientId: data.clientId,
          quotationId: data.quotationId || undefined,
          issueDate: new Date(data.issueDate),
          dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
          status: data.status,
          paymentMethod: data.paymentMethod,
          paymentLink: data.paymentLink,
          notes: data.notes,
          terms: data.terms,
          subtotal: totals.subtotal,
          discount: data.discount,
          tax: data.tax,
          totalAmount: totals.totalAmount,
          paidAmount: data.paidAmount,
          balanceDue: totals.totalAmount - data.paidAmount,
          items: {
            create: data.items.map((item: any) => ({
              serviceId: item.serviceId || undefined,
              description: item.description,
              category: item.category,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.total,
            })),
          },
        },
      });
    });
  },
  delete: async (id: string) => prisma.invoice.delete({ where: { id } }),
  attachPaymentLink: async (id: string, link: string) =>
    prisma.invoice.update({ where: { id }, data: { paymentLink: link } }),
};
