import { NextRequest, NextResponse } from 'next/server';
import { invoiceService } from '@/server/services/invoice-service';
import { razorpayService } from '@/server/services/razorpay-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const invoice = await invoiceService.getById(body.invoiceId);
  if (!invoice) {
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  }
  const link = await razorpayService.createPaymentLink(invoice);
  return NextResponse.json(link, { status: 201 });
}
