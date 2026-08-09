import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:5001';

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get('sd_refresh')?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${BACKEND_URL}/auth/v1/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    return NextResponse.json({ error: 'Backend unreachable' }, { status: 502 });
  }

  if (!backendRes.ok) {
    return NextResponse.json({ error: 'Refresh failed' }, { status: 401 });
  }

  const envelope = await backendRes.json() as {
    success?: boolean;
    data?: { jwt_token?: string; refresh_token?: string };
    jwt_token?: string;
    refresh_token?: string;
  };
  // Unwrap the backend response envelope if present
  const data = envelope.data ?? envelope;

  if (!data.jwt_token) {
    return NextResponse.json({ error: 'Invalid refresh response' }, { status: 502 });
  }

  // Store the new tokens
  cookieStore.set('auth_token', data.jwt_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 15,
  });

  if (data.refresh_token) {
    cookieStore.set('sd_refresh', data.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return NextResponse.json({ ok: true });
}
