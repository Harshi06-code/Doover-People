'use client';

import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface BookingServiceItem {
  id: string;
  quantity: number;
  total: string;
  artistPayRate: string;
  service: { name: string };
}

interface BookingItem {
  id: string;
  eventDate: string;
  client: { name: string };
  services: BookingServiceItem[];
}

interface ArtistItem {
  id: string;
  name: string;
}

interface AssignmentItem {
  id: string;
  bookingServiceId: string;
  status: string;
  notes?: string | null;
  artist: ArtistItem;
}

export default function AssignmentsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [selectedArtistByService, setSelectedArtistByService] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchAssignmentsData = async () => {
    setError(null);
    try {
      const [bookingsRes, artistsRes, assignmentsRes] = await Promise.all([
        fetch(`/api/bookings?q=${encodeURIComponent(search)}`),
        fetch('/api/artists'),
        fetch('/api/assignments'),
      ]);
      const [bookingData, artistData, assignmentData] = await Promise.all([
        bookingsRes.json(),
        artistsRes.json(),
        assignmentsRes.json(),
      ]);
      setBookings(bookingData ?? []);
      setArtists(artistData ?? []);
      setAssignments(assignmentData ?? []);
    } catch (err) {
      setError('Unable to load assignments.');
    }
  };

  useEffect(() => {
    fetchAssignmentsData();
  }, [search]);

  const assignmentMap = useMemo(() => {
    return new Map(assignments.map((assignment) => [assignment.bookingServiceId, assignment]));
  }, [assignments]);

  const handleAssign = async (bookingId: string, serviceId: string) => {
    const artistId = selectedArtistByService[serviceId];
    if (!artistId) return;
    await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, bookingServiceId: serviceId, artistId }),
    });
    setSelectedArtistByService((state) => ({ ...state, [serviceId]: '' }));
    fetchAssignmentsData();
  };

  const handleUpdateStatus = async (assignmentId: string, status: string) => {
    await fetch(`/api/assignments/${assignmentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchAssignmentsData();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Assignments</h1>
            <p className="text-sm text-slate-500">Assign artists to booking services and track completion status.</p>
          </div>
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bookings or clients..."
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id}>
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{booking.client.name}</h2>
                  <p className="text-sm text-slate-500">Event: {new Date(booking.eventDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="overflow-hidden rounded-[1rem] border border-slate-200 bg-white">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Service</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pay Rate</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Assigned Artist</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {booking.services.map((service) => {
                      const assignment = assignmentMap.get(service.id);
                      return (
                        <tr key={service.id}>
                          <td className="px-4 py-4 text-sm text-slate-900">{service.service.name}</td>
                          <td className="px-4 py-4 text-sm text-slate-900">₹{Number(service.artistPayRate).toFixed(2)}</td>
                          <td className="px-4 py-4 text-sm text-slate-900">
                            {assignment ? assignment.artist.name : 'Not assigned'}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-900">{assignment ? assignment.status : 'PENDING'}</td>
                          <td className="px-4 py-4 text-right text-sm text-slate-500">
                            <div className="flex flex-col items-end gap-2 sm:flex-row sm:justify-end">
                              {assignment ? (
                                <>
                                  {assignment.status !== 'COMPLETED' && (
                                    <Button type="button" variant="outline" size="sm" onClick={() => handleUpdateStatus(assignment.id, 'COMPLETED')}>
                                      Mark Completed
                                    </Button>
                                  )}
                                  {assignment.status === 'PENDING' && (
                                    <Button type="button" variant="ghost" size="sm" onClick={() => handleUpdateStatus(assignment.id, 'IN_PROGRESS')}>
                                      Start
                                    </Button>
                                  )}
                                </>
                              ) : (
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                  <select
                                    className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
                                    value={selectedArtistByService[service.id] ?? ''}
                                    onChange={(e) =>
                                      setSelectedArtistByService((state) => ({ ...state, [service.id]: e.target.value }))
                                    }>
                                    <option value="">Assign artist</option>
                                    {artists.map((artist) => (
                                      <option key={artist.id} value={artist.id}>{artist.name}</option>
                                    ))}
                                  </select>
                                  <Button type="button" size="sm" disabled={!selectedArtistByService[service.id]} onClick={() => handleAssign(booking.id, service.id)}>
                                    Assign
                                  </Button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
