import { NextRequest, NextResponse } from 'next/server';
import { reportService } from '@/server/services/report-service';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  const report = await reportService.getProfitLossReport(from ? new Date(from) : undefined, to ? new Date(to) : undefined);
  return NextResponse.json(report);
}
