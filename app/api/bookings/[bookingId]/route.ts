import { NextRequest, NextResponse } from 'next/server';
import { bookingSchema } from '@/lib/validators';
import { bookingService } from '@/server/services/booking-service';

export async function GET(req: NextRequest, { params }: { params: { bookingId: string } }) {
  const booking = await bookingService.getById(params.bookingId);
  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  }
  return NextResponse.json(booking);
}

export async function PATCH(req: NextRequest, { params }: { params: { bookingId: string } }) {
  const body = await req.json();
  const result = bookingSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const updated = await bookingService.update(params.bookingId, result.data);
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: { bookingId: string } }) {
  await bookingService.delete(params.bookingId);
  return NextResponse.json({ success: true });
}
