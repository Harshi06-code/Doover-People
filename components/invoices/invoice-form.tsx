'use client';

import { useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { invoiceSchema, type InvoiceFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface InvoiceFormProps {
  clients: Array<{ id: string; name: string }>;
  quotations: Array<{ id: string }>;
  initialValues?: any;
  invoiceId?: string;
  onSuccess: () => void;
}

export function InvoiceForm({ clients, quotations, initialValues, invoiceId, onSuccess }: InvoiceFormProps) {
  const {
    register,
    control,
    watch,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      clientId: '',
      quotationId: '',
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: '',
      status: 'DRAFT',
      paymentMethod: 'CASH',
      paymentLink: '',
      notes: '',
      terms: '',
      subtotal: 0,
      discount: 0,
      tax: 0,
      totalAmount: 0,
      paidAmount: 0,
      balanceDue: 0,
      items: [{ serviceId: '', description: '', category: 'Service', quantity: 1, unitPrice: 0, total: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = watch('items');
  const discount = watch('discount');
  const tax = watch('tax');
  const paidAmount = watch('paidAmount');
  const safeNumber = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);
  const totals = useMemo(() => {
    const subtotal = (items ?? []).reduce((sum, item) => sum + safeNumber(item.quantity) * safeNumber(item.unitPrice), 0);
    const totalAmount = Math.max(subtotal - safeNumber(discount) + safeNumber(tax), 0);
    const balanceDue = Math.max(totalAmount - safeNumber(paidAmount), 0);
    return {
      subtotal,
      discount: safeNumber(discount),
      tax: safeNumber(tax),
      paidAmount: safeNumber(paidAmount),
      totalAmount,
      balanceDue,
    };
  }, [items, discount, tax, paidAmount]);

  useEffect(() => {
    if (initialValues) {
      const mapped = {
        ...initialValues,
        issueDate: initialValues.issueDate ? new Date(initialValues.issueDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        dueDate: initialValues.dueDate ? new Date(initialValues.dueDate).toISOString().slice(0, 10) : '',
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
    setValue('balanceDue', totals.balanceDue);
  }, [totals.subtotal, totals.totalAmount, totals.balanceDue, setValue]);

  async function onSubmit(data: InvoiceFormValues) {
    const payload = {
      ...data,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      totalAmount: totals.totalAmount,
      paidAmount: totals.paidAmount,
      balanceDue: totals.balanceDue,
      items: data.items.map((item) => ({
        ...item,
        quantity: safeNumber(item.quantity),
        unitPrice: safeNumber(item.unitPrice),
        total: safeNumber(item.quantity) * safeNumber(item.unitPrice),
      })),
    };
    const url = invoiceId ? `/api/invoices/${invoiceId}` : '/api/invoices';
    const method = invoiceId ? 'PATCH' : 'POST';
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
          <label className="mb-2 block text-sm font-medium text-slate-700">Invoice Date</label>
          <Input type="date" {...register('issueDate')} />
          {errors.issueDate && <p className="mt-1 text-sm text-red-600">{errors.issueDate.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Linked Quotation</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('quotationId')}>
            <option value="">Not linked</option>
            {quotations.map((quotation) => (
              <option key={quotation.id} value={quotation.id}>
                {quotation.id}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Due Date</label>
          <Input type="date" {...register('dueDate')} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Payment Method</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('paymentMethod')}>
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="RAZORPAY">Razorpay</option>
          </select>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('status')}>
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent</option>
            <option value="PARTIAL">Partial</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Payment Link</label>
          <Input {...register('paymentLink')} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Invoice Items</h3>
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
                  <label className="mb-2 block text-sm font-medium text-slate-700">Qty</label>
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
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Paid Amount</label>
          <Input type="number" step="0.01" min="0" {...register('paidAmount', { valueAsNumber: true })} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Subtotal</p>
          <p className="mt-2 text-xl font-semibold">₹{totals.subtotal.toFixed(2)}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Total</p>
          <p className="mt-2 text-xl font-semibold">₹{totals.totalAmount.toFixed(2)}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Balance Due</p>
          <p className="mt-2 text-xl font-semibold">₹{totals.balanceDue.toFixed(2)}</p>
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Terms</label>
        <Textarea rows={4} {...register('terms')} />
      </div>
      <Button type="submit" disabled={isSubmitting}>{invoiceId ? 'Update Invoice' : 'Create Invoice'}</Button>
    </form>
  );
}
