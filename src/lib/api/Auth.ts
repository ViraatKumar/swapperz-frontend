import api from '../BASE';

const AUTH_BASE = '/auth/v1';

export class AuthError extends Error {
  constructor(public statusCode: number | null, message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

async function storeTokens(jwtToken: string, refreshToken: string): Promise<void> {
  const res = await fetch('/api/auth/set-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: jwtToken, refreshToken }),
  });
  if (!res.ok) {
    throw new AuthError(null, 'Failed to establish session. Please try again.');
  }
}

export async function login(username: string, password: string): Promise<void> {
  try {
    const { data } = await api.post<{ jwt_token: string; refresh_token: string }>(
      `${AUTH_BASE}/user-login`,
      { username, password }
    );
    await storeTokens(data.jwt_token, data.refresh_token);
  } catch (err: unknown) {
    if (err instanceof AuthError) throw err;
    const status = (err as { response?: { status?: number } }).response?.status;
    if (status === 401 || status === 400) {
      throw new AuthError(status, 'Invalid username or password.');
    }
    throw new AuthError(status ?? null, 'Something went wrong. Please try again.');
  }
}

export async function signup(
  username: string,
  email: string,
  password: string
): Promise<void> {
  try {
    await api.post(`${AUTH_BASE}/user-register`, { username, email, password });
    await login(username, password);
  } catch (err: unknown) {
    if (err instanceof AuthError) throw err;
    const status = (err as { response?: { status?: number } }).response?.status;
    if (status === 409) {
      throw new AuthError(409, 'Username or email is already taken.');
    }
    throw new AuthError(
      status ?? null,
      'Registration failed. Please try again.'
    );
  }
}

/** Returns true if the username is already taken. */
export async function checkUsernameExists(username: string): Promise<boolean> {
  const { data } = await api.get<{ payload: boolean }>(
    `${AUTH_BASE}/username-exists`,
    { params: { username } }
  );
  return data.payload;
}

export async function logout(): Promise<void> {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  if (!res.ok) {
    throw new AuthError(null, 'Failed to sign out. Please try again.');
  }
}

export async function forgotPassword(email: string): Promise<void> {
  try {
    await api.post(`${AUTH_BASE}/forgot-password`, { email });
  } catch (err: unknown) {
    if (err instanceof AuthError) throw err;
    const status = (err as { response?: { status?: number } }).response?.status;
    // Backend returns 200 even for unknown emails; any non-success is unexpected
    throw new AuthError(status ?? null, 'Something went wrong. Please try again.');
  }
}

export async function resetPassword(
  token: string,
  newPassword: string
): Promise<void> {
  try {
    await api.post(`${AUTH_BASE}/reset-password`, {
      token,
      new_password: newPassword,
    });
  } catch (err: unknown) {
    if (err instanceof AuthError) throw err;
    const status = (err as { response?: { status?: number } }).response?.status;
    if (status === 401) {
      throw new AuthError(401, 'This reset link is invalid or has expired.');
    }
    throw new AuthError(status ?? null, 'Something went wrong. Please try again.');
  }
}
