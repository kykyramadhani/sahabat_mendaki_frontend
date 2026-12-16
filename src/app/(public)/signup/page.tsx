'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, errorMessage } from '@/lib/api';
import { type Role, useAuth } from '@/lib/auth';
import { AuthShell } from '@/components/AuthShell';
import { Notice } from '@/components/ui';

const ROLES: { value: Role; title: string; desc: string }[] = [
  { value: 'CUSTOMER', title: 'Pendaki', desc: 'Pesan trip dan sewa alat' },
  { value: 'GUIDE', title: 'Pemandu', desc: 'Buka paket trip' },
  { value: 'GEAR_OWNER', title: 'Rental alat', desc: 'Sewakan perlengkapan' },
];

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [role, setRole] = useState<Role>('CUSTOMER');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const as = new URLSearchParams(location.search).get('as');
    if (as === 'GUIDE' || as === 'GEAR_OWNER') setRole(as);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (role === 'CUSTOMER') await api.post('/auth/register/customer', form);
      else await api.post('/auth/register/provider', { ...form, role });
      const res = await api.post('/auth/login', { email: form.email, password: form.password });
      login(res.access_token, res.user);
      // Providers need bank details before anyone can book them.
      router.push(role === 'CUSTOMER' ? '/guides' : '/profile?setup=1');
    } catch (x) {
      setError(errorMessage(x));
      setBusy(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <AuthShell title="Buat akun" lead="Satu akun untuk pendaki, pemandu, atau penyedia alat.">
      <form onSubmit={submit} className="space-y-4">
        <fieldset>
          <legend className="label">Saya mendaftar sebagai</legend>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <label
                key={r.value}
                className={`cursor-pointer rounded-xl border p-3 text-sm transition ${role === r.value ? 'border-ink bg-card' : 'border-line hover:border-ink-3'}`}
              >
                <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="sr-only" />
                <span className="block font-semibold">{r.title}</span>
                <span className="mt-0.5 block text-xs text-ink-3">{r.desc}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="name" className="label">{role === 'GEAR_OWNER' ? 'Nama pemilik' : 'Nama lengkap'}</label>
          <input id="name" required maxLength={100} autoComplete="name" value={form.fullName} onChange={set('fullName')} className="input" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} className="input" />
        </div>
        <div>
          <label htmlFor="pw" className="label">Kata sandi</label>
          <input id="pw" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={set('password')} className="input" />
          <p className="mt-1 text-xs text-ink-3">Minimal 8 karakter.</p>
        </div>
        {error && <Notice tone="bad">{error}</Notice>}
        <button className="btn-dark w-full" disabled={busy}>{busy ? 'Membuat akun…' : 'Daftar'}</button>
      </form>
      <p className="mt-6 text-sm text-ink-2">
        Sudah punya akun? <Link href="/login" className="link">Masuk</Link>
      </p>
    </AuthShell>
  );
}
