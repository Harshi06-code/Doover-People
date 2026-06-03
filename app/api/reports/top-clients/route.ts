import { NextRequest, NextResponse } from 'next/server';
import { reportService } from '@/server/services/report-service';

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get('limit') || '5');
  const report = await reportService.getTopRevenueClients(limit);
  return NextResponse.json(report);
}
