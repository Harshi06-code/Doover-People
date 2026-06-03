import { NextRequest, NextResponse } from 'next/server';
import { serviceSchema } from '@/lib/validators';
import { serviceService } from '@/server/services/service-service';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('q') ?? undefined;
  const services = await serviceService.getAll(search);
  return NextResponse.json(services);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = serviceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const service = await serviceService.create(result.data);
  return NextResponse.json(service, { status: 201 });
}
