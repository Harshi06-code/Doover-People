'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArtistForm } from '@/components/artists/artist-form';
import { ArtistTable } from '@/components/artists/artist-table';

interface ArtistItem {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  designation?: string | null;
  active: boolean;
}

export default function ArtistsPage() {
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [selectedArtist, setSelectedArtist] = useState<ArtistItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArtists = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/artists');
      const data = await response.json();
      setArtists(data ?? []);
    } catch (err) {
      setError('Unable to load artists.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtists();
  }, []);

  const handleSuccess = () => {
    setSelectedArtist(null);
    fetchArtists();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Artists</h1>
            <p className="text-sm text-slate-500">Manage performers, assignments, and earnings for your team.</p>
          </div>
          <Button type="button" onClick={() => setSelectedArtist(null)}>
            New Artist
          </Button>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Artist roster</h2>
              {error && <p className="text-sm text-red-600">{error}</p>}
              {loading ? (
                <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading artists…</div>
              ) : (
                <ArtistTable
                  artists={artists}
                  onEdit={(artistId) => {
                    const artist = artists.find((item) => item.id === artistId);
                    setSelectedArtist(artist ?? null);
                  }}
                  onDelete={async (artistId) => {
                    await fetch(`/api/artists/${artistId}`, { method: 'DELETE' });
                    if (selectedArtist?.id === artistId) {
                      setSelectedArtist(null);
                    }
                    fetchArtists();
                  }}
                />
              )}
            </div>
          </Card>
          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">{selectedArtist ? 'Edit artist' : 'Create artist'}</h2>
              <ArtistForm initialValues={selectedArtist ?? undefined} artistId={selectedArtist?.id} onSuccess={handleSuccess} />
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
