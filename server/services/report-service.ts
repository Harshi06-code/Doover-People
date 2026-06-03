import { prisma } from '@/lib/prisma';
import { generatePdfBuffer, formatCurrency } from '@/server/pdf';

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function monthStart(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function daysUntil(date: Date) {
  const today = startOfToday();
  const target = new Date(today.getFullYear(), date.getMonth(), date.getDate());
  if (target < today) {
    target.setFullYear(target.getFullYear() + 1);
  }
  const diff = target.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function normalizeDateFields(item: any) {
  return {
    ...item,
    date: item.birthDate ?? item.anniversaryDate,
  };
}

export const reportService = {
  getDashboardMetrics: async () => {
    const now = new Date();
    const today = startOfToday();
    const monthBegin = monthStart(now);

    const [todayBookings, upcomingBookings, completedBookings, totalClients, totalArtists, monthlyRevenue, pendingPayments, generalExpenseSum, artistExpenseSum, travelExpenseSum, inventoryItems, repeatCustomers] =
      await Promise.all([
        prisma.booking.count({ where: { eventDate: { gte: today, lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) } } }),
        prisma.booking.count({ where: { eventDate: { gt: now } } }),
        prisma.booking.count({ where: { status: 'COMPLETED' } }),
        prisma.client.count(),
        prisma.artist.count(),
        prisma.invoice.aggregate({ where: { issueDate: { gte: monthBegin } }, _sum: { totalAmount: true } }),
        prisma.invoice.aggregate({ _sum: { balanceDue: true } }),
        prisma.expense.aggregate({ _sum: { amount: true } }),
        prisma.artistExpense.aggregate({ _sum: { amount: true } }),
        prisma.travelExpense.aggregate({ _sum: { amount: true } }),
        prisma.inventoryItem.findMany(),
        prisma.client.count({ where: { repeatCount: { gt: 1 } } }),
      ]);

    const totalExpenses =
      Number(generalExpenseSum._sum.amount || 0) +
      Number(artistExpenseSum._sum.amount || 0) +
      Number(travelExpenseSum._sum.amount || 0);

    const retentionRate = totalClients > 0 ? Math.round((repeatCustomers / totalClients) * 100) : 0;
    const upcomingBirthdays = await reportService.getUpcomingBirthdays(30);
    const upcomingAnniversaries = await reportService.getUpcomingAnniversaries(30);

    return {
      todayBookings,
      upcomingBookings,
      completedBookings,
      monthlyRevenue: Number(monthlyRevenue._sum.totalAmount || 0),
      pendingPayments: Number(pendingPayments._sum.balanceDue || 0),
      totalClients,
      totalArtists,
      totalExpenses,
      lowInventoryCount: inventoryItems.filter((item) => item.quantityOnHand <= item.reorderLevel).length,
      repeatCustomers,
      retentionRate,
      upcomingBirthdays: upcomingBirthdays.length,
      upcomingAnniversaries: upcomingAnniversaries.length,
    };
  },
  getRevenueReport: async (from?: Date, to?: Date) => {
    const where: any = {};
    if (from) where.issueDate = { gte: from };
    if (to) where.issueDate = { ...where.issueDate, lte: to };
    const invoices = await prisma.invoice.findMany({ where, orderBy: { issueDate: 'desc' } });
    const total = Number((await prisma.invoice.aggregate({ where, _sum: { totalAmount: true } }))._sum.totalAmount || 0);
    return { total, invoices };
  },
  getExpenseReport: async (from?: Date, to?: Date) => {
    const expenseWhere: any = {};
    const artistWhere: any = {};
    const travelWhere: any = {};
    if (from) {
      expenseWhere.expenseDate = { gte: from };
      artistWhere.expenseDate = { gte: from };
      travelWhere.travelDate = { gte: from };
    }
    if (to) {
      expenseWhere.expenseDate = { ...expenseWhere.expenseDate, lte: to };
      artistWhere.expenseDate = { ...artistWhere.expenseDate, lte: to };
      travelWhere.travelDate = { ...travelWhere.travelDate, lte: to };
    }
    const [general, artist, travel] = await Promise.all([
      prisma.expense.findMany({ where: expenseWhere, orderBy: { expenseDate: 'desc' } }),
      prisma.artistExpense.findMany({ where: artistWhere, orderBy: { expenseDate: 'desc' } }),
      prisma.travelExpense.findMany({ where: travelWhere, orderBy: { travelDate: 'desc' } }),
    ]);
    const generalTotal = Number((await prisma.expense.aggregate({ where: expenseWhere, _sum: { amount: true } }))._sum.amount || 0);
    const artistTotal = Number((await prisma.artistExpense.aggregate({ where: artistWhere, _sum: { amount: true } }))._sum.amount || 0);
    const travelTotal = Number((await prisma.travelExpense.aggregate({ where: travelWhere, _sum: { amount: true } }))._sum.amount || 0);
    return {
      general,
      artist,
      travel,
      totals: {
        general: generalTotal,
        artist: artistTotal,
        travel: travelTotal,
        total: generalTotal + artistTotal + travelTotal,
      },
    };
  },
  getProfitLossReport: async (from?: Date, to?: Date) => {
    const revenueData = await reportService.getRevenueReport(from, to);
    const expenseData = await reportService.getExpenseReport(from, to);
    const profit = revenueData.total - expenseData.totals.total;
    return {
      revenue: revenueData.total,
      expenses: expenseData.totals.total,
      profit,
      details: {
        invoices: revenueData.invoices,
        expenses: [...expenseData.general, ...expenseData.artist, ...expenseData.travel],
      },
    };
  },
  getTopRevenueClients: async (limit = 5, from?: Date, to?: Date) => {
    const where: any = {};
    if (from) where.issueDate = { gte: from };
    if (to) where.issueDate = { ...where.issueDate, lte: to };

    const groups = await prisma.invoice.groupBy({
      by: ['clientId'],
      where,
      _sum: { totalAmount: true },
      _count: { id: true },
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: limit,
    });

    const clientIds = groups.map((item) => item.clientId);
    const clients = await prisma.client.findMany({ where: { id: { in: clientIds } } });

    return groups.map((group) => ({
      client: clients.find((client) => client.id === group.clientId) || { id: group.clientId, name: 'Unknown' },
      totalAmount: Number(group._sum.totalAmount || 0),
      invoiceCount: group._count.id,
    }));
  },
  getTopArtists: async (limit = 5) => {
    const groups = await prisma.artistEarning.groupBy({
      by: ['artistId'],
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: limit,
    });

    const artistIds = groups.map((item) => item.artistId);
    const artists = await prisma.artist.findMany({ where: { id: { in: artistIds } } });

    return groups.map((group) => ({
      artist: artists.find((artist) => artist.id === group.artistId) || { id: group.artistId, name: 'Unknown' },
      totalEarnings: Number(group._sum.amount || 0),
      paymentCount: group._count.id,
    }));
  },
  getTopServices: async (limit = 5) => {
    const groups = await prisma.invoiceItem.groupBy({
      by: ['serviceId'],
      where: { serviceId: { not: null } },
      _sum: { total: true },
      _count: { id: true },
      orderBy: { _sum: { total: 'desc' } },
      take: limit,
    });

    const serviceIds = groups.map((item) => item.serviceId as string);
    const services = await prisma.service.findMany({ where: { id: { in: serviceIds } } });

    return groups.map((group) => ({
      service: services.find((service) => service.id === group.serviceId) || { id: group.serviceId as string, name: 'Unknown' },
      totalRevenue: Number(group._sum.total || 0),
      usageCount: group._count.id,
    }));
  },
  getCustomerSegmentSummary: async () => {
    const segments = await prisma.client.groupBy({
      by: ['segment'],
      _count: { id: true },
    });
    return segments.map((segment) => ({
      segment: segment.segment || 'Unsegmented',
      count: segment._count.id,
    }));
  },
  getRetentionMetrics: async () => {
    const totalClients = await prisma.client.count();
    const repeatClients = await prisma.client.count({ where: { repeatCount: { gt: 1 } } });
    const topRepeaters = await prisma.client.findMany({ where: { repeatCount: { gt: 0 } }, orderBy: { repeatCount: 'desc' }, take: 5 });
    return {
      totalClients,
      repeatClients,
      retentionRate: totalClients > 0 ? Math.round((repeatClients / totalClients) * 100) : 0,
      averageRepeatCount: totalClients > 0 ? Number((await prisma.client.aggregate({ _avg: { repeatCount: true } }))._avg.repeatCount || 0).toFixed(1) : '0.0',
      topRepeaters,
    };
  },
  getUpcomingBirthdays: async (days = 30) => {
    const clients = await prisma.client.findMany({ where: { birthDate: { not: null } } });
    return clients
      .map((client) => ({
        client,
        birthDate: client.birthDate as Date,
        daysUntil: daysUntil(client.birthDate as Date),
      }))
      .filter((item) => item.daysUntil >= 0 && item.daysUntil <= days)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  },
  getUpcomingAnniversaries: async (days = 30) => {
    const clients = await prisma.client.findMany({ where: { anniversaryDate: { not: null } } });
    return clients
      .map((client) => ({
        client,
        anniversaryDate: client.anniversaryDate as Date,
        daysUntil: daysUntil(client.anniversaryDate as Date),
      }))
      .filter((item) => item.daysUntil >= 0 && item.daysUntil <= days)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  },
  getCampaignTemplates: async () => {
    const templates = await prisma.campaignTemplate.findMany({ where: { isActive: true }, orderBy: { createdAt: 'desc' } });
    if (templates.length > 0) {
      return templates;
    }
    return [
      {
        id: 'festival-1',
        name: 'Diwali Glam Offer',
        category: 'Festival',
        subject: 'Shine this Diwali with our signature makeup look',
        body: 'Celebrate the festival of lights with 15% off on bridal and party makeup. Book before the end of October and receive a free touch-up kit!',
        channel: 'WHATSAPP',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'festival-2',
        name: 'Wedding Season VIP Invite',
        category: 'Festival',
        subject: 'Exclusive wedding season beauty offers for returning clients',
        body: 'As one of our valued clients, enjoy a complimentary consultation and a special discount on bridal packages. Limited slots available.',
        channel: 'WHATSAPP',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'festival-3',
        name: 'New Year Glow Campaign',
        category: 'Festival',
        subject: 'Start the year glowing — special packages for loyal customers',
        body: 'Kick off a beautiful new year with curated makeup looks and skincare add-ons. Book now for a personal makeover session.',
        channel: 'WHATSAPP',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  },
  exportReport: async (type: string, from?: Date, to?: Date) => {
    const report = await (type === 'profit-loss'
      ? reportService.getProfitLossReport(from, to)
      : type === 'expenses'
      ? reportService.getExpenseReport(from, to)
      : reportService.getRevenueReport(from, to));

    const buffer = await generatePdfBuffer((doc: any) => {
      doc.fontSize(18).text(`Report: ${type}`, { underline: true });
      doc.moveDown();
      if ('profit' in report) {
        doc.fontSize(12).text(`Revenue: ${formatCurrency(report.revenue)}`);
        doc.text(`Expenses: ${formatCurrency(report.expenses)}`);
        doc.text(`Profit: ${formatCurrency(report.profit)}`);
      } else if ('totals' in report) {
        doc.fontSize(12).text(`General: ${formatCurrency(report.totals.general)}`);
        doc.text(`Artist: ${formatCurrency(report.totals.artist)}`);
        doc.text(`Travel: ${formatCurrency(report.totals.travel)}`);
        doc.text(`Total: ${formatCurrency(report.totals.total)}`);
      } else {
        doc.fontSize(12).text(`Total Revenue: ${formatCurrency(report.total)}`);
      }
      doc.moveDown();
      doc.fontSize(14).text('Generated on ' + new Date().toLocaleString());
    });
    return buffer;
  },
};
