'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { serviceSchema, type ServiceFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface ServiceFormProps {
  initialValues?: ServiceFormValues;
  onSuccess: () => void;
  serviceId?: string;
}

export function ServiceForm({ initialValues, onSuccess, serviceId }: ServiceFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: initialValues ?? {
      name: '',
      durationMinutes: 60,
      price: 0,
      artistPayRate: 0,
      description: '',
      active: true,
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  async function onSubmit(data: ServiceFormValues) {
    const method = serviceId ? 'PATCH' : 'POST';
    const url = serviceId ? `/api/services/${serviceId}` : '/api/services';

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
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Service Name</label>
        <Input {...register('name')} />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Duration (minutes)</label>
          <Input type="number" {...register('durationMinutes', { valueAsNumber: true })} />
          {errors.durationMinutes && <p className="mt-1 text-sm text-red-600">{errors.durationMinutes.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Price</label>
          <Input type="number" step="0.01" {...register('price', { valueAsNumber: true })} />
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Artist Pay Rate</label>
          <Input type="number" step="0.01" {...register('artistPayRate', { valueAsNumber: true })} />
          {errors.artistPayRate && <p className="mt-1 text-sm text-red-600">{errors.artistPayRate.message}</p>}
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
        <Textarea {...register('description')} />
      </div>
      <div className="flex items-center gap-3">
        <input id="active" type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" {...register('active')} />
        <label htmlFor="active" className="text-sm text-slate-700">Active service</label>
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {serviceId ? 'Update Service' : 'Create Service'}
      </Button>
    </form>
  );
}
