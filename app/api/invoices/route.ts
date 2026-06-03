import { NextRequest, NextResponse } from 'next/server';
import { invoiceSchema } from '@/lib/validators';
import { invoiceService } from '@/server/services/invoice-service';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('q') ?? undefined;
  const invoices = await invoiceService.getAll(search);
  return NextResponse.json(invoices);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = invoiceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const invoice = await invoiceService.create(result.data);
  return NextResponse.json(invoice, { status: 201 });
}
