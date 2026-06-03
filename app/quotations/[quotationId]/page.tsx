import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { quotationService } from '@/server/services/quotation-service';
import { QuotationActions } from '@/components/quotations/quotation-actions';

interface Props {
  params: { quotationId: string };
}

export default async function QuotationDetailPage({ params }: Props) {
  const quotation = await quotationService.getById(params.quotationId);
  if (!quotation) {
    return (
      <AppShell>
        <div className="text-center text-slate-700">Quotation not found.</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Quotation</h1>
            <p className="text-sm text-slate-500">Quotation details and actions for client follow-up.</p>
          </div>
          <QuotationActions quotationId={quotation.id} />
        </div>
        <Card>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div className="text-sm text-slate-600">Quotation ID</div>
              <div className="text-lg font-semibold text-slate-900">{quotation.id}</div>
              <div className="text-sm text-slate-600">Status</div>
              <div className="text-lg text-slate-900">{quotation.status}</div>
              <div className="text-sm text-slate-600">Issue Date</div>
              <div className="text-lg text-slate-900">{new Date(quotation.issueDate).toLocaleDateString()}</div>
              <div className="text-sm text-slate-600">Event Date</div>
              <div className="text-lg text-slate-900">{new Date(quotation.eventDate).toLocaleDateString()}</div>
              {quotation.validUntil && (
                <>
                  <div className="text-sm text-slate-600">Valid Until</div>
                  <div className="text-lg text-slate-900">{new Date(quotation.validUntil).toLocaleDateString()}</div>
                </>
              )}
            </div>
            <div className="space-y-3">
              <div className="text-sm text-slate-600">Client</div>
              <div className="text-lg font-semibold text-slate-900">{quotation.client.name}</div>
              {quotation.client.email && <div className="text-sm text-slate-700">{quotation.client.email}</div>}
              {quotation.client.mobileNumber && <div className="text-sm text-slate-700">{quotation.client.mobileNumber}</div>}
            </div>
          </div>
        </Card>
        <Card>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Line Items</h2>
            <div className="grid gap-4">
              {quotation.items.map((item: any) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-medium text-slate-900">{item.description}</div>
                  <div className="text-sm text-slate-600">{item.category}</div>
                  <div className="text-sm text-slate-700">Qty {item.quantity} • ₹{Number(item.unitPrice).toFixed(2)} each • Total ₹{Number(item.total).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="grid gap-2 border-t border-slate-200 pt-4 text-sm text-slate-700 md:grid-cols-2">
              <div>Subtotal: ₹{Number(quotation.subtotal).toFixed(2)}</div>
              <div>Discount: ₹{Number(quotation.discount).toFixed(2)}</div>
              <div>Tax: ₹{Number(quotation.tax).toFixed(2)}</div>
              <div className="font-semibold">Total: ₹{Number(quotation.totalAmount).toFixed(2)}</div>
            </div>
            {quotation.notes && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
                <p className="text-sm text-slate-700">{quotation.notes}</p>
              </div>
            )}
            {quotation.terms && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Terms</h3>
                <p className="text-sm text-slate-700 whitespace-pre-line">{quotation.terms}</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
