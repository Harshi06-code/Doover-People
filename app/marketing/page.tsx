import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { reportService } from '@/server/services/report-service';

export default async function MarketingPage() {
  const retention = await reportService.getRetentionMetrics();
  const segments = await reportService.getCustomerSegmentSummary();
  const templates = await reportService.getCampaignTemplates();
  const upcomingBirthdays = await reportService.getUpcomingBirthdays(30);
  const upcomingAnniversaries = await reportService.getUpcomingAnniversaries(30);

  return (
    <AppShell>
      <div className="space-y-6">
        <Card>
          <div className="flex flex-col gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Marketing</h1>
              <p className="mt-2 text-sm text-slate-500">Customer retention, segmentation, reminders, and festival campaign templates.</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <p className="text-sm text-slate-500">Repeat customers</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{retention.repeatClients}</p>
            <p className="mt-2 text-sm text-slate-500">Retention rate: {retention.retentionRate}%</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Average repeat bookings</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{retention.averageRepeatCount}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Segments tracked</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{segments.length}</p>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Upcoming birthdays</h2>
            <p className="mt-2 text-sm text-slate-500">Next 30 days</p>
            <div className="mt-4 space-y-2">
              {upcomingBirthdays.length === 0 ? (
                <p className="text-sm text-slate-500">No birthdays scheduled soon.</p>
              ) : (
                upcomingBirthdays.slice(0, 5).map((item) => (
                  <div key={item.client.id} className="rounded-3xl bg-slate-50 p-3">
                    <p className="text-sm font-medium text-slate-900">{item.client.name}</p>
                    <p className="text-sm text-slate-500">In {item.daysUntil} days</p>
                  </div>
                ))
              )}
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Upcoming anniversaries</h2>
            <p className="mt-2 text-sm text-slate-500">Next 30 days</p>
            <div className="mt-4 space-y-2">
              {upcomingAnniversaries.length === 0 ? (
                <p className="text-sm text-slate-500">No anniversaries scheduled soon.</p>
              ) : (
                upcomingAnniversaries.slice(0, 5).map((item) => (
                  <div key={item.client.id} className="rounded-3xl bg-slate-50 p-3">
                    <p className="text-sm font-medium text-slate-900">{item.client.name}</p>
                    <p className="text-sm text-slate-500">In {item.daysUntil} days</p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Customer segments</h2>
              <p className="mt-2 text-sm text-slate-500">Breakdown by assigned segment labels.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {segments.map((segment) => (
              <div key={segment.segment} className="rounded-3xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">{segment.segment}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{segment.count}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Festival campaign templates</h2>
            <p className="mt-2 text-sm text-slate-500">Ready-to-use WhatsApp campaigns for festivals and special events.</p>
          </div>
          <div className="mt-4 space-y-3">
            {templates.map((template) => (
              <div key={template.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">{template.name}</p>
                <p className="mt-1 text-sm text-slate-600">{template.subject}</p>
                <p className="mt-2 text-sm text-slate-500">{template.body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
