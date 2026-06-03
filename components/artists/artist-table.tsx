'use client';

import { Button } from '@/components/ui/button';

interface ArtistTableProps {
  artists: Array<{ id: string; name: string; email?: string | null; phone?: string | null; designation?: string | null; active: boolean }>;
  onEdit: (artistId: string) => void;
  onDelete: (artistId: string) => void;
}

export function ArtistTable({ artists, onEdit, onDelete }: ArtistTableProps) {
  return (
    <div className="overflow-hidden rounded-[1rem] border border-slate-200 bg-white shadow-soft">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Artist</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Contact</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Designation</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {artists.map((artist) => (
            <tr key={artist.id}>
              <td className="px-4 py-4 text-sm text-slate-900">{artist.name}</td>
              <td className="px-4 py-4 text-sm text-slate-900">
                {artist.email ?? artist.phone ?? '—'}
              </td>
              <td className="px-4 py-4 text-sm text-slate-900">{artist.designation ?? '—'}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{artist.active ? 'Active' : 'Inactive'}</td>
              <td className="px-4 py-4 text-right text-sm text-slate-500">
                <div className="flex items-center justify-end gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => onEdit(artist.id)}>
                    Edit
                  </Button>
                  <Button type="button" variant="ghost" size="sm" className="text-red-600" onClick={() => onDelete(artist.id)}>
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
