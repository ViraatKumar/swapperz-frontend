import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:5001';

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get('sd_refresh')?.value;

  // Best-effort: notify the backend to invalidate the refresh token
  if (refreshToken) {
    try {
      await fetch(`${BACKEND_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    } catch {
      // Ignore backend errors — we clear cookies regardless
    }
  }

  // Always clear both cookies
  cookieStore.delete('auth_token');
  cookieStore.delete('sd_refresh');

  return NextResponse.json({ ok: true });
}
