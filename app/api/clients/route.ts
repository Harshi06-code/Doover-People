import { NextRequest, NextResponse } from 'next/server';
import { clientSchema } from '@/lib/validators';
import { clientService } from '@/server/services/client-service';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('q') ?? undefined;
  const clients = await clientService.getAll(search);
  return NextResponse.json(clients);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log('POST /api/clients body:', JSON.stringify(body));

    const result = clientSchema.safeParse(body);

    if (!result.success) {
      console.log('Client validation failed:', result.error.flatten());
      return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
    }

    const client = await clientService.create(result.data);
    return NextResponse.json(client, { status: 201 });
  } catch (err: any) {
    console.error('Error in POST /api/clients:', err);
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
