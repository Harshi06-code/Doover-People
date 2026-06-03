'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface QuotationActionsProps {
  quotationId: string;
}

export function QuotationActions({ quotationId }: QuotationActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const shareQuotation = async () => {
    setBusy(true);
    await fetch(`/api/quotations/${quotationId}/share`, { method: 'POST' });
    router.refresh();
    setBusy(false);
  };

  const convertQuotation = async () => {
    setBusy(true);
    const response = await fetch(`/api/quotations/${quotationId}/convert`, { method: 'POST' });
    const booking = await response.json();
    setBusy(false);
    router.push(`/bookings/${booking.id}/edit`);
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => window.open(`/api/quotations/${quotationId}/pdf`, '_blank')}>Download PDF</Button>
      <Button onClick={shareQuotation} disabled={busy}>Mark Sent</Button>
      <Button onClick={convertQuotation} disabled={busy}>Convert to Booking</Button>
    </div>
  );
}
