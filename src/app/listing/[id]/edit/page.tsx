import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import Footer from '@/components/layout/Footer';
import EditListingClient from './EditListingClient';
import { Listing, UserDetails } from '@/types';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:5001';

function unwrapEnvelope<T>(json: unknown): T {
  if (json !== null && typeof json === 'object' && 'data' in (json as object)) {
    return (json as { data: T }).data;
  }
  return json as T;
}

async function fetchListing(id: string, token: string): Promise<Listing | null> {
  const res = await fetch(`${BACKEND_URL}/api/v1/listings/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch listing: ${res.status}`);
  return unwrapEnvelope<Listing>(await res.json());
}

async function fetchCurrentUser(token: string): Promise<UserDetails | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/user/v1/user-details`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return unwrapEnvelope<UserDetails>(await res.json());
  } catch {
    return null;
  }
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditListingPage({ params }: PageProps) {
  const { id } = await params;
  const token = (await cookies()).get('auth_token')?.value ?? '';

  if (!token) {
    redirect('/login');
  }

  let listing: Listing | null = null;
  let currentUser: UserDetails | null = null;

  try {
    [listing, currentUser] = await Promise.all([
      fetchListing(id, token),
      fetchCurrentUser(token),
    ]);
  } catch {
    // listing stays null — will 404 below
  }

  if (!listing) {
    notFound();
  }

  // Only the owner can edit — compare by username
  if (!currentUser || currentUser.username !== listing.username) {
    redirect('/browse');
  }

  return (
    <>
      <main style={{ padding: '6rem 1rem 4rem 1rem', minHeight: 'calc(100vh - 4rem)' }}>
        <div style={{ maxWidth: '36rem', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '2rem' }}>
            <Link
              href={`/listing/${listing.listing_id}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--text-muted)', textDecoration: 'none', marginBottom: '1rem', transition: 'color 0.2s' }}
            >
              <svg style={{ width: '1rem', height: '1rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Listing
            </Link>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Edit Listing</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{listing.game_name}</p>
          </div>

          <EditListingClient listing={listing} />
        </div>
      </main>

      <Footer />
    </>
  );
}
