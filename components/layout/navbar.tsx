import { Avatar } from '@/components/ui/avatar';
import Link from 'next/link';

export function Navbar() {
  return (
    <header className="flex items-center justify-between gap-4 rounded-[1rem] border border-slate-200 bg-white px-6 py-4 shadow-soft">
      <div>
        <p className="text-sm text-slate-500">Welcome back</p>
        <h1 className="text-xl font-semibold text-slate-900">Doover People Dashboard</h1>
      </div>
      <div className="flex items-center gap-4">
        <Link href="/login" className="text-sm text-slate-500 hover:text-slate-900">
          Logout
        </Link>
        <Avatar initials="DP" />
      </div>
    </header>
  );
}
