import { NextRequest, NextResponse } from 'next/server';
import { quotationSchema } from '@/lib/validators';
import { quotationService } from '@/server/services/quotation-service';

export async function GET(_: NextRequest, { params }: { params: { quotationId: string } }) {
  const quotation = await quotationService.getById(params.quotationId);
  if (!quotation) {
    return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
  }
  return NextResponse.json(quotation);
}

export async function PATCH(req: NextRequest, { params }: { params: { quotationId: string } }) {
  const body = await req.json();
  const result = quotationSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const quotation = await quotationService.update(params.quotationId, result.data);
  return NextResponse.json(quotation);
}

export async function DELETE(_: NextRequest, { params }: { params: { quotationId: string } }) {
  await quotationService.delete(params.quotationId);
  return NextResponse.json({ success: true });
}
