'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ServiceForm } from '@/components/services/service-form';
import { ServiceTable } from '@/components/services/service-table';
import { Button } from '@/components/ui/button';

interface ServiceItem {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  artistPayRate: number;
  active: boolean;
}

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const fetchServices = async (query = '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/services?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      setServices(data);
    } catch (err) {
      setError('Unable to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices(search);
  }, [search]);

  const handleDelete = async (serviceId: string) => {
    await fetch(`/api/services/${serviceId}`, { method: 'DELETE' });
    setSelectedService(null);
    await fetchServices(search);
  };

  const handleSuccess = async () => {
    setSelectedService(null);
    await fetchServices(search);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Services</h1>
            <p className="text-sm text-slate-500">Create and manage service offerings for your studio.</p>
          </div>
          <Input
            type="search"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Service catalog</h2>
                <p className="text-sm text-slate-500">View active and inactive services.</p>
              </div>
            </div>
            {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
            {loading ? (
              <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading services…</div>
            ) : (
              <>
                <ServiceTable services={services.slice((page - 1) * perPage, page * perPage)} onEdit={(id) => setSelectedService(services.find((service) => service.id === id) ?? null)} onDelete={handleDelete} />
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-slate-600">Showing {(page - 1) * perPage + 1} - {Math.min(page * perPage, services.length)} of {services.length}</div>
                  <div className="flex gap-2">
                    <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded border px-3 py-1">Prev</button>
                    <button disabled={page * perPage >= services.length} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1">Next</button>
                  </div>
                </div>
              </>
            )}
          </Card>
          <Card>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-900">{selectedService ? 'Edit service' : 'Add service'}</h2>
            </div>
            <ServiceForm initialValues={selectedService ?? undefined} onSuccess={handleSuccess} serviceId={selectedService?.id} />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
