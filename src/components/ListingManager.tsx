'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api, errorMessage, uploadImage } from '@/lib/api';
import { compressImage } from '@/lib/image';
import { GEAR_CATEGORIES, rupiah } from '@/lib/format';
import { durationLabel } from './cards';
import { Empty, Notice, PageHead, Skeleton } from './ui';

type Kind = 'gear' | 'service';
type Variant = { name: string; options: string };

const BLANK = {
  gear: { name: '', brand: '', category: 'tent', rentalPricePerDay: 25000, stock: 1, description: '' },
  service: { title: '', location: 'Sembalun', duration: 2, maxGroupSize: 6, price: 1500000, description: '' },
};

const CFG = {
  gear: { list: '/gear/my-gear', base: '/gear', folder: 'gear' as const, title: 'Katalog alat', add: 'Tambah alat', detail: '/gear' },
  service: { list: '/services/my-services', base: '/services', folder: 'services' as const, title: 'Paket trip', add: 'Tambah paket', detail: '/guides' },
};

export function ListingManager({ kind }: { kind: Kind }) {
  const cfg = CFG[kind];
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<any | null>(null); // {} = new
  const dialog = useRef<HTMLDialogElement>(null);

  const load = () => api.get(cfg.list).then(setRows).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (editing) dialog.current?.showModal();
    else dialog.current?.close();
  }, [editing]);

  const remove = async (row: any) => {
    if (!confirm(`Hapus “${row.name ?? row.title}”? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await api.del(`${cfg.base}/${row.id}`);
      load();
    } catch (e) {
      alert(errorMessage(e));
    }
  };

  return (
    <div className="wrap py-10">
      <PageHead eyebrow="Dasbor mitra" title={cfg.title}>
        <button className="btn-dark" onClick={() => setEditing({})}>
          <Plus size={16} /> {cfg.add}
        </button>
      </PageHead>
      {error && <Notice tone="bad">{error}</Notice>}
      {!rows && !error && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}</div>}
      {rows?.length === 0 && <Empty title="Katalog masih kosong">Tambahkan item pertama supaya muncul di pencarian.</Empty>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows?.map((r) => (
          <article key={r.id} className="card flex flex-col overflow-hidden">
            <Link href={`${cfg.detail}/${r.id}`} className="aspect-[4/3] bg-paper-2">
              {r.images?.[0]?.url && <img src={r.images[0].url} alt="" className="size-full object-cover" />}
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <p className="eyebrow">
                {kind === 'gear' ? `${GEAR_CATEGORIES[r.category] ?? r.category} · stok ${r.stock}` : `${r.location} · ${durationLabel(r.duration)} · maks ${r.maxGroupSize}`}
              </p>
              <h2 className="mt-1 font-semibold">{r.name ?? r.title}</h2>
              <p className="num mt-1 text-sm text-ink-2">
                {rupiah(kind === 'gear' ? r.rentalPricePerDay : r.price)}
                {kind === 'gear' ? ' / hari' : ' / paket'}
              </p>
              <div className="mt-auto flex gap-2 pt-4">
                <button className="btn-ghost flex-1 py-2" onClick={() => setEditing(r)}><Pencil size={15} /> Ubah</button>
                <button className="btn-ghost px-3 py-2 text-bad" aria-label="Hapus" onClick={() => remove(r)}><Trash2 size={15} /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialog}
        onClose={() => setEditing(null)}
        className="m-auto max-h-[88dvh] w-[min(720px,calc(100vw-32px))] overflow-hidden rounded-2xl bg-card p-0 text-ink shadow-2xl backdrop:bg-ink/50"
      >
        {editing && (
          <ListingForm
            kind={kind}
            row={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); load(); }}
          />
        )}
      </dialog>
    </div>
  );
}

function ListingForm({ kind, row, onCancel, onSaved }: { kind: Kind; row: any; onCancel: () => void; onSaved: () => void }) {
  const cfg = CFG[kind];
  const isNew = !row.id;
  const [f, setF] = useState<Record<string, any>>(() =>
    isNew ? { ...BLANK[kind] } : Object.fromEntries(Object.keys(BLANK[kind]).map((k) => [k, row[k] ?? ''])),
  );
  const [images, setImages] = useState<string[]>(() => row.images?.map((i: any) => i.url) ?? []);
  const [imagesDirty, setImagesDirty] = useState(false);
  const [variants, setVariants] = useState<Variant[]>(() => (row.variants ?? []).map((v: any) => ({ name: v.name, options: v.options.join(', ') })));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const set = (k: string, num = false) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: num ? Number(e.target.value) : e.target.value });

  const addImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setErr('');
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 6 - images.length)) urls.push(await uploadImage(await compressImage(file), cfg.folder));
      setImages((cur) => [...cur, ...urls]);
      setImagesDirty(true);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const body: Record<string, any> = {
      ...f,
      variants: variants
        .map((v) => ({ name: v.name.trim(), options: v.options.split(',').map((o) => o.trim()).filter(Boolean) }))
        .filter((v) => v.name && v.options.length),
    };
    if (isNew || imagesDirty) body.images = images;
    try {
      if (isNew) await api.post(cfg.base, body);
      else await api.patch(`${cfg.base}/${row.id}`, body);
      onSaved();
    } catch (x) {
      setErr(errorMessage(x));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex max-h-[88dvh] flex-col">
      <header className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="text-lg font-semibold">{isNew ? cfg.add : `Ubah ${kind === 'gear' ? 'alat' : 'paket'}`}</h2>
        <button type="button" onClick={onCancel} aria-label="Tutup" className="rounded-full p-1.5 hover:bg-paper-2"><X size={18} /></button>
      </header>

      <div className="grid gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
        {kind === 'gear' ? (
          <>
            <Field label="Nama alat" wide><input required maxLength={120} value={f.name} onChange={set('name')} className="input" /></Field>
            <Field label="Merek"><input maxLength={60} value={f.brand} onChange={set('brand')} className="input" placeholder="Opsional" /></Field>
            <Field label="Kategori">
              <select value={f.category} onChange={set('category')} className="input">
                {Object.entries(GEAR_CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Harga sewa per hari (Rp)"><input type="number" required min={0} step={1000} value={f.rentalPricePerDay} onChange={set('rentalPricePerDay', true)} className="input" /></Field>
            <Field label="Stok unit"><input type="number" required min={1} max={500} value={f.stock} onChange={set('stock', true)} className="input" /></Field>
          </>
        ) : (
          <>
            <Field label="Judul paket" wide><input required maxLength={120} value={f.title} onChange={set('title')} className="input" /></Field>
            <Field label="Jalur / titik start">
              <input required list="jalur" maxLength={80} value={f.location} onChange={set('location')} className="input" />
              <datalist id="jalur">{['Sembalun', 'Senaru', 'Torean', 'Timbanuh', 'Aik Berik'].map((x) => <option key={x} value={x} />)}</datalist>
            </Field>
            <Field label="Durasi (hari)"><input type="number" required min={1} max={10} value={f.duration} onChange={set('duration', true)} className="input" /></Field>
            <Field label="Maksimal peserta"><input type="number" required min={1} max={50} value={f.maxGroupSize} onChange={set('maxGroupSize', true)} className="input" /></Field>
            <Field label="Harga paket (Rp)"><input type="number" required min={0} step={10000} value={f.price} onChange={set('price', true)} className="input" /></Field>
          </>
        )}
        <Field label="Deskripsi" wide>
          <textarea required rows={4} maxLength={3000} value={f.description} onChange={set('description')} className="input" />
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="label">
            Varian {kind === 'gear' ? 'per unit' : 'per peserta'} <span className="font-normal text-ink-3">— pemesan wajib memilih satu opsi tiap varian</span>
          </legend>
          <div className="space-y-2">
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <input aria-label="Nama varian" value={v.name} placeholder={kind === 'gear' ? 'Ukuran' : 'Ukuran kaos'} className="input"
                  onChange={(e) => setVariants(variants.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <input aria-label="Opsi, pisahkan dengan koma" value={v.options} placeholder="S, M, L, XL" className="input"
                  onChange={(e) => setVariants(variants.map((x, j) => (j === i ? { ...x, options: e.target.value } : x)))} />
                <button type="button" aria-label="Hapus varian" className="rounded-lg px-2 text-ink-3 hover:text-bad" onClick={() => setVariants(variants.filter((_, j) => j !== i))}>
                  <X size={16} />
                </button>
              </div>
            ))}
            <button type="button" className="link text-sm" onClick={() => setVariants([...variants, { name: '', options: '' }])}>+ Tambah varian</button>
          </div>
        </fieldset>

        <fieldset className="sm:col-span-2">
          <legend className="label">Foto (maks 6)</legend>
          <div className="flex flex-wrap gap-2">
            {images.map((src, i) => (
              <div key={src} className="relative size-20 overflow-hidden rounded-lg border border-line bg-paper-2">
                <img src={src} alt="" className="size-full object-cover" />
                {i === 0 && <span className="absolute bottom-0 inset-x-0 bg-ink/70 text-center text-[10px] text-paper">Sampul</span>}
                <button type="button" aria-label="Hapus foto" onClick={() => { setImages(images.filter((x) => x !== src)); setImagesDirty(true); }}
                  className="absolute right-1 top-1 rounded-full bg-card/90 p-0.5 text-ink hover:text-bad"><X size={12} /></button>
              </div>
            ))}
            {images.length < 6 && (
              <label className="flex size-20 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-line text-xs text-ink-3 hover:border-lake focus-within:border-lake">
                <ImagePlus size={18} />
                {uploading ? 'Unggah…' : 'Tambah'}
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading}
                  onChange={(e) => { addImages(e.target.files); e.target.value = ''; }} />
              </label>
            )}
          </div>
        </fieldset>
        {err && <div className="sm:col-span-2"><Notice tone="bad">{err}</Notice></div>}
      </div>

      <footer className="flex justify-end gap-2 border-t border-line px-6 py-4">
        <button type="button" className="btn-ghost" onClick={onCancel}>Batal</button>
        <button className="btn-dark" disabled={busy || uploading}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </footer>
    </form>
  );
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
