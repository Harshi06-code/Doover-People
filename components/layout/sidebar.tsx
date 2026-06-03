'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/clients', label: 'Clients' },
  { href: '/bookings', label: 'Bookings' },
  { href: '/quotations', label: 'Quotations' },
  { href: '/invoices', label: 'Invoices' },
  { href: '/payments', label: 'Payments' },
  { href: '/artists', label: 'Artists' },
  { href: '/assignments', label: 'Assignments' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/expenses', label: 'Expenses' },
  { href: '/reports', label: 'Reports' },
  { href: '/marketing', label: 'Marketing' },
  { href: '/artist-portal', label: 'Artist Portal' },
  { href: '/settlements', label: 'Settlements' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-white px-6 py-8 lg:flex">
      <div className="mb-10">
        <div className="text-brand-700 text-2xl font-semibold">Doover People</div>
        <p className="mt-2 text-sm text-slate-500">Premium makeup studio CRM</p>
      </div>
      <nav className="space-y-2">
        {navigation.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100'
              }`}>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
