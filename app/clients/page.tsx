'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClientForm } from '@/components/clients/client-form';
import { ClientTable } from '@/components/clients/client-table';

interface ClientItem {
  id: string;
  name: string;
  mobileNumber: string;
  whatsappNumber?: string | null;
  email?: string | null;
  segment?: string | null;
  repeatCount?: number;
}

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>(undefined);
  const [selectedClient, setSelectedClient] = useState<ClientItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const fetchClients = async (query = '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/clients?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      setClients(data);
    } catch (err) {
      setError('Unable to load clients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients(search);
  }, [search]);

  useEffect(() => {
    if (!selectedClientId) {
      setSelectedClient(null);
      return;
    }
    const client = clients.find((item) => item.id === selectedClientId) ?? null;
    setSelectedClient(client);
  }, [selectedClientId, clients]);

  const handleDelete = async (clientId: string) => {
    await fetch(`/api/clients/${clientId}`, { method: 'DELETE' });
    setSelectedClientId(undefined);
    await fetchClients(search);
  };

  const handleSuccess = async () => {
    setSelectedClientId(undefined);
    await fetchClients(search);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Clients</h1>
            <p className="text-sm text-slate-500">Manage customer profiles and contact details.</p>
          </div>
          <div className="flex items-center gap-3">
            <Input
              type="search"
              placeholder="Search clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Client list</h2>
                <p className="text-sm text-slate-500">Search and manage saved client profiles.</p>
              </div>
            </div>
            {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
            {loading ? (
              <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading clients…</div>
            ) : (
              <>
                <ClientTable clients={clients.slice((page - 1) * perPage, page * perPage)} onEdit={setSelectedClientId} onDelete={handleDelete} />
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-slate-600">Showing {(page - 1) * perPage + 1} - {Math.min(page * perPage, clients.length)} of {clients.length}</div>
                  <div className="flex gap-2">
                    <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded border px-3 py-1">Prev</button>
                    <button disabled={page * perPage >= clients.length} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1">Next</button>
                  </div>
                </div>
              </>
            )}
          </Card>
          <Card>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-900">{selectedClient ? 'Edit client' : 'Add new client'}</h2>
            </div>
            <ClientForm initialValues={selectedClient ?? undefined} onSuccess={handleSuccess} clientId={selectedClient?.id} />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
