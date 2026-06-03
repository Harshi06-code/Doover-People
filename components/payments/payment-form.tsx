'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentSchema, type PaymentFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface PaymentFormProps {
  invoiceId?: string;
  invoices?: Array<{ id: string; invoiceNumber: string; client?: { name: string } | null; balanceDue?: string | number | null }>;
  onSuccess: () => void;
}

export function PaymentForm({ invoiceId, invoices = [], onSuccess }: PaymentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      invoiceId: invoiceId ?? '',
      method: 'CASH',
      amount: 0,
      reference: '',
    },
  });

  useEffect(() => {
    if (invoiceId) {
      register('invoiceId');
    }
  }, [invoiceId, register]);

  async function onSubmit(data: PaymentFormValues) {
    const response = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (response.ok) {
      onSuccess();
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      {!invoiceId && (
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Invoice</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('invoiceId')}>
            <option value="">Select invoice</option>
            {invoices.map((invoice) => (
              <option key={invoice.id} value={invoice.id}>
                {invoice.invoiceNumber} {invoice.client?.name ? `- ${invoice.client.name}` : ''}
              </option>
            ))}
          </select>
          {errors.invoiceId && <p className="mt-1 text-sm text-red-600">{errors.invoiceId.message}</p>}
        </div>
      )}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Payment Method</label>
        <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('method')}>
          <option value="CASH">Cash</option>
          <option value="UPI">UPI</option>
          <option value="CARD">Card</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
          <option value="RAZORPAY">Razorpay</option>
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Amount</label>
        <Input type="number" step="0.01" min="0" {...register('amount', { valueAsNumber: true })} />
        {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>}
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Reference</label>
        <Input {...register('reference')} />
      </div>
      <Button type="submit" disabled={isSubmitting}>Record Payment</Button>
    </form>
  );
}
