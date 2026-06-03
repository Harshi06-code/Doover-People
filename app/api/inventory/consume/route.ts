import { NextRequest, NextResponse } from 'next/server';
import { inventoryService } from '@/server/services/inventory-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await inventoryService.consume(body.itemId, Number(body.quantity), body.bookingId, body.notes);
  return NextResponse.json(result, { status: 201 });
}
