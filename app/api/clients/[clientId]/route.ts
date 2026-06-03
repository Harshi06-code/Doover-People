import { NextRequest, NextResponse } from 'next/server';
import { clientSchema } from '@/lib/validators';
import { clientService } from '@/server/services/client-service';

export async function GET(req: NextRequest, { params }: { params: { clientId: string } }) {
  const client = await clientService.getById(params.clientId);
  if (!client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 });
  }
  return NextResponse.json(client);
}

export async function PATCH(req: NextRequest, { params }: { params: { clientId: string } }) {
  const body = await req.json();
  const result = clientSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }
  const client = await clientService.update(params.clientId, result.data);
  return NextResponse.json(client);
}

export async function DELETE(req: NextRequest, { params }: { params: { clientId: string } }) {
  await clientService.delete(params.clientId);
  return NextResponse.json({ success: true });
}
