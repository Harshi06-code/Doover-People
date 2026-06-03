import { NextRequest, NextResponse } from 'next/server';
import { reportService } from '@/server/services/report-service';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const type = url.searchParams.get('type') || 'profit-loss';
  const from = url.searchParams.get('from') ? new Date(url.searchParams.get('from')!) : undefined;
  const to = url.searchParams.get('to') ? new Date(url.searchParams.get('to')!) : undefined;
  const buffer = await reportService.exportReport(type, from, to);
  return new Response(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${type}.pdf"`,
    },
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const from = body.from ? new Date(body.from) : undefined;
  const to = body.to ? new Date(body.to) : undefined;
  const buffer = await reportService.exportReport(body.type || 'profit-loss', from, to);
  return new Response(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${body.type || 'report'}.pdf"`,
    },
  });
}
