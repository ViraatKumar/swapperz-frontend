'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getTrades, acceptTrade, declineTrade, cancelTrade, completeTrade } from '@/lib/api/Trades';
import { TradeResponse, TradeStatus } from '@/types';

const statusStyles: Record<TradeStatus, React.CSSProperties> = {
  PENDING: { backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', border: '1px solid rgba(245, 158, 11, 0.3)' },
  ACCEPTED: { backgroundColor: 'rgba(14, 165, 233, 0.2)', color: '#7dd3fc', border: '1px solid rgba(14, 165, 233, 0.3)' },
  COMPLETED: { backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.3)' },
  DECLINED: { backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.3)' },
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

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
}

function Spinner() {
  return (
    <svg style={{ width: '0.875rem', height: '0.875rem', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
      <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

interface TradeCardProps {
  trade: TradeResponse;
  currentUsername: string | null;
  onAction: (tradeId: string, action: string) => Promise<void>;
  actioning: string | null;
  index: number;
}

function TradeCard({ trade, currentUsername, onAction, actioning, index }: TradeCardProps) {
  const isInitiator = trade.initiator_username === currentUsername;
  const counterparty = isInitiator ? trade.receiver_username : trade.initiator_username;
  const isBusy = actioning === trade.trade_id;
  const isPending = trade.status === 'PENDING';
  const isCompleted = trade.status === 'COMPLETED';

  return (
    <div
      className="glass-panel"
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        animation: 'fade-slide-up 0.38s ease-out both',
        animationDelay: `${index * 80}ms`,
        borderLeft: isCompleted ? '2px solid rgba(16, 185, 129, 0.4)' : undefined
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
            {isInitiator ? 'You offered → ' : 'Received from '}
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>@{counterparty}</span>
          </p>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{trade.offered_game_name}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>{fmtPlatform(trade.offered_platform)} · {trade.offered_condition.charAt(0) + trade.offered_condition.slice(1).toLowerCase()}</p>
        </div>
        <span style={{ position: 'relative', flexShrink: 0 }}>
          {isPending && (
            <span style={{ position: 'absolute', inset: 0, borderRadius: '9999px', backgroundColor: 'rgba(245, 158, 11, 0.2)', animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' }} />
          )}
          <span style={{ position: 'relative', fontSize: '0.75rem', fontWeight: 600, padding: '0.25rem 0.625rem', borderRadius: '9999px', ...statusStyles[trade.status] }}>
            {trade.status.charAt(0) + trade.status.slice(1).toLowerCase()}
          </span>
        </span>
      </div>

      {/* Exchange arrow */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ flex: 1, height: '1px', background: isPending ? 'linear-gradient(to right, var(--glass-border), rgba(139, 92, 246, 0.2), var(--glass-border))' : 'var(--glass-border)' }} />
        <svg
          style={{ width: '1rem', height: '1rem', flexShrink: 0, color: isPending ? '#8b5cf6' : 'var(--text-muted)', animation: 'swap-x 1.6s ease-in-out infinite' }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
        <div style={{ flex: 1, height: '1px', background: isPending ? 'linear-gradient(to right, var(--glass-border), rgba(139, 92, 246, 0.2), var(--glass-border))' : 'var(--glass-border)' }} />
      </div>

      {/* Requested game */}
      <div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>In exchange for</p>
        <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{trade.requested_game_name}</p>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>{fmtPlatform(trade.requested_platform)} · {trade.requested_condition.charAt(0) + trade.requested_condition.slice(1).toLowerCase()}</p>
      </div>

      {/* Notes */}
      {trade.notes && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', fontStyle: 'italic' }}>
          &ldquo;{trade.notes}&rdquo;
        </p>
      )}

      {/* Date */}
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fmtDate(trade.created_date)}</p>

      {/* Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.25rem', borderTop: '1px solid var(--glass-border)' }}>
        {!isInitiator && trade.status === 'PENDING' && (
          <>
            <button
              onClick={() => void onAction(trade.trade_id, 'accept')}
              disabled={isBusy}
              style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: '#047857', color: '#fff', fontSize: '0.75rem', fontWeight: 600, transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1, border: 'none' }}
            >
              {isBusy ? <Spinner /> : 'Accept'}
            </button>
            <button
              onClick={() => void onAction(trade.trade_id, 'decline')}
              disabled={isBusy}
              style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: '#f87171', fontSize: '0.75rem', fontWeight: 600, transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1 }}
            >
              {isBusy ? <Spinner /> : 'Decline'}
            </button>
          </>
        )}

        {isInitiator && trade.status === 'PENDING' && (
          <button
            onClick={() => void onAction(trade.trade_id, 'cancel')}
            disabled={isBusy}
            style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1 }}
          >
            {isBusy ? <Spinner /> : 'Cancel Offer'}
          </button>
        )}

        {trade.status === 'ACCEPTED' && (
          <button
            onClick={() => void onAction(trade.trade_id, 'complete')}
            disabled={isBusy}
            style={{ flex: 1, padding: '0.5rem 0', borderRadius: '0.5rem', backgroundColor: '#0369a1', color: '#fff', fontSize: '0.75rem', fontWeight: 600, transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? 0.5 : 1, border: 'none' }}
          >
            {isBusy ? <Spinner /> : 'Mark as Completed'}
          </button>
        )}

        <Link
          href={`/listing/${trade.requested_listing_id}`}
          style={{ padding: '0.5rem 0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 500, transition: 'background-color 0.2s', textDecoration: 'none' }}
        >
          View listing
        </Link>
      </div>
    </div>
  );
}

export default function TradesPage() {
  const [trades, setTrades] = useState<TradeResponse[]>([]);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const [loadState, setLoadState] = useState<'loading' | 'done' | 'error'>('loading');
  const [actioning, setActioning] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const [tradesData, meRes] = await Promise.all([
        getTrades(),
        fetch('/api/auth/me'),
      ]);
      const me = meRes.ok ? (await meRes.json() as { username?: string }) : null;
      setCurrentUsername(me?.username ?? null);
      setTrades(tradesData);
      setLoadState('done');
    } catch {
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAction(tradeId: string, action: string) {
    setActioning(tradeId);
    setActionError('');
    try {
      let updated: TradeResponse;
      if (action === 'accept') updated = await acceptTrade(tradeId);
      else if (action === 'decline') updated = await declineTrade(tradeId);
      else if (action === 'cancel') updated = await cancelTrade(tradeId);
      else updated = await completeTrade(tradeId);

      setTrades((prev) => prev.map((t) => (t.trade_id === tradeId ? updated : t)));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Action failed. Please try again.';
      setActionError(msg);
    } finally {
      setActioning(null);
    }
  }

  const sent = trades.filter((t) => t.initiator_username === currentUsername);
  const received = trades.filter((t) => t.receiver_username === currentUsername);
  const displayed = tab === 'sent' ? sent : received;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Trades</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Manage your trade offers</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.25rem' }}>
        {(['received', 'sent'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '0.5rem 0',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'capitalize',
              transition: 'all 0.2s',
              backgroundColor: tab === t ? 'rgba(255,255,255,0.1)' : 'transparent',
              color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            {t} {t === 'sent' ? `(${sent.length})` : `(${received.length})`}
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
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.75rem' }}>Failed to load trades</p>
          <button onClick={() => void load()} style={{ color: 'var(--brand-primary)', fontSize: '0.875rem', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      )}

      {loadState === 'done' && displayed.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>No {tab} trades</p>
          {tab === 'sent' && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Browse listings and send a trade offer to get started.
            </p>
          )}
          {tab === 'received' && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Nobody has sent you a trade offer yet.
            </p>
          )}
        </div>
      )}

      {loadState === 'done' && displayed.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {displayed.map((trade, index) => (
            <TradeCard
              key={trade.trade_id}
              trade={trade}
              currentUsername={currentUsername}
              onAction={handleAction}
              actioning={actioning}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
