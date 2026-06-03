'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
      callbackUrl: `${window.location.origin}/dashboard`,
    });

    setIsLoading(false);

    if (result?.error) {
      setError('Invalid email or password.');
      return;
    }

    if (result?.url) {
      window.location.href = result.url;
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(215,124,193,0.12),_transparent_35%),_radial-gradient(circle_at_bottom,_rgba(255,213,229,0.22),_transparent_30%),_white] px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-[1.5rem] border border-slate-200 bg-white/95 p-10 shadow-soft backdrop-blur-sm">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-brand-500">Doover People</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-900">Studio management login</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage clients, bookings, and team assignments.</p>
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email address</label>
            <Input
              value={email}
              type="email"
              required
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <Input
              value={password}
              type="password"
              required
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <div className="border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
          Use your studio credentials to sign in and manage studio operations.
        </div>
      </div>
    </div>
  );
}
