import { prisma } from '@/lib/prisma';

export const bookingService = {
  getAll: async (search?: string, locationType?: string, pickupStatus?: string) => {
    const baseWhere: any = {};

    if (search) {
      baseWhere.OR = [
        { notes: { contains: search } },
        { workLocation: { contains: search } },
        {
          client: {
            OR: [
              { name: { contains: search } },
              { mobileNumber: { contains: search } },
            ],
          },
        },
      ];
    }

    if (locationType) {
      baseWhere.locationType = locationType as 'STUDIO' | 'ON_SITE';
    }

    if (pickupStatus) {
      baseWhere.pickupStatus = pickupStatus as 'NONE' | 'PICKUP_ARRANGED' | 'NO_TRAVEL_CHARGE';
    }

    return prisma.booking.findMany({
      where: baseWhere,
      include: {
        client: true,
        services: { include: { service: true } },
        guests: true,
      },
      orderBy: { eventDate: 'desc' },
    });
  },
  getById: async (id: string) =>
    prisma.booking.findUnique({
      where: { id },
      include: {
        client: true,
        services: { include: { service: true } },
        guests: { include: { services: true } },
      },
    }),
  update: async (id: string, data: {
    clientId: string;
    bookingDate: string;
    eventDate: string;
    readyTime: string;
    appointmentTime: string;
    guestCount: number;
    serviceIds: string[];
    locationType: 'STUDIO' | 'ON_SITE';
    workLocation?: string | null;
    travelCharge: number;
    pickupStatus: 'NONE' | 'PICKUP_ARRANGED' | 'NO_TRAVEL_CHARGE';
    notes?: string | null;
    totalAmount: number;
    paidAmount: number;
    guests: Array<{ name: string; contactNumber?: string | null; whatsappNumber?: string | null; services?: string[] }>;
  }) => {
    // Rebuild booking services and guests atomically
    const services = await prisma.service.findMany({ where: { id: { in: data.serviceIds } } });

    const serviceItems = services.map((service) => ({
      serviceId: service.id,
      quantity: 1,
      unitPrice: service.price,
      artistPayRate: service.artistPayRate,
      total: service.price,
    }));

    return prisma.$transaction(async (tx) => {
      // remove existing guest services, guests and booking services
      await tx.guestService.deleteMany({ where: { guest: { bookingId: id } } as any });
      await tx.guest.deleteMany({ where: { bookingId: id } });
      await tx.bookingService.deleteMany({ where: { bookingId: id } });

      // update booking scalar fields
      const updated = await tx.booking.update({
        where: { id },
        data: {
          clientId: data.clientId,
          bookingDate: new Date(data.bookingDate),
          eventDate: new Date(data.eventDate),
          readyTime: new Date(`${data.eventDate}T${data.readyTime}`),
          appointmentTime: new Date(`${data.eventDate}T${data.appointmentTime}`),
          guestCount: data.guestCount,
          locationType: data.locationType,
          workLocation: data.workLocation,
          travelCharge: data.travelCharge,
          pickupStatus: data.pickupStatus,
          notes: data.notes,
          totalAmount: data.totalAmount,
          paidAmount: data.paidAmount,
        },
      });

      // recreate booking services
      for (const item of serviceItems) {
        await tx.bookingService.create({ data: { bookingId: id, ...item } });
      }

      // recreate guests and guest services
      for (let i = 0; i < data.guests.length; i += 1) {
        const guest = data.guests[i];
        const createdGuest = await tx.guest.create({ data: { bookingId: id, name: guest.name, contactNumber: guest.contactNumber, whatsappNumber: guest.whatsappNumber, isPrimary: i === 0 } });
        for (const svcId of guest.services || []) {
          await tx.guestService.create({ data: { guestId: createdGuest.id, serviceId: svcId, quantity: 1 } });
        }
      }

      return updated;
    });
  },
  delete: async (id: string) => {
    return prisma.$transaction(async (tx) => {
      await tx.guestService.deleteMany({ where: { guest: { bookingId: id } } as any });
      await tx.guest.deleteMany({ where: { bookingId: id } });
      await tx.bookingService.deleteMany({ where: { bookingId: id } });
      return tx.booking.delete({ where: { id } });
    });
  },
  create: async (data: {
    clientId: string;
    bookingDate: string;
    eventDate: string;
    readyTime: string;
    appointmentTime: string;
    guestCount: number;
    serviceIds: string[];
    locationType: 'STUDIO' | 'ON_SITE';
    workLocation?: string | null;
    travelCharge: number;
    pickupStatus: 'NONE' | 'PICKUP_ARRANGED' | 'NO_TRAVEL_CHARGE';
    notes?: string | null;
    totalAmount: number;
    paidAmount: number;
    guests: Array<{ name: string; contactNumber?: string | null; whatsappNumber?: string | null; services?: string[] }>;
  }) => {
    const services = await prisma.service.findMany({
      where: { id: { in: data.serviceIds } },
    });

    const serviceItems = services.map((service) => ({
      serviceId: service.id,
      quantity: 1,
      unitPrice: service.price,
      artistPayRate: service.artistPayRate,
      total: service.price,
    }));

    const booking = await prisma.booking.create({
      data: {
        clientId: data.clientId,
        bookingDate: new Date(data.bookingDate),
        eventDate: new Date(data.eventDate),
        readyTime: new Date(`${data.eventDate}T${data.readyTime}`),
        appointmentTime: new Date(`${data.eventDate}T${data.appointmentTime}`),
        guestCount: data.guestCount,
        locationType: data.locationType,
        workLocation: data.workLocation,
        travelCharge: data.travelCharge,
        pickupStatus: data.pickupStatus,
        notes: data.notes,
        totalAmount: data.totalAmount,
        paidAmount: data.paidAmount,
        services: {
          create: serviceItems,
        },
        guests: {
          create: data.guests.map((guest, index) => ({
            name: guest.name,
            contactNumber: guest.contactNumber,
            whatsappNumber: guest.whatsappNumber,
            isPrimary: index === 0,
            services: {
              create: (guest.services || []).map((serviceId) => ({
                serviceId,
                quantity: 1,
              })),
            },
          })),
        },
      },
    });

    await prisma.client.update({
      where: { id: data.clientId },
      data: {
        repeatCount: { increment: 1 },
        lastBookingAt: new Date(data.eventDate),
      },
    });

    return booking;
  },
};
