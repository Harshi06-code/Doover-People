import cron from 'node-cron';
import { whatsappService } from './whatsapp-service';
import { prisma } from '@/lib/prisma';

function normalizeMonthDay(date: Date) {
  return `${date.getMonth() + 1}-${date.getDate()}`;
}

function daysUntil(date: Date) {
  const today = new Date();
  const target = new Date(today.getFullYear(), date.getMonth(), date.getDate());
  if (target < today) target.setFullYear(target.getFullYear() + 1);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const reminderService = {
  scheduleDailyChecks: () => {
    cron.schedule('0 6 * * *', async () => await reminderService.sendTomorrowMorning());
    cron.schedule('0 18 * * *', async () => await reminderService.sendTomorrowEvening());
    cron.schedule('0 * * * *', async () => await reminderService.sendSameDayReminders());
    cron.schedule('0 7 * * *', async () => await reminderService.sendBirthdayReminders());
    cron.schedule('0 7 * * *', async () => await reminderService.sendAnniversaryReminders());
  },
  sendTomorrowMorning: async () => {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    const bookings = await prisma.booking.findMany({ where: { eventDate: start }, include: { client: true } });
    for (const b of bookings) {
      await whatsappService.sendMessage(b.client?.mobileNumber || '', `Reminder: You have booking tomorrow morning (${b.id})`);
    }
    return { count: bookings.length };
  },
  sendTomorrowEvening: async () => {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    const bookings = await prisma.booking.findMany({ where: { eventDate: start }, include: { client: true } });
    for (const b of bookings) {
      await whatsappService.sendMessage(b.client?.mobileNumber || b.clientId || '', `Reminder: You have booking tomorrow evening (${b.id})`);
    }
    return { count: bookings.length };
  },
  sendSameDayReminders: async () => {
    const today = new Date();
    const bookings = await prisma.booking.findMany({ where: { eventDate: today }, include: { client: true } });
    for (const b of bookings) {
      await whatsappService.sendMessage(b.client?.mobileNumber || b.clientId || '', `Reminder: Your booking is today (${b.id})`);
    }
    return { count: bookings.length };
  },
  sendBirthdayReminders: async () => {
    const clients = await prisma.client.findMany({ where: { birthDate: { not: null } } });
    const todayKey = normalizeMonthDay(new Date());
    const birthdayClients = clients.filter((client) => normalizeMonthDay(client.birthDate as Date) === todayKey);
    for (const client of birthdayClients) {
      await whatsappService.sendMessage(
        client.whatsappNumber || client.mobileNumber || '',
        `Happy birthday ${client.name}! Book your next appointment with us and enjoy an exclusive loyalty offer.`
      );
    }
    return { count: birthdayClients.length };
  },
  sendAnniversaryReminders: async () => {
    const clients = await prisma.client.findMany({ where: { anniversaryDate: { not: null } } });
    const todayKey = normalizeMonthDay(new Date());
    const anniversaryClients = clients.filter((client) => normalizeMonthDay(client.anniversaryDate as Date) === todayKey);
    for (const client of anniversaryClients) {
      await whatsappService.sendMessage(
        client.whatsappNumber || client.mobileNumber || '',
        `Happy anniversary ${client.name}! Celebrate with our special makeover packages curated just for you.`
      );
    }
    return { count: anniversaryClients.length };
  },
  sendFestivalCampaign: async (templateName: string) => {
    const template = await prisma.campaignTemplate.findFirst({ where: { name: templateName, isActive: true } });
    if (!template) {
      return { error: 'Campaign template not found' };
    }
    const clients = await prisma.client.findMany({ where: { whatsappNumber: { not: null } } });
    for (const client of clients) {
      await whatsappService.sendMessage(client.whatsappNumber || client.mobileNumber || '', `${template.subject}

${template.body}`);
    }
    return { sent: clients.length, template: template.name };
  },
};

export default reminderService;
