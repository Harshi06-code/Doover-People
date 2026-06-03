import { NextRequest, NextResponse } from 'next/server';
import { expenseService } from '@/server/services/expense-service';

export async function GET() {
  const expenses = await expenseService.getExpenses();
  return NextResponse.json(expenses);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const expense = await expenseService.createExpense(body);
  return NextResponse.json(expense, { status: 201 });
}
