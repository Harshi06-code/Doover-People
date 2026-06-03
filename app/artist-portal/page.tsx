'use client';

import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ArtistItem {
  id: string;
  name: string;
}

interface AssignmentItem {
  id: string;
  status: string;
  notes?: string | null;
  booking: { id: string; eventDate: string; client: { name: string } };
  bookingService: { service: { name: string }; quantity: number; artistPayRate: string };
  earning?: { amount: string } | null;
}

interface EarningItem {
  id: string;
  amount: string;
  createdAt: string;
  assignment: { booking: { client: { name: string } }; bookingService: { service: { name: string } } };
}

export default function ArtistPortalPage() {
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [selectedArtistId, setSelectedArtistId] = useState<string>('');
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [earnings, setEarnings] = useState<EarningItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedArtist = useMemo(() => artists.find((item) => item.id === selectedArtistId), [artists, selectedArtistId]);

  const fetchArtists = async () => {
    const res = await fetch('/api/artists');
    const data = await res.json();
    setArtists(data ?? []);
    if (!selectedArtistId && data.length > 0) {
      setSelectedArtistId(data[0].id);
    }
  };

  const fetchPortalData = async (artistId: string) => {
    setLoading(true);
    setError(null);
    try {
      const [assignmentsRes, earningsRes] = await Promise.all([
        fetch(`/api/assignments?artistId=${encodeURIComponent(artistId)}`),
        fetch(`/api/earnings?artistId=${encodeURIComponent(artistId)}`),
      ]);
      const [assignmentData, earningData] = await Promise.all([assignmentsRes.json(), earningsRes.json()]);
      setAssignments(assignmentData ?? []);
      setEarnings(earningData ?? []);
    } catch (err) {
      setError('Unable to load artist portal data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtists();
  }, []);

  useEffect(() => {
    if (selectedArtistId) {
      fetchPortalData(selectedArtistId);
    }
  }, [selectedArtistId]);

  const handleSubmitWork = async (assignmentId: string) => {
    const notes = window.prompt('Enter submission notes for the work completed');
    if (notes === null) {
      return;
    }
    await fetch(`/api/assignments/${assignmentId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ artistId: selectedArtistId, notes }),
    });
    if (selectedArtistId) {
      fetchPortalData(selectedArtistId);
    }
  };

  const summaryTotal = earnings.reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Artist Portal</h1>
            <p className="text-sm text-slate-500">Artist dashboard for assignment status, work submission, and earnings.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
              value={selectedArtistId}
              onChange={(e) => setSelectedArtistId(e.target.value)}>
              {artists.map((artist) => (
                <option key={artist.id} value={artist.id}>{artist.name}</option>
              ))}
            </select>
            <Input value={selectedArtist?.name ?? ''} disabled placeholder="Selected artist" />
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Assignments</h2>
                <span className="text-sm text-slate-500">{assignments.length} items</span>
              </div>
              {loading ? (
                <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading assignments…</div>
              ) : assignments.length === 0 ? (
                <p className="text-sm text-slate-500">No assignments found for this artist.</p>
              ) : (
                <div className="space-y-3">
                  {assignments.map((assignment) => (
                    <div key={assignment.id} className="rounded-[1rem] border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{assignment.booking.client.name}</p>
                          <p className="text-base font-semibold text-slate-900">{assignment.bookingService.service.name}</p>
                          <p className="text-sm text-slate-500">Event: {new Date(assignment.booking.eventDate).toLocaleDateString()}</p>
                        </div>
                        <div className="space-y-2 text-right">
                          <p className="text-sm text-slate-500">Status: {assignment.status}</p>
                          <p className="text-sm text-slate-500">Rate: ₹{Number(assignment.bookingService.artistPayRate).toFixed(2)}</p>
                          <p className="text-sm text-slate-500">Qty: {assignment.bookingService.quantity}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-600">Notes: {assignment.notes ?? 'No notes yet'}</p>
                        {assignment.status !== 'COMPLETED' && (
                          <Button type="button" size="sm" onClick={() => handleSubmitWork(assignment.id)}>
                            Submit Work
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Earnings</h2>
              <div className="rounded-[1rem] border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">Total accrued earnings</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900">₹{summaryTotal.toFixed(2)}</p>
              </div>
              <div className="space-y-3">
                {earnings.slice(0, 5).map((earning) => (
                  <div key={earning.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-900">₹{Number(earning.amount).toFixed(2)}</p>
                    <p className="text-sm text-slate-500">{earning.assignment.bookingService.service.name} • {earning.assignment.booking.client.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
