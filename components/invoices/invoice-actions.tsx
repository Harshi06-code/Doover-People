'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface InvoiceActionsProps {
  invoiceId: string;
}

export function InvoiceActions({ invoiceId }: InvoiceActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const downloadPdf = () => {
    window.open(`/api/invoices/${invoiceId}/pdf`, '_blank');
  };

  const createPaymentLink = async () => {
    setBusy(true);
    const response = await fetch('/api/razorpay/link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId }),
    });
    const result = await response.json();
    setBusy(false);
    if (result.short_url) {
      window.open(result.short_url, '_blank');
    } else {
      router.refresh();
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={downloadPdf}>Download PDF</Button>
      <Button onClick={createPaymentLink} disabled={busy}>Create Payment Link</Button>
    </div>
  );
}
