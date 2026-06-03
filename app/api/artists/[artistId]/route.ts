import { NextRequest, NextResponse } from 'next/server';
import { artistSchema } from '@/lib/validators';
import { artistService } from '@/server/services/artist-service';

export async function GET(req: NextRequest, { params }: { params: { artistId: string } }) {
  const artist = await artistService.getById(params.artistId);
  return NextResponse.json(artist);
}

export async function PATCH(req: NextRequest, { params }: { params: { artistId: string } }) {
  const body = await req.json();
  const result = artistSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const artist = await artistService.update(params.artistId, result.data);
  return NextResponse.json(artist);
}

export async function DELETE(req: NextRequest, { params }: { params: { artistId: string } }) {
  await artistService.delete(params.artistId);
  return NextResponse.json({ success: true });
}
