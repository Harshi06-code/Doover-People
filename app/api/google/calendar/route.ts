import { NextRequest, NextResponse } from 'next/server';
import { googleCalendarService } from '@/server/services/google-calendar-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const event = await googleCalendarService.createEvent(body.calendarId || 'primary', body.event);
  return NextResponse.json(event, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const ev = await googleCalendarService.updateEvent(body.calendarId || 'primary', body.eventId, body.event);
  return NextResponse.json(ev);
}

export async function DELETE(req: NextRequest) {
  const body = await req.json();
  const res = await googleCalendarService.deleteEvent(body.calendarId || 'primary', body.eventId);
  return NextResponse.json(res);
}
