/** Use the Vite proxy locally and the same HTTPS origin as the frontend in production. */
export async function apiFetch(path: `/api/${string}`, options: RequestInit = {}) {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    // The browser attaches the HttpOnly session cookie. React only reads the CSRF token and
    // echoes it on writes. Reading it here also handles token rotation after login or logout.
    const response = await fetch('/api/v1/csrf', { cache: 'no-store', signal: options.signal });
    if (!response.ok) throw new Error('Could not prepare the request.');
    const csrf: { headerName: string; token: string } = await response.json();
    headers.set(csrf.headerName, csrf.token);
  }

  return fetch(path, { ...options, headers, credentials: 'same-origin', cache: 'no-store' });
}
