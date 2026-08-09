'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getRentals, acceptRental, cancelRental, returnRental } from '@/lib/api/Rentals';
import { RentalResponse, RentalStatus } from '@/types';

const statusStyles: Record<RentalStatus, React.CSSProperties> = {
  PENDING: { backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', border: '1px solid rgba(245, 158, 11, 0.3)' },
  ACTIVE: { backgroundColor: 'rgba(14, 165, 233, 0.2)', color: '#7dd3fc', border: '1px solid rgba(14, 165, 233, 0.3)' },
  RETURNED: { backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.3)' },
  CANCELLED: { backgroundColor: 'rgba(82, 82, 91, 0.2)', color: '#a1a1aa', border: '1px solid rgba(82, 82, 91, 0.3)' },
};

const platformLabels: Record<string, string> = {
  PLAYSTATION_5: 'PS5',
  PLAYSTATION_4: 'PS4',
  PLAYSTATION_3: 'PS3',
  XBOX_SERIES_X_S: 'Xbox X|S',
  XBOX_ONE: 'Xbox One',
  XBOX_360: 'Xbox 360',
  NINTENDO_SWITCH: 'Switch',
  NINTENDO_SWITCH_2: 'Switch 2',
  NINTENDO_3DS: '3DS',
  PC_WINDOWS: 'PC',
  MAC: 'Mac',
  IOS: 'iOS',
  ANDROID: 'Android',
};

function fmtPlatform(k: string) {
  return platformLabels[k] ?? k.replace(/_/g, ' ');
}

function fmtDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface RentalCardProps {
  rental: RentalResponse;
  currentUsername: string | null;
  onAction: (rentalId: string, action: string) => Promise<void>;
  actioning: string | null;
}

function RentalCard({ rental, currentUsername, onAction, actioning }: RentalCardProps) {
  const isOwner = rental.owner_username === currentUsername;
  const counterparty = isOwner ? rental.renter_username : rental.owner_username;
  const isBusy = actioning === rental.rental_id;

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
            {isOwner ? 'Lending to ' : 'Renting from '}
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>@{counterparty}</span>
          </p>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{rental.game_name}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>{fmtPlatform(rental.platform)}</p>
        </div>
        <span style={{ flexShrink: 0, fontSize: '0.75rem', fontWeight: 600, padding: '0.25rem 0.625rem', borderRadius: '9999px', ...statusStyles[rental.status] }}>
          {rental.status.charAt(0) + rental.status.slice(1).toLowerCase()}
        </span>
      </div>

      {/* Dates */}
      {(rental.rental_start_date || rental.rental_end_date) && (
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Start: </span>
            <span style={{ color: 'var(--text-primary)' }}>{fmtDate(rental.rental_start_date)}</span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>End: </span>
            <span style={{ color: 'var(--text-primary)' }}>{fmtDate(rental.rental_end_date)}</span>
          </div>
        </div>
      )}

      {rental.returned_at && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Returned: {fmtDate(rental.returned_at)}</p>
      )}

      {/* Notes */}
      {rental.notes && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', fontStyle: 'italic' }}>
          &ldquo;{rental.notes}&rdquo;
        </p>
      )}

      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fmtDate(rental.created_date)}</p>

      {/* Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.25rem', borderTop: '1px solid var(--glass-border)' }}>
        {/* Owner: PENDING → Accept / Cancel */}
        {isOwner && rental.status === 'PENDING' && (
          <>
            <button
              onClick={() => void onAction(rental.rental_id, 'accept')}
              disabled={isBusy}
              style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: '#047857', color: '#fff', fontSize: '0.75rem', fontWeight: 600, border: 'none', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1, transition: 'all 0.2s' }}
            >
              {isBusy ? '…' : 'Accept'}
            </button>
            <button
              onClick={() => void onAction(rental.rental_id, 'cancel')}
              disabled={isBusy}
              style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, border: '1px solid var(--glass-border)', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1, transition: 'all 0.2s' }}
            >
              {isBusy ? '…' : 'Cancel'}
            </button>
          </>
        )}

        {/* Renter: PENDING → Cancel */}
        {!isOwner && rental.status === 'PENDING' && (
          <button
            onClick={() => void onAction(rental.rental_id, 'cancel')}
            disabled={isBusy}
            style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, border: '1px solid var(--glass-border)', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1, transition: 'all 0.2s' }}
          >
            {isBusy ? '…' : 'Cancel Request'}
          </button>
        )}

        {/* Owner: ACTIVE → Mark Returned */}
        {isOwner && rental.status === 'ACTIVE' && (
          <button
            onClick={() => void onAction(rental.rental_id, 'return')}
            disabled={isBusy}
            style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: '#0369a1', color: '#fff', fontSize: '0.75rem', fontWeight: 600, border: 'none', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1, transition: 'all 0.2s' }}
          >
            {isBusy ? '…' : 'Mark as Returned'}
          </button>
        )}

        {/* Link to listing */}
        <Link
          href={`/listing/${rental.listing_id}`}
          style={{ padding: '0.5rem 0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 500, border: '1px solid var(--glass-border)', textDecoration: 'none', transition: 'all 0.2s' }}
        >
          View listing
        </Link>
      </div>
    </div>
  );
}

export default function RentalsPage() {
  const [rentals, setRentals] = useState<RentalResponse[]>([]);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [tab, setTab] = useState<'asRenter' | 'asOwner'>('asRenter');
  const [loadState, setLoadState] = useState<'loading' | 'done' | 'error'>('loading');
  const [actioning, setActioning] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const [rentalsData, meRes] = await Promise.all([
        getRentals(),
        fetch('/api/auth/me'),
      ]);
      const me = meRes.ok ? (await meRes.json() as { username?: string }) : null;
      setCurrentUsername(me?.username ?? null);
      setRentals(rentalsData);
      setLoadState('done');
    } catch {
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAction(rentalId: string, action: string) {
    setActioning(rentalId);
    setActionError('');
    try {
      let updated: RentalResponse;
      if (action === 'accept') updated = await acceptRental(rentalId);
      else if (action === 'cancel') updated = await cancelRental(rentalId);
      else updated = await returnRental(rentalId);

      setRentals((prev) => prev.map((r) => (r.rental_id === rentalId ? updated : r)));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Action failed. Please try again.';
      setActionError(msg);
    } finally {
      setActioning(null);
    }
  }

  const asRenter = rentals.filter((r) => r.renter_username === currentUsername);
  const asOwner = rentals.filter((r) => r.owner_username === currentUsername);
  const displayed = tab === 'asRenter' ? asRenter : asOwner;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Rentals</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Track your rentals and lending</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.25rem' }}>
        {([['asRenter', 'Renting', asRenter.length], ['asOwner', 'Lending', asOwner.length]] as const).map(([key, label, count]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              flex: 1,
              padding: '0.5rem 0',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: 500,
              transition: 'all 0.2s',
              backgroundColor: tab === key ? 'rgba(255,255,255,0.1)' : 'transparent',
              color: tab === key ? 'var(--text-primary)' : 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {actionError && (
        <div style={{ fontSize: '0.875rem', color: '#f87171', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.75rem', padding: '0.625rem 1rem' }}>
          {actionError}
        </div>
      )}

      {loadState === 'loading' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-panel" style={{ height: '10rem', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
          ))}
        </div>
      )}

      {loadState === 'error' && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.75rem' }}>Failed to load rentals</p>
          <button onClick={() => void load()} style={{ color: 'var(--brand-primary)', fontSize: '0.875rem', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      )}

      {loadState === 'done' && displayed.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>
            No {tab === 'asRenter' ? 'active rentals' : 'games being lent'}
          </p>
          {tab === 'asRenter' && (
            <Link href="/browse" style={{ color: 'var(--brand-primary)', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none' }}>
              Browse games to rent
            </Link>
          )}
        </div>
      )}

      {loadState === 'done' && displayed.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {displayed.map((rental) => (
            <RentalCard
              key={rental.rental_id}
              rental={rental}
              currentUsername={currentUsername}
              onAction={handleAction}
              actioning={actioning}
            />
          ))}
        </div>
      )}
    </div>
  );
}
