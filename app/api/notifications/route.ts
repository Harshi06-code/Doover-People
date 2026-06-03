import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/server/services/notification-service';

export async function GET() {
  const items = await notificationService.list();
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const n = await notificationService.create(body.type || 'generic', body.content || '', body.referenceId || undefined);
  return NextResponse.json(n, { status: 201 });
}
