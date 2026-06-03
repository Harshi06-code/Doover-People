'use client';

import { useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { quotationSchema, type QuotationFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface QuotationFormProps {
  clients: Array<{ id: string; name: string }>;
  initialValues?: any;
  quotationId?: string;
  onSuccess: () => void;
}

export function QuotationForm({ clients, initialValues, quotationId, onSuccess }: QuotationFormProps) {
  const {
    register,
    control,
    watch,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationSchema),
    defaultValues: {
      clientId: '',
      issueDate: new Date().toISOString().slice(0, 10),
      eventDate: new Date().toISOString().slice(0, 10),
      validUntil: '',
      status: 'DRAFT',
      notes: '',
      terms: '',
      subtotal: 0,
      discount: 0,
      tax: 0,
      totalAmount: 0,
      items: [{ serviceId: '', description: '', category: 'Service', quantity: 1, unitPrice: 0, total: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = watch('items');
  const discount = watch('discount');
  const tax = watch('tax');
  const safeNumber = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);
  const totals = useMemo(() => {
    const subtotal = (items ?? []).reduce((sum, item) => sum + safeNumber(item.quantity) * safeNumber(item.unitPrice), 0);
    const totalAmount = Math.max(subtotal - safeNumber(discount) + safeNumber(tax), 0);
    return { subtotal, discount: safeNumber(discount), tax: safeNumber(tax), totalAmount };
  }, [items, discount, tax]);

  useEffect(() => {
    if (initialValues) {
      const mapped = {
        ...initialValues,
        issueDate: initialValues.issueDate ? new Date(initialValues.issueDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        eventDate: initialValues.eventDate ? new Date(initialValues.eventDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        validUntil: initialValues.validUntil ? new Date(initialValues.validUntil).toISOString().slice(0, 10) : '',
        items: (initialValues.items || []).map((item: any) => ({
          serviceId: item.serviceId ?? '',
          description: item.description,
          category: item.category,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          total: Number(item.total),
        })),
      };
      reset(mapped);
    }
  }, [initialValues, reset]);

  useEffect(() => {
    setValue('subtotal', totals.subtotal);
    setValue('totalAmount', totals.totalAmount);
  }, [totals.subtotal, totals.totalAmount, setValue]);

  async function onSubmit(data: QuotationFormValues) {
    const payload = {
      ...data,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      totalAmount: totals.totalAmount,
      items: data.items.map((item) => ({
        ...item,
        quantity: safeNumber(item.quantity),
        unitPrice: safeNumber(item.unitPrice),
        total: safeNumber(item.quantity) * safeNumber(item.unitPrice),
      })),
    };
    const url = quotationId ? `/api/quotations/${quotationId}` : '/api/quotations';
    const method = quotationId ? 'PATCH' : 'POST';
    const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (response.ok) {
      onSuccess();
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Client</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('clientId')}>
            <option value="">Select a client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          {errors.clientId && <p className="mt-1 text-sm text-red-600">{errors.clientId.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Issue Date</label>
          <Input type="date" {...register('issueDate')} />
          {errors.issueDate && <p className="mt-1 text-sm text-red-600">{errors.issueDate.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Event Date</label>
          <Input type="date" {...register('eventDate')} />
          {errors.eventDate && <p className="mt-1 text-sm text-red-600">{errors.eventDate.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Valid Until</label>
          <Input type="date" {...register('validUntil')} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('status')}>
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Notes</label>
          <Textarea {...register('notes')} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Quotation Items</h3>
          <Button type="button" variant="outline" onClick={() => append({ serviceId: '', description: '', category: 'Service', quantity: 1, unitPrice: 0, total: 0 })}>
            Add Item
          </Button>
        </div>
        <div className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="rounded-3xl border border-slate-200 bg-white p-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
                  <Input {...register(`items.${index}.description` as const)} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
                  <Input {...register(`items.${index}.category` as const)} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Quantity</label>
                  <Input type="number" step="1" min="1" {...register(`items.${index}.quantity` as const, { valueAsNumber: true })} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Unit Price</label>
                  <Input type="number" step="0.01" min="0" {...register(`items.${index}.unitPrice` as const, { valueAsNumber: true })} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Total</label>
                  <Input type="number" value={safeNumber(items?.[index]?.quantity) * safeNumber(items?.[index]?.unitPrice)} readOnly />
                </div>
                <div className="flex items-end justify-end">
                  <Button type="button" variant="outline" onClick={() => remove(index)}>
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Discount</label>
          <Input type="number" step="0.01" min="0" {...register('discount', { valueAsNumber: true })} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Tax</label>
          <Input type="number" step="0.01" min="0" {...register('tax', { valueAsNumber: true })} />
        </div>
        <div className="space-y-1">
          <label className="mb-2 block text-sm font-medium text-slate-700">Total</label>
          <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900">₹{totals.totalAmount.toFixed(2)}</div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Terms</label>
          <Textarea rows={4} {...register('terms')} />
        </div>
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-sm text-slate-600">Subtotal</div>
          <div className="text-2xl font-semibold">₹{totals.subtotal.toFixed(2)}</div>
          <div className="text-sm text-slate-600">Discount</div>
          <div className="text-slate-700">₹{totals.discount.toFixed(2)}</div>
          <div className="text-sm text-slate-600">Tax</div>
          <div className="text-slate-700">₹{totals.tax.toFixed(2)}</div>
          <div className="text-sm text-slate-600">Grand Total</div>
          <div className="text-3xl font-semibold">₹{totals.totalAmount.toFixed(2)}</div>
        </div>
      </div>
      <Button type="submit" disabled={isSubmitting}>{quotationId ? 'Update Quotation' : 'Create Quotation'}</Button>
    </form>
  );
}
