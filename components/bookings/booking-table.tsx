'use client';

interface BookingTableProps {
  bookings: Array<{
    id: string;
    eventDate: string;
    client: { name: string };
    locationType: string;
    status: string;
    totalAmount: string;
  }>;
  onDelete?: (bookingId: string) => void;
  onEdit?: (bookingId: string) => void;
}

export function BookingTable({ bookings, onDelete, onEdit }: BookingTableProps) {
  return (
    <div className="overflow-hidden rounded-[1rem] border border-slate-200 bg-white shadow-soft">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Event Date</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Client</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Amount</th>
            {onDelete && <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td className="px-4 py-4 text-sm text-slate-900">{new Date(booking.eventDate).toLocaleDateString()}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{booking.client.name}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{booking.locationType === 'ON_SITE' ? 'On-site' : 'Studio'}</td>
              <td className="px-4 py-4 text-sm text-slate-900">{booking.status}</td>
              <td className="px-4 py-4 text-right text-sm text-slate-900">₹{booking.totalAmount}</td>
              {onDelete && (
                <td className="px-4 py-4 text-right text-sm text-slate-500">
                  <div className="flex items-center justify-end">
                    {onEdit && (
                      <button
                        type="button"
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm mr-2"
                        onClick={() => onEdit(booking.id)}>
                        Edit
                      </button>
                    )}
                    <button
                      type="button"
                      className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      onClick={() => onDelete(booking.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
