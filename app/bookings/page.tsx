'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BookingTable } from '@/components/bookings/booking-table';
import { Button } from '@/components/ui/button';

interface BookingItem {
  id: string;
  eventDate: string;
  client: { name: string };
  locationType: string;
  status: string;
  totalAmount: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState<'ALL' | 'STUDIO' | 'ON_SITE'>('ALL');
  const [pickupFilter, setPickupFilter] = useState<'ALL' | 'NONE' | 'PICKUP_ARRANGED' | 'NO_TRAVEL_CHARGE'>('ALL');
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = async (query = '', location = 'ALL', pickup = 'ALL') => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (location !== 'ALL') params.set('locationType', location);
      if (pickup !== 'ALL') params.set('pickupStatus', pickup);
      const response = await fetch(`/api/bookings?${params.toString()}`);
      const data = await response.json();
      setBookings(data.map((item: any) => ({ ...item, totalAmount: Number(item.totalAmount).toFixed(2) })));
    } catch (err) {
      setError('Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchBookings(search, locationFilter, pickupFilter);
  }, [search, locationFilter, pickupFilter]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Bookings</h1>
            <p className="text-sm text-slate-500">Track Studio and On-site bookings from one place.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                type="search"
                placeholder="Search bookings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value as 'ALL' | 'STUDIO' | 'ON_SITE')}>
                  <option value="ALL">All types</option>
                  <option value="STUDIO">Studio</option>
                  <option value="ON_SITE">On-site</option>
                </select>
                <select
                  className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
                  value={pickupFilter}
                  onChange={(e) => setPickupFilter(e.target.value as 'ALL' | 'NONE' | 'PICKUP_ARRANGED' | 'NO_TRAVEL_CHARGE')}>
                  <option value="ALL">All pickups</option>
                  <option value="NONE">No pickup</option>
                  <option value="PICKUP_ARRANGED">Pickup arranged</option>
                  <option value="NO_TRAVEL_CHARGE">No travel charge</option>
                </select>
              </div>
            </div>
            <Link href="/bookings/create">
              <Button type="button">New Booking</Button>
            </Link>
          </div>
        </div>
        <Card>
            {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading bookings…</div>
          ) : (
            <>
              <BookingTable
                bookings={bookings.slice((page - 1) * perPage, page * perPage)}
                onDelete={async (id) => {
                  await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
                  await fetchBookings(search);
                }}
                onEdit={(id) => {
                  window.location.assign(`/bookings/${id}/edit`);
                }}
              />
              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-slate-600">Showing {(page - 1) * perPage + 1} - {Math.min(page * perPage, bookings.length)} of {bookings.length}</div>
                <div className="flex gap-2">
                  <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded border px-3 py-1">Prev</button>
                  <button disabled={page * perPage >= bookings.length} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1">Next</button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
