import { NextRequest, NextResponse } from 'next/server';
import { expenseService } from '@/server/services/expense-service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const expense = await expenseService.createArtistExpense(body);
  return NextResponse.json(expense, { status: 201 });
}
