import { ReactNode } from 'react';
import { Navbar } from './navbar';
import { Sidebar } from './sidebar';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-6 lg:px-10">
        <Sidebar />
        <main className="flex-1">
          <Navbar />
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
