'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  client: { name: string };
  issueDate: string;
  status: string;
  totalAmount: string;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      const response = await fetch(`/api/invoices?${params.toString()}`);
      const data = await response.json();
      setInvoices(data.map((invoice: any) => ({ ...invoice, totalAmount: Number(invoice.totalAmount).toFixed(2) })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [search]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Invoices</h1>
            <p className="text-sm text-slate-500">Create invoices and manage payment status from one view.</p>
          </div>
          <Link href="/invoices/create">
            <Button type="button">New Invoice</Button>
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            type="search"
            placeholder="Search invoices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Card>
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading invoices…</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Invoice</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Client</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Date</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Total</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Status</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="px-4 py-3 text-sm text-slate-700">{invoice.invoiceNumber}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{invoice.client.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{new Date(invoice.issueDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">₹{invoice.totalAmount}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{invoice.status}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        <Link href={`/invoices/${invoice.id}`} className="text-brand-600 hover:underline">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
