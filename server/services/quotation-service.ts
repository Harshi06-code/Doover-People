import { prisma } from '@/lib/prisma';
import { bookingService } from '@/server/services/booking-service';

function computeQuotationTotals(items: Array<any>, discount = 0, tax = 0) {
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const totalAmount = subtotal - discount + tax;
  return { subtotal, discount, tax, totalAmount };
}

export const quotationService = {
  getAll: async (search?: string) => {
    const where = search
      ? {
          OR: [
            { notes: { contains: search } },
            { terms: { contains: search } },
            { status: { equals: search.toUpperCase() as any } },
            {
              client: {
                OR: [{ name: { contains: search } }, { email: { contains: search } }, { mobileNumber: { contains: search } }],
              },
            },
          ],
        }
      : {};

    return prisma.quotation.findMany({
      where,
      include: { client: true, items: true },
      orderBy: { updatedAt: 'desc' },
    });
  },
  getById: async (id: string) =>
    prisma.quotation.findUnique({
      where: { id },
      include: { client: true, items: true },
    }),
  create: async (data: any) => {
    const { subtotal, discount, tax, totalAmount } = computeQuotationTotals(data.items, Number(data.discount || 0), Number(data.tax || 0));
    return prisma.quotation.create({
      data: {
        clientId: data.clientId,
        issueDate: new Date(data.issueDate),
        eventDate: new Date(data.eventDate),
        validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
        status: data.status,
        notes: data.notes,
        terms: data.terms,
        subtotal,
        discount,
        tax,
        totalAmount,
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
    const { subtotal, discount, tax, totalAmount } = computeQuotationTotals(data.items, Number(data.discount || 0), Number(data.tax || 0));
    return prisma.$transaction(async (tx) => {
      await tx.quotationItem.deleteMany({ where: { quotationId: id } });
      return tx.quotation.update({
        where: { id },
        data: {
          clientId: data.clientId,
          issueDate: new Date(data.issueDate),
          eventDate: new Date(data.eventDate),
          validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
          status: data.status,
          notes: data.notes,
          terms: data.terms,
          subtotal,
          discount,
          tax,
          totalAmount,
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
  delete: async (id: string) => prisma.quotation.delete({ where: { id } }),
  markSent: async (id: string) =>
    prisma.quotation.update({ where: { id }, data: { status: 'SENT' } }),
  convertToBooking: async (id: string) => {
    const quotation = await prisma.quotation.findUnique({ where: { id }, include: { client: true, items: true } });
    if (!quotation) {
      throw new Error('Quotation not found');
    }
    const serviceIds = quotation.items.filter((item) => item.serviceId).map((item) => item.serviceId as string);
    const booking = await bookingService.create({
      clientId: quotation.clientId,
      bookingDate: quotation.issueDate.toISOString().slice(0, 10),
      eventDate: quotation.eventDate.toISOString().slice(0, 10),
      readyTime: '10:00',
      appointmentTime: '09:00',
      guestCount: 1,
      serviceIds,
      locationType: 'STUDIO',
      workLocation: '',
      travelCharge: 0,
      pickupStatus: 'NONE',
      notes: quotation.notes ?? 'Converted from quotation',
      totalAmount: Number(quotation.totalAmount),
      paidAmount: 0,
      guests: [
        {
          name: quotation.client.name,
          contactNumber: quotation.client.mobileNumber,
          whatsappNumber: quotation.client.whatsappNumber,
          services: serviceIds,
        },
      ],
    });
    return booking;
  },
};
