import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  // Basic owner summary: bookings, revenue, payments, expenses (stub), artist earnings
  const bookings = await prisma.booking.count();
  const revenue = await prisma.invoice.aggregate({ _sum: { totalAmount: true } });
  const payments = await prisma.payment.aggregate({ _sum: { amount: true } });
  const earnings = await prisma.artistEarning.aggregate({ _sum: { amount: true } });
  return NextResponse.json({ bookings, revenue: revenue._sum.totalAmount || 0, payments: payments._sum.amount || 0, earnings: earnings._sum.amount || 0 });
}
