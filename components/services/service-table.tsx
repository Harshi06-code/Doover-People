'use client';

import { Button } from '@/components/ui/button';

interface ServiceTableProps {
  services: Array<{
    id: string;
    name: string;
    durationMinutes: number;
    price: number;
    active: boolean;
  }>;
  onEdit: (serviceId: string) => void;
  onDelete: (serviceId: string) => void;
}

export function ServiceTable({ services, onEdit, onDelete }: ServiceTableProps) {
  return (
    <div className="overflow-hidden rounded-[1rem] border border-slate-200 bg-white shadow-soft">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Service</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Duration</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Price</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {services.map((service) => (
            <tr key={service.id}>
              <td className="px-4 py-4 text-sm text-slate-900">{service.name}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{service.durationMinutes} min</td>
              <td className="px-4 py-4 text-sm text-slate-900">₹{service.price}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{service.active ? 'Active' : 'Inactive'}</td>
              <td className="px-4 py-4 text-right text-sm text-slate-500">
                <Button type="button" variant="outline" size="sm" onClick={() => onEdit(service.id)}>
                  Edit
                </Button>
                <Button type="button" variant="ghost" size="sm" className="ml-2 text-red-600" onClick={() => onDelete(service.id)}>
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
