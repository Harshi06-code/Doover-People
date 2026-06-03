import { NextRequest, NextResponse } from 'next/server';
import { bookingSchema } from '@/lib/validators';
import { bookingService } from '@/server/services/booking-service';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('q') ?? undefined;
  const locationType = req.nextUrl.searchParams.get('locationType') ?? undefined;
  const pickupStatus = req.nextUrl.searchParams.get('pickupStatus') ?? undefined;
  const bookings = await bookingService.getAll(search, locationType, pickupStatus);
  return NextResponse.json(bookings);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = bookingSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const booking = await bookingService.create(result.data);
  return NextResponse.json(booking, { status: 201 });
}
