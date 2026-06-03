'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface QuotationItem {
  id: string;
  client: { name: string };
  issueDate: string;
  eventDate: string;
  status: string;
  totalAmount: string;
}

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchQuotations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      const response = await fetch(`/api/quotations?${params.toString()}`);
      const data = await response.json();
      setQuotations(data.map((item: any) => ({ ...item, totalAmount: Number(item.totalAmount).toFixed(2) })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, [search]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Quotations</h1>
            <p className="text-sm text-slate-500">Create and track quotations for clients with line items and totals.</p>
          </div>
          <Link href="/quotations/create">
            <Button type="button">New Quotation</Button>
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            type="search"
            placeholder="Search quotations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Card>
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading quotations…</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Quotation</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Client</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Event Date</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Total</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Status</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {quotations.map((quotation) => (
                    <tr key={quotation.id}>
                      <td className="px-4 py-3 text-sm text-slate-700">{quotation.id}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{quotation.client.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{new Date(quotation.eventDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">₹{quotation.totalAmount}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{quotation.status}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        <Link href={`/quotations/${quotation.id}`} className="text-brand-600 hover:underline">View</Link>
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
