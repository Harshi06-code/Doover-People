import { NextRequest, NextResponse } from 'next/server';
import reminderService from '@/server/services/reminder-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body.type === 'tomorrowMorning') return NextResponse.json(await reminderService.sendTomorrowMorning());
  if (body.type === 'tomorrowEvening') return NextResponse.json(await reminderService.sendTomorrowEvening());
  if (body.type === 'sameDay') return NextResponse.json(await reminderService.sendSameDayReminders());
  if (body.type === 'birthday') return NextResponse.json(await reminderService.sendBirthdayReminders());
  if (body.type === 'anniversary') return NextResponse.json(await reminderService.sendAnniversaryReminders());
  if (body.type === 'festivalCampaign' && body.templateName)
    return NextResponse.json(await reminderService.sendFestivalCampaign(body.templateName));
  return NextResponse.json({ error: 'Unknown reminder type' }, { status: 400 });
}
