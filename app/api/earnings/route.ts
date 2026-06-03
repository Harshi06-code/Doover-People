import { NextRequest, NextResponse } from 'next/server';
import { earningService } from '@/server/services/earning-service';

export async function GET(req: NextRequest) {
  const artistId = req.nextUrl.searchParams.get('artistId') ?? undefined;
  const earnings = await earningService.getAll(artistId ?? undefined);
  return NextResponse.json(earnings);
}
