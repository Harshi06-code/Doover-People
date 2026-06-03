import { NextResponse } from 'next/server';
import { reportService } from '@/server/services/report-service';

export async function GET() {
  const data = await reportService.getDashboardMetrics();
  return NextResponse.json(data);
}
