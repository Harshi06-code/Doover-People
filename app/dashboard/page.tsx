import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getSession } from '@/lib/auth';
import { reportService } from '@/server/services/report-service';

export default async function DashboardPage() {
  const session = await getSession();
  const metrics = await reportService.getDashboardMetrics();

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Hello,</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-900">{session?.user?.name ?? 'Guest'}</h2>
                <p className="text-sm text-slate-500">Role: {session?.user?.role ?? 'ADMIN'}</p>
              </div>
              <Badge variant="default">Live</Badge>
            </div>
          </Card>
          <Card>
            <h3 className="text-lg font-semibold text-slate-900">Quick actions</h3>
            <div className="mt-4 grid gap-3">
              <div className="rounded-3xl bg-brand-50 p-4 text-slate-700">Create a new expense or inventory purchase.</div>
              <div className="rounded-3xl bg-brand-50 p-4 text-slate-700">Track product usage against bookings.</div>
              <div className="rounded-3xl bg-brand-50 p-4 text-slate-700">Export profit & loss reports to PDF.</div>
            </div>
          </Card>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <p className="text-sm text-slate-500">Today's Bookings</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.todayBookings}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Monthly Revenue</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">₹{metrics.monthlyRevenue.toFixed(2)}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Repeat Customers</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.repeatCustomers}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Retention Rate</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.retentionRate}%</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Upcoming Birthdays</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.upcomingBirthdays}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Upcoming Anniversaries</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.upcomingAnniversaries}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Low Stock Items</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.lowInventoryCount}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Total Clients</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.totalClients}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Total Artists</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{metrics.totalArtists}</p>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
