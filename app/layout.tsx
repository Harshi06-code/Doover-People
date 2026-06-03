import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../styles/globals.css';
import startScheduler from '@/server/jobs/scheduler';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Doover People',
  description: 'Premium makeup studio CRM and business management platform.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Start scheduler once on the server. Guard to avoid duplicate jobs during
  // Next.js dev hot-reloads by checking a global flag.
  try {
    if (!(global as any).__SCHEDULER_STARTED__) {
      (global as any).__SCHEDULER_STARTED__ = true;
      // call but don't await; scheduler runs independent background jobs
      startScheduler();
    }
  } catch (e) {
    // Ensure startup doesn't break rendering
    console.error('Failed to start scheduler', e);
  }
  return (
    <html lang="en">
      <body className={`${inter.variable} min-h-screen bg-background text-slate-900`}>{children}</body>
    </html>
  );
}
