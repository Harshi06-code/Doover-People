import { NextRequest, NextResponse } from 'next/server';
import { artistSchema } from '@/lib/validators';
import { artistService } from '@/server/services/artist-service';

export async function GET() {
  const artists = await artistService.getAll();
  return NextResponse.json(artists);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = artistSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const artist = await artistService.create(result.data);
    return NextResponse.json(artist, { status: 201 });
  } catch (err: any) {
    // Prisma unique constraint error
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Artist with this email already exists' }, { status: 409 });
    }
    console.error('Artist creation failed', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
