import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { inventoryService } from '@/server/services/inventory-service';

export default async function InventoryPage() {
  const items = await inventoryService.getAll();

  return (
    <AppShell>
      <div className="space-y-6">
        <Card>
          <h1 className="text-2xl font-semibold text-slate-900">Inventory Management</h1>
          <p className="mt-2 text-sm text-slate-500">Track items, stock levels, and consumption across bookings.</p>
        </Card>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Active Inventory</h2>
            <p className="mt-2 text-sm text-slate-500">Total items: {items.length}</p>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Low Stock Alerts</h2>
            <p className="mt-2 text-sm text-slate-500">Items below reorder level: {items.filter((item) => item.quantityOnHand <= item.reorderLevel).length}</p>
          </Card>
        </div>
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Inventory Items</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm text-slate-700">
              <thead className="border-b border-slate-200 text-slate-900">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Unit Cost</th>
                  <th className="px-4 py-3">Reorder</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3">{item.sku ?? '—'}</td>
                    <td className="px-4 py-3">{item.quantityOnHand}</td>
                    <td className="px-4 py-3">₹{Number(item.unitCost).toFixed(2)}</td>
                    <td className="px-4 py-3">{item.reorderLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
