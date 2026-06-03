import { NextRequest, NextResponse } from 'next/server';
import { inventoryService } from '@/server/services/inventory-service';

export async function GET() {
  const items = await inventoryService.getAll();
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const item = await inventoryService.create(body);
  return NextResponse.json(item, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const item = await inventoryService.update(body.id, body);
  return NextResponse.json(item);
}
