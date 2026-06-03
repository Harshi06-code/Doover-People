'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function TermsPage() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/terms');
        const data = await response.json();
        setContent(data.content ?? '');
      } catch {
        setError('Unable to load terms.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await fetch('/api/terms', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
    } catch {
      setError('Unable to save terms.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Terms & Conditions</h1>
          <p className="text-sm text-slate-500">Manage the default terms that appear on quotations and invoices.</p>
        </div>
        <Card>
          {loading ? (
            <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading terms…</div>
          ) : (
            <div className="space-y-4">
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Textarea rows={14} value={content} onChange={(e) => setContent(e.target.value)} />
              <Button type="button" onClick={save} disabled={saving}>Save Terms</Button>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
