'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, errorMessage } from '@/lib/api';
import { homeFor, useAuth } from '@/lib/auth';
import { AuthShell, safeNext } from '@/components/AuthShell';
import { Notice } from '@/components/ui';

const DEMO = [
  { label: 'Pendaki', email: 'sarah@demo.sahabatmendaki.id' },
  { label: 'Pemandu', email: 'lalu.zulkarnain@demo.sahabatmendaki.id' },
  { label: 'Rental', email: 'rinjani.outdoor@demo.sahabatmendaki.id' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.access_token, res.user);
      router.push(safeNext(new URLSearchParams(location.search).get('next')) ?? homeFor(res.user));
    } catch (x) {
      setError(errorMessage(x));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Masuk" lead="Lanjutkan pesanan atau cek bukti transfer yang masuk.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
        <div>
          <label htmlFor="pw" className="label">Kata sandi</label>
          <input id="pw" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </div>
        {error && <Notice tone="bad">{error}</Notice>}
        <button className="btn-dark w-full" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
      </form>
      <p className="mt-6 text-sm text-ink-2">
        Belum punya akun? <Link href="/signup" className="link">Daftar</Link>
      </p>

      <div className="mt-10 rounded-xl border border-dashed border-line p-4">
        <p className="eyebrow">Akun demo · sandi <span className="num normal-case">mendaki2026</span></p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => { setEmail(d.email); setPassword('mendaki2026'); }}
              className="rounded-full bg-paper-2 px-3 py-1 text-xs text-ink-2 hover:bg-line"
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
