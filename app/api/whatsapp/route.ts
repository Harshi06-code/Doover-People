import { NextRequest, NextResponse } from 'next/server';
import { whatsappService } from '@/server/services/whatsapp-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await whatsappService.sendMessage(body.to, body.message);
  return NextResponse.json(res, { status: 201 });
}
