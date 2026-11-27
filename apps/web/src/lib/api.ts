export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

const call = (path: string, init: RequestInit) => fetch(`/api${path}`, { credentials: 'include', ...init });

/** Fetch helper: JSON in/out, cookies included, one silent token refresh on 401. */
export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const init: RequestInit = { method: opts.method ?? (opts.body !== undefined || opts.form ? 'POST' : 'GET') };
  if (opts.form) init.body = opts.form;
  else if (opts.body !== undefined) {
    init.body = JSON.stringify(opts.body);
    init.headers = { 'Content-Type': 'application/json' };
  }
  let res = await call(path, init);
  if (res.status === 401 && !path.startsWith('/auth/')) {
    const r = await call('/auth/refresh', { method: 'POST' });
    if (r.ok) res = await call(path, init);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Request failed', data?.details);
  return data as T;
}
