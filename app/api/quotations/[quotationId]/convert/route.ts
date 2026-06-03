import { NextResponse } from 'next/server';
import { quotationService } from '@/server/services/quotation-service';

export async function POST(_: Request, { params }: { params: { quotationId: string } }) {
  const booking = await quotationService.convertToBooking(params.quotationId);
  return NextResponse.json(booking, { status: 201 });
}
