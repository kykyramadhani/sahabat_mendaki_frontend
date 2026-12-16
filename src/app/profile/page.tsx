'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera } from 'lucide-react';
import { api, errorMessage, uploadImage } from '@/lib/api';
import { isProvider, useAuth } from '@/lib/auth';
import { compressImage } from '@/lib/image';
import { Avatar, Notice, PageHead, Skeleton } from '@/components/ui';

type Form = Record<string, string>;

const FIELDS = ['fullName', 'phoneNumber', 'bio', 'experience', 'certifications', 'storeName', 'storeAddress', 'baseLocation', 'bankName', 'bankAccountNumber', 'bankAccountHolder'];

export default function ProfilePage() {
  const { user, loading, updateUser } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [f, setF] = useState<Form>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);
  const [setup, setSetup] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) return router.replace('/login?next=/profile');
    setSetup(new URLSearchParams(location.search).has('setup'));
    api.get('/profile').then((u) => {
      setMe(u);
      const p = u.profile ?? {};
      setF(
        Object.fromEntries(
          FIELDS.map((k) => {
            const v = k in u && k !== 'profile' ? u[k] : p[k];
            return [k, Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v)];
          }),
        ),
      );
    });
  }, [user, loading, router]);

  if (!user || !me) return <div className="wrap py-12"><Skeleton className="h-96" /></div>;

  const provider = isProvider(user);
  const guide = user.role === 'GUIDE';
  const bankMissing = provider && !(me.profile?.bankName && me.profile?.bankAccountNumber && me.profile?.bankAccountHolder);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    // Empty optional fields are left out instead of failing validation.
    const body: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(f)) {
      if (!v.trim()) continue;
      if (k === 'experience') body[k] = Number(v);
      else if (k === 'certifications') body[k] = v.split(',').map((s) => s.trim()).filter(Boolean);
      else if (k === 'bankAccountNumber') body[k] = v.replace(/\D/g, '');
      else body[k] = v.trim();
    }
    if (!provider) for (const k of FIELDS.slice(2)) delete body[k];
    try {
      const u = await api.put('/profile', body);
      setMe(u);
      updateUser({ fullName: u.fullName });
      setMsg({ tone: 'ok', text: 'Profil tersimpan.' });
    } catch (x) {
      setMsg({ tone: 'bad', text: errorMessage(x) });
    } finally {
      setBusy(false);
    }
  };

  const changePhoto = async (file?: File) => {
    if (!file) return;
    try {
      const url = await uploadImage(await compressImage(file, 512), 'avatars');
      setMe(await api.put('/profile', { profilePicture: url }));
    } catch (x) {
      setMsg({ tone: 'bad', text: errorMessage(x) });
    }
  };

  return (
    <div className="wrap max-w-3xl py-10">
      <PageHead eyebrow={provider ? 'Dasbor mitra' : 'Akun'} title="Profil" />

      {(setup || bankMissing) && provider && (
        <div className="mb-6">
          <Notice tone="wait">
            Lengkapi <strong className="font-semibold">rekening penerima</strong> di bawah. Tanpa rekening, {guide ? 'paket trip' : 'alat'}mu belum bisa dipesan
            karena pemesan transfer langsung ke rekening ini.
          </Notice>
        </div>
      )}

      <form onSubmit={save} className="space-y-6">
        <Section title="Identitas">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
            <Avatar name={me.fullName} src={me.profilePicture} size={64} />
            <label className="btn-ghost cursor-pointer whitespace-nowrap py-2 text-sm">
              <Camera size={15} /> Ganti foto
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => changePhoto(e.target.files?.[0])} />
            </label>
            <span className="min-w-0 break-all text-sm text-ink-3">{me.email}</span>
          </div>
          <Input label={provider && !guide ? 'Nama pemilik' : 'Nama lengkap'} v={f.fullName} on={set('fullName')} required max={100} />
          <Input label="Nomor WhatsApp" v={f.phoneNumber} on={set('phoneNumber')} placeholder="+62 812 3456 7890" type="tel"
            hint={provider ? 'Ditampilkan ke pemesan setelah pembayaran diverifikasi.' : 'Dibagikan ke mitra untuk koordinasi.'} />
        </Section>

        {provider && (
          <Section title="Profil publik">
            {!guide && <Input label="Nama toko" v={f.storeName} on={set('storeName')} max={100} />}
            <Input label="Basis / kota" v={f.baseLocation} on={set('baseLocation')} max={60} placeholder="Sembalun Lawang" />
            {!guide && <Input label="Alamat ambil alat" v={f.storeAddress} on={set('storeAddress')} max={200} wide />}
            {guide && <Input label="Pengalaman (tahun)" v={f.experience} on={set('experience')} type="number" />}
            {guide && <Input label="Sertifikasi" v={f.certifications} on={set('certifications')} placeholder="Pisahkan dengan koma" wide />}
            <label className="block sm:col-span-2">
              <span className="label">Bio</span>
              <textarea rows={4} maxLength={1000} value={f.bio} onChange={set('bio')} className="input" />
            </label>
          </Section>
        )}

        {provider && (
          <Section title="Rekening penerima" lead="Nomor ini ditampilkan ke pemesan saat mereka harus transfer.">
            <Input label="Bank / e-wallet" v={f.bankName} on={set('bankName')} max={40} placeholder="BRI" />
            <Input label="Nomor rekening" v={f.bankAccountNumber} on={set('bankAccountNumber')} inputMode="numeric" placeholder="Hanya angka" />
            <Input label="Atas nama" v={f.bankAccountHolder} on={set('bankAccountHolder')} max={100} wide hint="Harus sama persis dengan nama di buku tabungan." />
          </Section>
        )}

        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <button className="btn-dark" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan profil'}</button>
      </form>

      <PasswordForm />
    </div>
  );
}

function PasswordForm() {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await api.patch('/profile/password', { currentPassword: cur, newPassword: next });
      setCur('');
      setNext('');
      setMsg({ tone: 'ok', text: 'Kata sandi diganti.' });
    } catch (x) {
      setMsg({ tone: 'bad', text: errorMessage(x) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-12 border-t border-line pt-8">
      <Section title="Ganti kata sandi">
        <Input label="Kata sandi sekarang" v={cur} on={(e) => setCur(e.target.value)} type="password" required auto="current-password" />
        <Input label="Kata sandi baru" v={next} on={(e) => setNext(e.target.value)} type="password" required min={8} auto="new-password" />
      </Section>
      {msg && <div className="mt-4"><Notice tone={msg.tone}>{msg.text}</Notice></div>}
      <button className="btn-ghost mt-4" disabled={busy}>Ganti kata sandi</button>
    </form>
  );
}

function Section({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <fieldset className="card p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-lg font-semibold">{title}</h2>
      {lead && <p className="mt-1 text-sm text-ink-3">{lead}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Input(p: {
  label: string; v: string; on: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; required?: boolean;
  max?: number; min?: number; placeholder?: string; hint?: string; wide?: boolean; auto?: string; inputMode?: 'numeric';
}) {
  return (
    <label className={`block ${p.wide ? 'sm:col-span-2' : ''}`}>
      <span className="label">{p.label}</span>
      <input type={p.type ?? 'text'} value={p.v ?? ''} onChange={p.on} required={p.required} maxLength={p.max} minLength={p.min}
        placeholder={p.placeholder} autoComplete={p.auto} inputMode={p.inputMode} className="input" />
      {p.hint && <span className="mt-1 block text-xs text-ink-3">{p.hint}</span>}
    </label>
  );
}
