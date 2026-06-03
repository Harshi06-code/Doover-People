'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { clientSchema, type ClientFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface ClientFormProps {
  initialValues?: ClientFormValues;
  onSuccess: () => void;
  clientId?: string;
}

export function ClientForm({ initialValues, onSuccess, clientId }: ClientFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: initialValues ?? {
      name: '',
      mobileNumber: '',
      whatsappNumber: '',
      email: '',
      address: '',
      birthDate: '',
      anniversaryDate: '',
      segment: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  async function onSubmit(data: ClientFormValues) {
    const method = clientId ? 'PATCH' : 'POST';
    const url = clientId ? `/api/clients/${clientId}` : '/api/clients';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      reset(data);
      onSuccess();
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
          <Input {...register('name')} />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Mobile Number</label>
          <Input {...register('mobileNumber')} />
          {errors.mobileNumber && <p className="mt-1 text-sm text-red-600">{errors.mobileNumber.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">WhatsApp Number</label>
          <Input {...register('whatsappNumber')} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
          <Input type="email" {...register('email')} />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Birth Date</label>
          <Input type="date" {...register('birthDate')} />
          {errors.birthDate && <p className="mt-1 text-sm text-red-600">{errors.birthDate.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Anniversary Date</label>
          <Input type="date" {...register('anniversaryDate')} />
          {errors.anniversaryDate && <p className="mt-1 text-sm text-red-600">{errors.anniversaryDate.message}</p>}
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Customer Segment</label>
        <Input {...register('segment')} placeholder="Loyal, VIP, New, Seasonal" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Address</label>
        <Input {...register('address')} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Notes</label>
        <Textarea {...register('notes')} />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {clientId ? 'Update Client' : 'Create Client'}
      </Button>
    </form>
  );
}
