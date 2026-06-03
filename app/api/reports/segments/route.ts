import { NextResponse } from 'next/server';
import { reportService } from '@/server/services/report-service';

export async function GET() {
  const report = await reportService.getCustomerSegmentSummary();
  return NextResponse.json(report);
}
