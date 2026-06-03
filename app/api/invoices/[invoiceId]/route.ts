import { NextRequest, NextResponse } from 'next/server';
import { invoiceSchema } from '@/lib/validators';
import { invoiceService } from '@/server/services/invoice-service';

export async function GET(_: NextRequest, { params }: { params: { invoiceId: string } }) {
  const invoice = await invoiceService.getById(params.invoiceId);
  if (!invoice) {
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  }
  return NextResponse.json(invoice);
}

export async function PATCH(req: NextRequest, { params }: { params: { invoiceId: string } }) {
  const body = await req.json();
  const result = invoiceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const invoice = await invoiceService.update(params.invoiceId, result.data);
  return NextResponse.json(invoice);
}

export async function DELETE(_: NextRequest, { params }: { params: { invoiceId: string } }) {
  await invoiceService.delete(params.invoiceId);
  return NextResponse.json({ success: true });
}
