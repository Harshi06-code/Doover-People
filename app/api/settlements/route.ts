import { NextRequest, NextResponse } from 'next/server';
import { settlementSchema } from '@/lib/validators';
import { settlementService } from '@/server/services/settlement-service';

export async function GET() {
  const settlements = await settlementService.getAll();
  return NextResponse.json(settlements);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = settlementSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const settlement = await settlementService.create(result.data);
  return NextResponse.json(settlement, { status: 201 });
}
