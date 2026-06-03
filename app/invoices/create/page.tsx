'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InvoiceForm } from '@/components/invoices/invoice-form';

interface OptionItem {
  id: string;
  name: string;
}

interface QuotationOption {
  id: string;
}

export default function CreateInvoicePage() {
  const [clients, setClients] = useState<OptionItem[]>([]);
  const [quotations, setQuotations] = useState<QuotationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      try {
        const [clientRes, quotationRes] = await Promise.all([fetch('/api/clients'), fetch('/api/quotations')]);
        const [clientData, quotationData] = await Promise.all([clientRes.json(), quotationRes.json()]);
        setClients(clientData);
        setQuotations(quotationData);
      } catch (err) {
        setError('Unable to load invoice options.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">New Invoice</h1>
            <p className="text-sm text-slate-500">Create or link an invoice to a quotation before collecting payment.</p>
          </div>
          <Link href="/invoices">
            <Button type="button" variant="outline">Back to invoices</Button>
          </Link>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Card>
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading data…</div>
          ) : (
            <InvoiceForm clients={clients} quotations={quotations} onSuccess={() => router.push('/invoices')} />
          )}
        </Card>
      </div>
    </AppShell>
  );
}
