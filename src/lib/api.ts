// Thin fetch wrapper around the Sahabat Mendaki API.

// Production builds always talk to the deployed API, so the Vercel project
// needs no env var. NEXT_PUBLIC_API_BASE_URL only matters for local dev.
const PROD_API = 'https://sahabat-mendaki-backend.vercel.app';
export const API_URL =
  process.env.NODE_ENV === 'production'
    ? PROD_API
    : (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function token() {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('jwt');
  } catch {
    return null;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const t = token();
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && t && typeof window !== 'undefined') {
      // Expired session: clear it so the UI falls back to the login prompt.
      localStorage.removeItem('jwt');
      localStorage.removeItem('user');
    }
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    throw new ApiError(res.status, msg || 'Terjadi kesalahan. Coba lagi.');
  }
  return data as T;
}

export const api = {
  get: <T = any>(path: string, params?: Record<string, string | number | undefined | null>) => {
    const qs = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v !== undefined && v !== null && v !== '')
            .map(([k, v]) => [k, String(v)]),
        ).toString()
      : '';
    return request<T>('GET', qs ? `${path}?${qs}` : path);
  },
  post: <T = any>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T = any>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T = any>(path: string, body: unknown) => request<T>('PATCH', path, body),
  del: <T = any>(path: string) => request<T>('DELETE', path),
};

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kesalahan. Coba lagi.');

// Uploads through a one-time signed URL issued by the API.
export async function uploadImage(file: File | Blob, folder: 'proofs' | 'gear' | 'services' | 'avatars') {
  const contentType = file.type || 'image/jpeg';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
    throw new Error('Format gambar harus JPG, PNG, atau WEBP.');
  }
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran gambar maksimal 5 MB.');

  const { uploadUrl, publicUrl } = await api.post<{ uploadUrl: string; publicUrl: string }>('/uploads/sign', {
    folder,
    contentType,
  });
  const form = new FormData();
  form.append('cacheControl', '3600');
  form.append('', file);
  const res = await fetch(uploadUrl, { method: 'PUT', body: form, headers: { 'x-upsert': 'false' } });
  if (!res.ok) throw new Error('Upload gagal. Coba lagi.');
  return publicUrl;
}
