'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { BookingForm } from '@/components/bookings/booking-form';

export default function EditBookingPage({ params }: { params: { bookingId: string } }) {
  const router = useRouter();
  const [booking, setBooking] = useState<any | null>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [bRes, cRes, sRes] = await Promise.all([
          fetch(`/api/bookings/${params.bookingId}`),
          fetch('/api/clients'),
          fetch('/api/services'),
        ]);
        if (!bRes.ok) throw new Error('Booking not found');
        const [bJson, cJson, sJson] = await Promise.all([bRes.json(), cRes.json(), sRes.json()]);
        setBooking(bJson);
        setClients(cJson);
        setServices(sJson);
      } catch (err: any) {
        setError(err.message || 'Unable to load booking');
      } finally {
        setLoading(false);
      }
    })();
  }, [params.bookingId]);

  const handleSuccess = () => {
    router.push('/bookings');
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Edit Booking</h1>
            <p className="text-sm text-slate-500">Update booking details, guests and services.</p>
          </div>
        </div>
        <Card>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading booking…</div>
          ) : (
            <BookingForm initialValues={booking} bookingId={params.bookingId} clients={clients} services={services} onSuccess={handleSuccess} />
          )}
        </Card>
      </div>
    </AppShell>
  );
}
