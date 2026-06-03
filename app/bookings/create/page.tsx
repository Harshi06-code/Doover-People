'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BookingForm } from '@/components/bookings/booking-form';

interface ClientOption {
  id: string;
  name: string;
}

interface ServiceOption {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
}

export default function CreateBookingPage() {
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [clientRes, serviceRes] = await Promise.all([
          fetch('/api/clients'),
          fetch('/api/services'),
        ]);
        const [clientData, serviceData] = await Promise.all([clientRes.json(), serviceRes.json()]);
        setClients(clientData);
        setServices(serviceData);
      } catch (err) {
        setError('Unable to load booking form data.');
      } finally {
        setLoading(false);
      }
    };

    loadOptions();
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">New Booking</h1>
            <p className="text-sm text-slate-500">Create a new studio or on-site booking with guest management.</p>
          </div>
          <Link href="/bookings">
            <Button type="button" variant="outline">Back to bookings</Button>
          </Link>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Card>
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading form details…</div>
          ) : (
            <BookingForm clients={clients} services={services} onSuccess={() => window.location.assign('/bookings')} />
          )}
        </Card>
      </div>
    </AppShell>
  );
}
