import { useCallback, useState, type ReactNode } from 'react';
import { AuthContext, type Role, type User } from './auth';

type Session = { user: User; authorization: string };

function request(path: string, authorization: string, options: RequestInit = {}) {
  const url = new URL(path, window.location.origin);
  if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/v1/')) {
    throw new Error('Expected a local banking API path');
  }
  const headers = new Headers(options.headers);
  headers.set('Authorization', authorization);
  return fetch(url, { ...options, headers, credentials: 'omit', cache: 'no-store', redirect: 'error' });
}

// Temporary until the team agrees on a current-user endpoint. These two banking
// routes return 400 for role denials. Accept only known pairs with a successful request.
async function resolveRole(authorization: string, signal: AbortSignal): Promise<Role | null> {
  const options = { method: 'HEAD', signal };
  const accounts = await request('/api/v1/accounts', authorization, options);
  if (accounts.status === 401) return null;
  const applications = await request('/api/v1/applications', authorization, options);
  if (applications.status === 401) return null;
  // A static host can return the HTML app shell with status 200 for unknown paths.
  for (const response of [accounts, applications]) {
    if (response.status === 200 && !response.headers.get('content-type')?.startsWith('application/json')) {
      throw new Error('Expected a banking API response');
    }
  }
  if (accounts.status === 200 && applications.status === 400) return 'CUSTOMER';
  if (accounts.status === 400 && applications.status === 200) return 'EMPLOYEE';
  if (accounts.status === 200 && applications.status === 200) return 'ADMIN';
  throw new Error(
    `Could not determine dashboard permissions. ` +
    `Accounts: HTTP ${accounts.status}, ` +
    `Applications: HTTP ${applications.status}`
);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);

  async function signIn(username: string, password: string, signal: AbortSignal) {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    const authorization = 'Basic ' + btoa(String.fromCharCode(...bytes));
    const role = await resolveRole(authorization, signal);
    if (!role) return false;
    signal.throwIfAborted();
    setSession({ user: { username, role }, authorization });
    return true;
  }

  const authenticatedFetch = useCallback(async (path: string, options?: RequestInit) => {
    if (!session) throw new Error('Sign in first');
    const response = await request(path, session.authorization, options);
    if (response.status === 401) {
      setSession(current => current === session ? null : current);
    }
    return response;
  }, [session]);

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null, signIn, signOut: () => setSession(null), authenticatedFetch,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
