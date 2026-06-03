import { NextResponse } from 'next/server';
import { reportService } from '@/server/services/report-service';

export async function GET() {
  const templates = await reportService.getCampaignTemplates();
  return NextResponse.json(templates);
}
