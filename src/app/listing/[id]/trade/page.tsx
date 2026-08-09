'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getListing, getMyListings } from '@/lib/api/Listings';
import { createTrade } from '@/lib/api/Trades';
import { Listing } from '@/types';

const platformLabels: Record<string, string> = {
  PLAYSTATION_5: 'PlayStation 5',
  PLAYSTATION_4: 'PlayStation 4',
  PLAYSTATION_3: 'PlayStation 3',
  XBOX_SERIES_X_S: 'Xbox Series X|S',
  XBOX_ONE: 'Xbox One',
  XBOX_360: 'Xbox 360',
  NINTENDO_SWITCH: 'Nintendo Switch',
  NINTENDO_SWITCH_2: 'Nintendo Switch 2',
  NINTENDO_3DS: 'Nintendo 3DS',
  PC_WINDOWS: 'PC (Windows)',
  MAC: 'Mac',
  IOS: 'iOS',
  ANDROID: 'Android',
};

function fmtPlatform(key: string) {
  return platformLabels[key] ?? key.replace(/_/g, ' ');
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TradeInitiatePage({ params }: PageProps) {
  const { id: listingId } = use(params);
  const router = useRouter();

  const [targetListing, setTargetListing] = useState<Listing | null>(null);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [selectedListingId, setSelectedListingId] = useState('');
  const [notes, setNotes] = useState('');
  const [loadState, setLoadState] = useState<'loading' | 'done' | 'error'>('loading');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const [target, mine] = await Promise.all([
        getListing(listingId),
        getMyListings({ size: 100 }),
      ]);
      setTargetListing(target);
      const tradeable = mine.content.filter(
        (l) =>
          l.offer_types.includes('TRADE') &&
          l.item_status === 'AVAILABLE' &&
          l.listing_state === 'ACTIVE',
      );
      setMyListings(tradeable);
      setLoadState('done');
    } catch {
      setLoadState('error');
    }
  }, [listingId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedListingId) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const trade = await createTrade({
        offered_listing_id: selectedListingId,
        requested_listing_id: listingId,
        notes: notes.trim() || undefined,
      });
      router.push(`/trades?highlight=${trade.trade_id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to send trade offer. Please try again.';
      setSubmitError(msg);
      setIsSubmitting(false);
    }
  }

  if (loadState === 'loading') {
    return (
      <>
        <main style={{ padding: '6rem 1rem 4rem 1rem', minHeight: 'calc(100vh - 4rem)' }}>
          <div style={{ maxWidth: '36rem', margin: '0 auto' }}>
            <div className="glass-panel" style={{ height: '12rem', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
          </div>
        </main>
      </>
    );
  }

  if (loadState === 'error' || !targetListing) {
    return (
      <>
        <main style={{ padding: '6rem 1rem 4rem 1rem', minHeight: 'calc(100vh - 4rem)' }}>
          <div style={{ maxWidth: '36rem', margin: '0 auto', textAlign: 'center', padding: '6rem 0' }}>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.75rem' }}>Failed to load listing</p>
            <button onClick={() => void load()} style={{ color: 'var(--brand-primary)', fontSize: '0.875rem', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
              Try again
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <main style={{ padding: '6rem 1rem 4rem 1rem', minHeight: 'calc(100vh - 4rem)' }}>
        <div style={{ maxWidth: '36rem', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Back */}
          <Link
            href={`/listing/${listingId}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s', animation: 'fade-slide-up 0.38s ease-out both', animationDelay: '0ms' }}
            onMouseOver={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <svg style={{ width: '1rem', height: '1rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to listing
          </Link>

          <div style={{ animation: 'fade-slide-up 0.38s ease-out both', animationDelay: '60ms' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Offer a Trade</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Pick one of your listings to offer in exchange.
            </p>
          </div>

          {/* Target listing summary */}
          <div
            className="glass-panel"
            style={{ padding: '1.25rem', animation: 'fade-slide-up 0.38s ease-out both', animationDelay: '120ms' }}
          >
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginBottom: '0.75rem' }}>You want</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{targetListing.game_name}</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
                  {fmtPlatform(targetListing.platform)} · {targetListing.condition.charAt(0) + targetListing.condition.slice(1).toLowerCase()} · @{targetListing.username}
                </p>
              </div>
            </div>
          </div>

          {/* Animated exchange connector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '-0.5rem 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, rgba(139, 92, 246, 0.2), transparent)' }} />
            <div style={{ animation: 'swap-x 1.6s ease-in-out infinite', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <svg style={{ width: '0.75rem', height: '0.75rem', color: '#8b5cf6' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, rgba(139, 92, 246, 0.2), transparent)' }} />
          </div>

          {/* Select own listing */}
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'fade-slide-up 0.38s ease-out both', animationDelay: '200ms' }}
          >
            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginBottom: '0.75rem' }}>You offer</p>

              {myListings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                    You have no active listings available for trading.
                  </p>
                  <Link
                    href="/listing/new"
                    style={{ color: 'var(--brand-primary)', fontWeight: 500, fontSize: '0.875rem', textDecoration: 'none' }}
                  >
                    Create a listing
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {myListings.map((l) => (
                    <label
                      key={l.listing_id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        border: selectedListingId === l.listing_id ? '1px solid #8b5cf6' : '1px solid var(--glass-border)',
                        backgroundColor: selectedListingId === l.listing_id ? 'rgba(139, 92, 246, 0.1)' : 'rgba(255,255,255,0.02)',
                        boxShadow: selectedListingId === l.listing_id ? '0 0 20px rgba(139, 92, 246, 0.2)' : 'none',
                        transform: selectedListingId === l.listing_id ? 'scale(1.01)' : 'scale(1)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease-in-out'
                      }}
                      onMouseOver={(e) => {
                        if (selectedListingId !== l.listing_id) {
                          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (selectedListingId !== l.listing_id) {
                          e.currentTarget.style.borderColor = 'var(--glass-border)';
                        }
                      }}
                    >
                      <input
                        type="radio"
                        name="offered_listing"
                        value={l.listing_id}
                        checked={selectedListingId === l.listing_id}
                        onChange={() => setSelectedListingId(l.listing_id)}
                        style={{ width: '1rem', height: '1rem', accentColor: '#8b5cf6', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.game_name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
                          {fmtPlatform(l.platform)} · {l.condition.charAt(0) + l.condition.slice(1).toLowerCase()}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>
                Note <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. I can ship next week, mint condition disc..."
                rows={3}
                maxLength={500}
                style={{ width: '100%', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.75rem 1rem', color: 'var(--text-primary)', fontSize: '0.875rem', resize: 'none', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => { e.target.style.borderColor = '#8b5cf6'; e.target.style.boxShadow = '0 0 0 1px rgba(139, 92, 246, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {submitError && (
              <div style={{ fontSize: '0.875rem', color: '#f87171', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.75rem', padding: '0.625rem 1rem' }}>
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !selectedListingId || myListings.length === 0}
              style={{ width: '100%', padding: '0.75rem 0', borderRadius: '0.75rem', backgroundColor: '#7c3aed', color: '#fff', fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: (isSubmitting || !selectedListingId || myListings.length === 0) ? 'not-allowed' : 'pointer', opacity: (isSubmitting || !selectedListingId || myListings.length === 0) ? 0.5 : 1, transition: 'all 0.2s' }}
              onMouseOver={(e) => { if (!isSubmitting && selectedListingId && myListings.length > 0) e.currentTarget.style.backgroundColor = '#6d28d9'; }}
              onMouseOut={(e) => { if (!isSubmitting && selectedListingId && myListings.length > 0) e.currentTarget.style.backgroundColor = '#7c3aed'; }}
            >
              {isSubmitting ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <svg style={{ width: '1rem', height: '1rem', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
                    <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Sending offer…
                </span>
              ) : 'Send Trade Offer'}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
