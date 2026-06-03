import { NextRequest, NextResponse } from 'next/server';
import { termsSchema } from '@/lib/validators';
import { termsService } from '@/server/services/terms-service';

export async function GET() {
  const terms = await termsService.getLatest();
  return NextResponse.json(terms ?? { content: '' });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const result = termsSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const terms = await termsService.update(result.data.content);
  return NextResponse.json(terms);
}
