'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QuotationForm } from '@/components/quotations/quotation-form';

interface OptionItem {
  id: string;
  name: string;
}

export default function CreateQuotationPage() {
  const [clients, setClients] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/clients');
        const data = await response.json();
        setClients(data);
      } catch (err) {
        setError('Unable to load clients.');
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
            <h1 className="text-2xl font-semibold text-slate-900">New Quotation</h1>
            <p className="text-sm text-slate-500">Prepare a quotation with client details and itemized pricing.</p>
          </div>
          <Link href="/quotations">
            <Button type="button" variant="outline">Back to quotations</Button>
          </Link>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Card>
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading clients…</div>
          ) : (
            <QuotationForm clients={clients} onSuccess={() => router.push('/quotations')} />
          )}
        </Card>
      </div>
    </AppShell>
  );
}
