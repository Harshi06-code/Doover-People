import { NextRequest, NextResponse } from 'next/server';
import { paymentSchema } from '@/lib/validators';
import { paymentService } from '@/server/services/payment-service';

export async function GET() {
  const payments = await paymentService.getAll();
  return NextResponse.json(payments);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = paymentSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const payment = await paymentService.create(result.data);
  return NextResponse.json(payment, { status: 201 });
}
