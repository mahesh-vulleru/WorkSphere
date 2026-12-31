export type AuthRole = 'Admin' | 'Client' | 'Freelancer' | 'Support';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  status: 'Active' | 'Suspended';
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const AUTH_API_URL = API_BASE_URL.endsWith('/v1') ? `${API_BASE_URL}/auth` : `${API_BASE_URL}/v1/auth`;
const TOKEN_STORAGE_KEY = 'worksphere_auth_token';
const USER_STORAGE_KEY = 'worksphere_auth_user';

export const ROLE_DASHBOARD_PATHS: Record<AuthRole, string> = {
  Admin: '/admin',
  Client: '/client',
  Freelancer: '/freelancer',
  Support: '/support',
};

export async function loginWithCredentials(
  email: string,
  password: string,
  rememberMe = true
): Promise<AuthResponse> {
  const response = await fetch(`${AUTH_API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = (await response.json()) as AuthResponse & { message?: string };
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Invalid email or password.');
  }

  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(TOKEN_STORAGE_KEY, data.token);
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
  return data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  role: 'Client' | 'Freelancer';
}): Promise<AuthResponse> {
  const response = await fetch(`${AUTH_API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as AuthResponse & { message?: string };
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Registration failed.');
  }

  localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
  return data;
}

export function getDashboardPathForRole(role: AuthRole): string {
  return ROLE_DASHBOARD_PATHS[role] || '/';
}

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  const response = await fetch(`${AUTH_API_URL}/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || 'Unable to send reset link. Please try again.');
  }

  return {
    message:
      data.message || 'If an account with that email exists, a password reset link has been sent.',
  };
}
