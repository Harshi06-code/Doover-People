import { NextRequest, NextResponse } from 'next/server';
import { assignmentSchema } from '@/lib/validators';
import { assignmentService } from '@/server/services/assignment-service';

export async function GET(req: NextRequest) {
  const artistId = req.nextUrl.searchParams.get('artistId') ?? undefined;
  const assignments = await assignmentService.getAll(artistId ?? undefined);
  return NextResponse.json(assignments);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = assignmentSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const assignment = await assignmentService.create(result.data);
  return NextResponse.json(assignment, { status: 201 });
}
