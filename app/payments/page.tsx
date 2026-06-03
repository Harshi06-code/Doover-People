'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { PaymentForm } from '@/components/payments/payment-form';

interface PaymentItem {
  id: string;
  amount: number | string;
  method: string;
  status: string;
  reference: string | null;
  createdAt: string;
  invoice: { invoiceNumber: string; client: { name: string } };
}

interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  balanceDue: string | number;
  client: { name: string };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const money = (value: unknown) => Number(value || 0).toFixed(2);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const [paymentResponse, invoiceResponse] = await Promise.all([fetch('/api/payments'), fetch('/api/invoices')]);
      const [data, invoiceData] = await Promise.all([paymentResponse.json(), invoiceResponse.json()]);
      setPayments(data);
      setInvoices(invoiceData ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Payments</h1>
            <p className="text-sm text-slate-500">Log payments and reconcile them against invoices.</p>
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <Card>
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Payments</h2>
            {loading ? (
              <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading payments…</div>
            ) : (
              <div className="space-y-4">
                {payments.map((payment) => (
                  <div key={payment.id} className="rounded-3xl border border-slate-200 bg-white p-4">
                    <div className="text-sm font-semibold text-slate-900">₹{money(payment.amount)} • {payment.method}</div>
                    <div className="text-sm text-slate-600">Invoice: {payment.invoice?.invoiceNumber ?? 'N/A'}</div>
                    <div className="text-sm text-slate-600">Client: {payment.invoice?.client?.name ?? 'N/A'}</div>
                    <div className="text-sm text-slate-600">Reference: {payment.reference ?? 'N/A'}</div>
                    <div className="text-sm text-slate-500">{new Date(payment.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card>
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Record Payment</h2>
            <PaymentForm invoices={invoices} onSuccess={fetchPayments} />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
