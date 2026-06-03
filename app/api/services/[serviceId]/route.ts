import { NextRequest, NextResponse } from 'next/server';
import { serviceSchema } from '@/lib/validators';
import { serviceService } from '@/server/services/service-service';

export async function GET(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const service = await serviceService.getById(params.serviceId);
  if (!service) {
    return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  }
  return NextResponse.json(service);
}

export async function PATCH(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const body = await req.json();
  const result = serviceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const service = await serviceService.update(params.serviceId, result.data);
  return NextResponse.json(service);
}

export async function DELETE(req: NextRequest, { params }: { params: { serviceId: string } }) {
  await serviceService.delete(params.serviceId);
  return NextResponse.json({ success: true });
}
