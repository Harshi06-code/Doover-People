'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { artistSchema, type ArtistFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ArtistFormProps {
  initialValues?: ArtistFormValues;
  onSuccess: () => void;
  artistId?: string;
}

export function ArtistForm({ initialValues, onSuccess, artistId }: ArtistFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ArtistFormValues>({
    resolver: zodResolver(artistSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      designation: '',
      active: true,
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  async function onSubmit(data: ArtistFormValues) {
    const method = artistId ? 'PATCH' : 'POST';
    const url = artistId ? `/api/artists/${artistId}` : '/api/artists';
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
        <label className="mb-2 block text-sm font-medium text-slate-700">Artist Name</label>
        <Input {...register('name')} />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
          <Input {...register('email')} />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Phone</label>
          <Input {...register('phone')} />
          {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Designation</label>
        <Input {...register('designation')} />
      </div>
      <div className="flex items-center gap-3">
        <input id="active" type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" {...register('active')} />
        <label htmlFor="active" className="text-sm text-slate-700">Active artist</label>
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {artistId ? 'Update Artist' : 'Create Artist'}
      </Button>
    </form>
  );
}
