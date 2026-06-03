import { NextRequest, NextResponse } from 'next/server';
import { settlementService } from '@/server/services/settlement-service';

export async function PATCH(req: NextRequest, { params }: { params: { settlementId: string } }) {
  const body = await req.json();
  const settlement = await settlementService.update(params.settlementId, body);
  return NextResponse.json(settlement);
}
