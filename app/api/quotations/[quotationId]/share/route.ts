import { NextResponse } from 'next/server';
import { quotationService } from '@/server/services/quotation-service';

export async function POST(_: Request, { params }: { params: { quotationId: string } }) {
  const quotation = await quotationService.markSent(params.quotationId);
  return NextResponse.json(quotation);
}
