import { NextRequest, NextResponse } from 'next/server';
import { submissionSchema } from '@/lib/validators';
import { assignmentService } from '@/server/services/assignment-service';

export async function POST(req: NextRequest, { params }: { params: { assignmentId: string } }) {
  const body = await req.json();
  const result = submissionSchema.safeParse({ assignmentId: params.assignmentId, ...body });
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const assignment = await assignmentService.submitWork(params.assignmentId, result.data);
  return NextResponse.json(assignment);
}
