import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { reportService } from '@/server/services/report-service';

export default async function ReportsPage() {
  const profitLoss = await reportService.getProfitLossReport();
  const expenseSummary = await reportService.getExpenseReport();
  const revenueSummary = await reportService.getRevenueReport();
  const topClients = await reportService.getTopRevenueClients();
  const topArtists = await reportService.getTopArtists();
  const topServices = await reportService.getTopServices();
  const segments = await reportService.getCustomerSegmentSummary();

  return (
    <AppShell>
      <div className="space-y-6">
        <Card>
          <div className="flex flex-col gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
              <p className="mt-2 text-sm text-slate-500">Revenue, expense, profit & loss, and customer analytics for final phase reporting.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="/api/reports/export?type=profit-loss" target="_blank" rel="noreferrer" className="rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                Export Profit & Loss PDF
              </a>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <p className="text-sm text-slate-500">Revenue</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">₹{Number(revenueSummary.total).toFixed(2)}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Total Expenses</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">₹{Number(expenseSummary.totals.total).toFixed(2)}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Net Profit</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">₹{Number(profitLoss.profit).toFixed(2)}</p>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Top Clients</h2>
            <p className="mt-2 text-sm text-slate-500">Highest revenue-generating clients.</p>
            <div className="mt-4 space-y-3">
              {topClients.map((item) => (
                <div key={item.client.id} className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm font-medium text-slate-900">{item.client.name}</p>
                  <p className="text-sm text-slate-500">Revenue: ₹{item.totalAmount.toFixed(2)} · Invoices: {item.invoiceCount}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Top Artists</h2>
            <p className="mt-2 text-sm text-slate-500">Artists with the highest earnings.</p>
            <div className="mt-4 space-y-3">
              {topArtists.map((item) => (
                <div key={item.artist.id} className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm font-medium text-slate-900">{item.artist.name}</p>
                  <p className="text-sm text-slate-500">Earnings: ₹{item.totalEarnings.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Top Services</h2>
            <p className="mt-2 text-sm text-slate-500">Most revenue-generating services.</p>
            <div className="mt-4 space-y-3">
              {topServices.map((item) => (
                <div key={item.service.id} className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm font-medium text-slate-900">{item.service.name}</p>
                  <p className="text-sm text-slate-500">Revenue: ₹{item.totalRevenue.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Customer Segments</h2>
            <p className="mt-2 text-sm text-slate-500">Segment distribution across clients.</p>
            <div className="mt-4 space-y-3">
              {segments.map((segment) => (
                <div key={segment.segment} className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm font-medium text-slate-900">{segment.segment}</p>
                  <p className="text-sm text-slate-500">Clients: {segment.count}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Revenue Details</h2>
            <p className="mt-2 text-sm text-slate-500">Invoices: {revenueSummary.invoices.length}</p>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Expense Breakdown</h2>
            <p className="mt-2 text-sm text-slate-500">General: ₹{Number(expenseSummary.totals.general).toFixed(2)}</p>
            <p className="mt-2 text-sm text-slate-500">Artist: ₹{Number(expenseSummary.totals.artist).toFixed(2)}</p>
            <p className="mt-2 text-sm text-slate-500">Travel: ₹{Number(expenseSummary.totals.travel).toFixed(2)}</p>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
