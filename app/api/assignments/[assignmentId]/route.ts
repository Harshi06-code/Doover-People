import { NextRequest, NextResponse } from 'next/server';
import { assignmentUpdateSchema } from '@/lib/validators';
import { assignmentService } from '@/server/services/assignment-service';

export async function GET(req: NextRequest, { params }: { params: { assignmentId: string } }) {
  const assignment = await assignmentService.getById(params.assignmentId);
  return NextResponse.json(assignment);
}

export async function PATCH(req: NextRequest, { params }: { params: { assignmentId: string } }) {
  const body = await req.json();
  const result = assignmentUpdateSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const assignment = await assignmentService.update(params.assignmentId, result.data);
  return NextResponse.json(assignment);
}
