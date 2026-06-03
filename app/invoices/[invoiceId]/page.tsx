import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { invoiceService } from '@/server/services/invoice-service';
import { InvoiceActions } from '@/components/invoices/invoice-actions';
import { PaymentForm } from '@/components/payments/payment-form';

interface Props {
  params: { invoiceId: string };
}

export default async function InvoiceDetailPage({ params }: Props) {
  const invoice = await invoiceService.getById(params.invoiceId);
  if (!invoice) {
    return (
      <AppShell>
        <div className="text-center text-slate-700">Invoice not found.</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Invoice</h1>
            <p className="text-sm text-slate-500">Review invoice details and capture payment information.</p>
          </div>
          <InvoiceActions invoiceId={invoice.id} />
        </div>
        <Card>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div className="text-sm text-slate-600">Invoice Number</div>
              <div className="text-lg font-semibold text-slate-900">{invoice.invoiceNumber}</div>
              <div className="text-sm text-slate-600">Status</div>
              <div className="text-lg text-slate-900">{invoice.status}</div>
              <div className="text-sm text-slate-600">Issue Date</div>
              <div className="text-lg text-slate-900">{new Date(invoice.issueDate).toLocaleDateString()}</div>
              {invoice.dueDate && (
                <>
                  <div className="text-sm text-slate-600">Due Date</div>
                  <div className="text-lg text-slate-900">{new Date(invoice.dueDate).toLocaleDateString()}</div>
                </>
              )}
            </div>
            <div className="space-y-3">
              <div className="text-sm text-slate-600">Client</div>
              <div className="text-lg font-semibold text-slate-900">{invoice.client.name}</div>
              {invoice.client.email && <div className="text-sm text-slate-700">{invoice.client.email}</div>}
              {invoice.client.mobileNumber && <div className="text-sm text-slate-700">{invoice.client.mobileNumber}</div>}
            </div>
          </div>
        </Card>
        <Card>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Line Items</h2>
            <div className="grid gap-4">
              {invoice.items.map((item: any) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-medium text-slate-900">{item.description}</div>
                  <div className="text-sm text-slate-600">{item.category}</div>
                  <div className="text-sm text-slate-700">Qty {item.quantity} • ₹{Number(item.unitPrice).toFixed(2)} each • Total ₹{Number(item.total).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="grid gap-2 border-t border-slate-200 pt-4 text-sm text-slate-700 md:grid-cols-2">
              <div>Subtotal: ₹{Number(invoice.subtotal).toFixed(2)}</div>
              <div>Paid: ₹{Number(invoice.paidAmount).toFixed(2)}</div>
              <div>Discount: ₹{Number(invoice.discount).toFixed(2)}</div>
              <div>Balance: ₹{Number(invoice.balanceDue).toFixed(2)}</div>
              <div>Tax: ₹{Number(invoice.tax).toFixed(2)}</div>
              <div className="font-semibold">Total: ₹{Number(invoice.totalAmount).toFixed(2)}</div>
            </div>
            {invoice.notes && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
                <p className="text-sm text-slate-700">{invoice.notes}</p>
              </div>
            )}
            {invoice.terms && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Terms</h3>
                <p className="text-sm text-slate-700 whitespace-pre-line">{invoice.terms}</p>
              </div>
            )}
          </div>
        </Card>
        <Card>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Record a Payment</h2>
            <PaymentForm invoiceId={invoice.id} onSuccess={() => window.location.reload()} />
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
