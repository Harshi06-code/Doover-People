'use client';

import { Button } from '@/components/ui/button';

interface ClientTableProps {
  clients: Array<{
    id: string;
    name: string;
    mobileNumber: string;
    email?: string | null;
    segment?: string | null;
    repeatCount?: number;
  }>;
  onEdit: (clientId: string) => void;
  onDelete: (clientId: string) => void;
}

export function ClientTable({ clients, onEdit, onDelete }: ClientTableProps) {
  return (
    <div className="overflow-hidden rounded-[1rem] border border-slate-200 bg-white shadow-soft">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Mobile</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Email</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Segment</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Repeat</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {clients.map((client) => (
            <tr key={client.id}>
              <td className="px-4 py-4 text-sm text-slate-900">{client.name}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{client.mobileNumber}</td>
              <td className="px-4 py-4 text-sm text-slate-500">{client.email ?? '—'}</td>
              <td className="px-4 py-4 text-sm text-slate-500">{client.segment ?? '—'}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{client.repeatCount ?? 0}</td>
              <td className="px-4 py-4 text-right text-sm text-slate-500">
                <Button type="button" variant="outline" size="sm" onClick={() => onEdit(client.id)}>
                  Edit
                </Button>
                <Button type="button" variant="ghost" size="sm" className="ml-2 text-red-600" onClick={() => onDelete(client.id)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
