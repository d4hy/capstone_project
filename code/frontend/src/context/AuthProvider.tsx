import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AuthContext, type CurrentUser } from '@/context/auth';
import { apiFetch } from '@/lib/api';

async function readCurrentUser(signal?: AbortSignal): Promise<CurrentUser | null> {
  const response = await apiFetch('/api/v1/me', { signal });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Could not read the current user.');
  return response.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    // A reload clears React state. /me rebuilds it from the server session without reading
    // the session cookie or retrieving credentials from browser storage.
    const controller = new AbortController();
    void readCurrentUser(controller.signal)
      .then(currentUser => { if (!controller.signal.aborted) setUser(currentUser); })
      .catch(() => { if (!controller.signal.aborted) setUnavailable(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function signIn(username: string, password: string) {
    // Spring Security's UsernamePasswordAuthenticationFilter reads URL-encoded form fields.
    // Keep the password in this request only. /me supplies the authoritative identity and role.
    const response = await apiFetch('/api/v1/login', {
      method: 'POST',
      body: new URLSearchParams({ username, password }),
    });
    if (response.status === 401) return null;
    if (!response.ok) throw new Error('Could not sign in.');
    const currentUser = await readCurrentUser();
    if (!currentUser) throw new Error('The server did not establish a session.');
    setUser(currentUser);
    setUnavailable(false);
    return currentUser;
  }

  async function signOut() {
    const response = await apiFetch('/api/v1/logout', { method: 'POST' });
    if (!response.ok) throw new Error('Could not sign out.');
    setUser(null);
  }

  const authenticatedFetch = useCallback(async (...args: Parameters<typeof apiFetch>) => {
    const response = await apiFetch(...args);
    // A restart or idle timeout can invalidate a session while the SPA is still open.
    if (response.status === 401) setUser(current => current === user ? null : current);
    return response;
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, unavailable, signIn, signOut, authenticatedFetch }}>
      {children}
    </AuthContext.Provider>
  );
}
