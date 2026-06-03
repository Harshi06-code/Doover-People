'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { settlementSchema, type SettlementFormValues } from '@/lib/validators';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

interface ArtistItem {
  id: string;
  name: string;
}

interface SettlementItem {
  id: string;
  amount: string;
  status: string;
  periodStart: string;
  periodEnd: string;
  artist: { name: string };
}

export default function SettlementsPage() {
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [settlements, setSettlements] = useState<SettlementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettlementFormValues>({
    resolver: zodResolver(settlementSchema),
    defaultValues: {
      artistId: '',
      periodStart: new Date().toISOString().slice(0, 10),
      periodEnd: new Date().toISOString().slice(0, 10),
      amount: 0,
      notes: '',
    },
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [artistsRes, settlementsRes] = await Promise.all([fetch('/api/artists'), fetch('/api/settlements')]);
      const [artistData, settlementData] = await Promise.all([artistsRes.json(), settlementsRes.json()]);
      setArtists(artistData ?? []);
      setSettlements(settlementData ?? []);
    } catch (err) {
      setError('Unable to load settlements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (data: SettlementFormValues) => {
    await fetch('/api/settlements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    reset({ artistId: '', periodStart: new Date().toISOString().slice(0, 10), periodEnd: new Date().toISOString().slice(0, 10), amount: 0, notes: '' });
    fetchData();
  };

  const markSettled = async (id: string) => {
    await fetch(`/api/settlements/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SETTLED' }),
    });
    fetchData();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Artist Settlements</h1>
            <p className="text-sm text-slate-500">Request and approve artist settlement payouts.</p>
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Settlement records</h2>
              {loading ? (
                <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading settlements…</div>
              ) : (
                <div className="space-y-3">
                  {settlements.map((settlement) => (
                    <div key={settlement.id} className="rounded-[1rem] border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{settlement.artist.name}</p>
                          <p className="text-base font-semibold text-slate-900">₹{Number(settlement.amount).toFixed(2)}</p>
                          <p className="text-sm text-slate-500">{new Date(settlement.periodStart).toLocaleDateString()} – {new Date(settlement.periodEnd).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-500">Status: {settlement.status}</p>
                          {settlement.status === 'PENDING' && (
                            <Button type="button" size="sm" onClick={() => markSettled(settlement.id)}>
                              Mark Settled
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Create settlement</h2>
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Artist</label>
                  <select className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('artistId')}>
                    <option value="">Select artist</option>
                    {artists.map((artist) => (
                      <option key={artist.id} value={artist.id}>{artist.name}</option>
                    ))}
                  </select>
                  {errors.artistId && <p className="mt-1 text-sm text-red-600">{errors.artistId.message}</p>}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Period start</label>
                    <Input type="date" {...register('periodStart')} />
                    {errors.periodStart && <p className="mt-1 text-sm text-red-600">{errors.periodStart.message}</p>}
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Period end</label>
                    <Input type="date" {...register('periodEnd')} />
                    {errors.periodEnd && <p className="mt-1 text-sm text-red-600">{errors.periodEnd.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Amount</label>
                  <Input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} />
                  {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Notes</label>
                  <Textarea {...register('notes')} />
                </div>
                <Button type="submit" disabled={isSubmitting}>
                  Create settlement request
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
