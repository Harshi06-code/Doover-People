import { NextRequest, NextResponse } from 'next/server';
import { quotationSchema } from '@/lib/validators';
import { quotationService } from '@/server/services/quotation-service';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('q') ?? undefined;
  const quotations = await quotationService.getAll(search);
  return NextResponse.json(quotations);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = quotationSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const quotation = await quotationService.create(result.data);
  return NextResponse.json(quotation, { status: 201 });
}
