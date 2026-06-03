import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { expenseService } from '@/server/services/expense-service';

export default async function ExpensesPage() {
  const [expenses, artistExpenses, travelExpenses] = await Promise.all([
    expenseService.getExpenses(),
    expenseService.getArtistExpenses(),
    expenseService.getTravelExpenses(),
  ]);

  const records = [...expenses.slice(0, 3), ...artistExpenses.slice(0, 3), ...travelExpenses.slice(0, 3)] as Array<any>;

  return (
    <AppShell>
      <div className="space-y-6">
        <Card>
          <h1 className="text-2xl font-semibold text-slate-900">Expenses</h1>
          <p className="mt-2 text-sm text-slate-500">Manage general, artist, and travel expenses from a central view.</p>
        </Card>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <p className="text-sm text-slate-500">General expenses</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{expenses.length}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Artist expenses</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{artistExpenses.length}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Travel expenses</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{travelExpenses.length}</p>
          </Card>
        </div>
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Recent Expense Records</h2>
          <div className="mt-4 grid gap-4">
            {records.map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">{item.category ?? item.description ?? 'Expense record'}</p>
                <p className="text-sm text-slate-500">Amount: ₹{Number(item.amount).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
