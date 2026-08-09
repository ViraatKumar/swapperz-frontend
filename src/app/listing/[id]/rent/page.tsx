'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getListing } from '@/lib/api/Listings';
import { createRental } from '@/lib/api/Rentals';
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

function fmtPlatform(k: string) {
  return platformLabels[k] ?? k.replace(/_/g, ' ');
}

function toIso(dateStr: string): string {
  return new Date(dateStr).toISOString();
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RentInitiatePage({ params }: PageProps) {
  const { id: listingId } = use(params);
  const router = useRouter();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'done' | 'error'>('loading');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [dateError, setDateError] = useState('');

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const data = await getListing(listingId);
      setListing(data);
      setLoadState('done');
    } catch {
      setLoadState('error');
    }
  }, [listingId]);

  useEffect(() => {
    void load();
  }, [load]);

  function validateDates(): boolean {
    if (startDate && endDate) {
      if (new Date(endDate) <= new Date(startDate)) {
        setDateError('End date must be after start date');
        return false;
      }
    }
    setDateError('');
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateDates()) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const rental = await createRental({
        listing_id: listingId,
        rental_start_date: startDate ? toIso(startDate) : undefined,
        rental_end_date: endDate ? toIso(endDate) : undefined,
        notes: notes.trim() || undefined,
      });
      router.push(`/rentals?highlight=${rental.rental_id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to request rental. Please try again.';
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

  if (loadState === 'error' || !listing) {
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
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseOver={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <svg style={{ width: '1rem', height: '1rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to listing
          </Link>

          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Request Rental</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Ask the owner to lend you their game.
            </p>
          </div>

          {/* Listing summary */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginBottom: '0.75rem' }}>You want to rent</p>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{listing.game_name}</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>
              {fmtPlatform(listing.platform)} · {listing.condition.charAt(0) + listing.condition.slice(1).toLowerCase()} · @{listing.username}
            </p>
            {listing.price !== null && (
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Rental price: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>${listing.price}</span></p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Rental Period <span style={{ textTransform: 'none', fontWeight: 400 }}>(optional)</span></p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Start date</label>
                  <input
                    type="date"
                    value={startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setDateError('');
                    }}
                    style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', color: 'var(--text-primary)', fontSize: '0.875rem', transition: 'all 0.2s', outline: 'none' }}
                    onFocus={(e) => { e.target.style.borderColor = '#0ea5e9'; e.target.style.boxShadow = '0 0 0 1px rgba(14, 165, 233, 0.3)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>End date</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setDateError('');
                    }}
                    style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', color: 'var(--text-primary)', fontSize: '0.875rem', transition: 'all 0.2s', outline: 'none' }}
                    onFocus={(e) => { e.target.style.borderColor = '#0ea5e9'; e.target.style.boxShadow = '0 0 0 1px rgba(14, 165, 233, 0.3)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>

              {dateError && <p style={{ fontSize: '0.75rem', color: '#f87171' }}>{dateError}</p>}
            </div>

            {/* Notes */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>
                Note <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Will return by end of month, I'm in the same city..."
                rows={3}
                maxLength={500}
                style={{ width: '100%', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.75rem 1rem', color: 'var(--text-primary)', fontSize: '0.875rem', resize: 'none', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => { e.target.style.borderColor = '#0ea5e9'; e.target.style.boxShadow = '0 0 0 1px rgba(14, 165, 233, 0.3)'; }}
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
              disabled={isSubmitting}
              style={{ width: '100%', padding: '0.75rem 0', borderRadius: '0.75rem', backgroundColor: '#0284c7', color: '#fff', fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.5 : 1, transition: 'all 0.2s' }}
              onMouseOver={(e) => { if (!isSubmitting) e.currentTarget.style.backgroundColor = '#0369a1'; }}
              onMouseOut={(e) => { if (!isSubmitting) e.currentTarget.style.backgroundColor = '#0284c7'; }}
            >
              {isSubmitting ? 'Requesting…' : 'Request Rental'}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
