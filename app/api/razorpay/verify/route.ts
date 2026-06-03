import { NextRequest, NextResponse } from 'next/server';
import { paymentService } from '@/server/services/payment-service';
import { razorpayService } from '@/server/services/razorpay-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { paymentId, invoiceId } = body;
  if (!paymentId || !invoiceId) {
    return NextResponse.json({ error: 'paymentId and invoiceId are required' }, { status: 400 });
  }
  const result = await razorpayService.verifyPayment(paymentId);
  if (!result || (result.status !== 'captured' && result.status !== 'COMPLETED')) {
    return NextResponse.json({ error: 'Payment could not be verified' }, { status: 400 });
  }

  const paymentRecord = await paymentService.create({
    invoiceId,
    method: 'RAZORPAY',
    amount: Number(result.amount) / 100 || 0,
    status: 'COMPLETED',
    reference: paymentId,
    razorpayPaymentId: paymentId,
  });

  return NextResponse.json(paymentRecord, { status: 201 });
}
