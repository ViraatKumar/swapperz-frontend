'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { getUserDetails } from '@/lib/api/Users';
import { logout } from '@/lib/api/Auth';
import type { UserDetails } from '@/types';
import CopyableText from '../ui/CopyableText';

interface UserMenuProps {
  username: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert snake_case / camelCase key to Title Case words */
function formatKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Try to extract a human-readable string from an object in a role/name/label field */
function extractLabel(obj: Record<string, unknown>): string | null {
  for (const field of ['role', 'name', 'label', 'title', 'value']) {
    const v = obj[field];
    if (typeof v === 'string' || typeof v === 'number') return String(v);
  }
  return null;
}

/** Render a single value into a React node */
function renderValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "-"
  }

  // if (Array.isArray(value)) {
  //   // Check if it is an array of objects that can yield badges
  //   const allObjects = value.every(
  //     (item) => typeof item === 'object' && item !== null && !Array.isArray(item)
  //   );
  //   if (allObjects && value.length > 0) {
  //     const labels = (value as Record<string, unknown>[]).map(
  //       (item, idx) => extractLabel(item) ?? `item ${idx + 1}`
  //     );
  //     return (
  //       <span className="flex flex-wrap gap-1">
  //         {labels.map((label) => (
  //           <span
  //             key={label}
  //             className="bg-zinc-800 text-zinc-300 text-xs px-2 py-0.5 rounded-full"
  //           >
  //             {label}
  //           </span>
  //         ))}
  //       </span>
  //     );
  //   }
  // }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

// ---------------------------------------------------------------------------
// Skeleton rows shown while loading
// ---------------------------------------------------------------------------

function SkeletonRows() {
  return (
    <div className="px-4 py-3 flex flex-col gap-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <div className="animate-pulse bg-zinc-800 rounded h-3 w-20" />
          <div className="animate-pulse bg-zinc-800 rounded h-4 w-40" />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sign-out icon
// ---------------------------------------------------------------------------

function SignOutIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function UserMenu({ username }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [details, setDetails] = useState<UserDetails | null>(null);
  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [loggingOut, setLoggingOut] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const initial = username.charAt(0).toUpperCase();

  // Fetch user details lazily the first time the dropdown opens
  const fetchDetails = useCallback(async () => {
    if (loadState !== 'idle') return;
    setLoadState('loading');
    try {
      const data = await getUserDetails();
      setDetails(data);
      setLoadState('done');
    } catch {
      setLoadState('error');
    }
  }, [loadState]);

  // Open/close
  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) fetchDetails();
      return next;
    });
  }, [fetchDetails]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsOpen(false);
    }
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [isOpen]);

  // Logout handler
  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Proceed to redirect even on error — tokens are cleared server-side
    }
    window.location.href = '/login';
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Avatar trigger button */}
      <button
        onClick={toggleOpen}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-zinc-800/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        {/* Avatar circle */}
        <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0 select-none">
          {initial}
        </div>
        {/* Username */}
        <span className="text-sm font-medium text-zinc-200 max-w-[120px] truncate">
          {username}
        </span>
        {/* Chevron */}
        <svg
          className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 z-50 min-w-[280px] bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white text-base font-bold shrink-0 select-none">
              {initial}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-zinc-100 truncate">{username}</span>
              <span className="text-xs text-zinc-500">User details</span>
            </div>
          </div>

          <div className="border-t border-zinc-800" />

          {/* User details section */}
          {loadState === 'loading' && <SkeletonRows />}

          {loadState === 'error' && (
            <div className="px-4 py-4 text-sm text-zinc-500">Could not load details</div>
          )}

          {loadState === 'done' && details && (
            <div className="px-4 py-3 flex flex-col gap-3">
              {(Object.entries(details) as [string, unknown][])
                .filter(([key]) => key !== 'password')
                .map(([key, value]) => (
                  <div key={key} className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-xs text-zinc-500 uppercase tracking-wide">
                      {formatKey(key)}
                    </span>
                    <div className="text-sm text-zinc-200 min-w-0"><CopyableText value={renderValue(value)} /></div>
                  </div>
                ))}
            </div>
          )}

          <div className="border-t border-zinc-800" />

          {/* Quick links */}
          <div className="px-2 py-2 flex flex-col gap-0.5">
            {[
              { href: '/profile', label: 'Profile & Settings' },
              { href: '/my-listings', label: 'My Listings' },
              { href: '/trades', label: 'Trades' },
              { href: '/rentals', label: 'Rentals' },
              { href: '/wishlist', label: 'Wishlist' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className="flex items-center px-3 py-2 rounded-xl text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="border-t border-zinc-800" />

          {/* Logout button */}
          <div className="px-2 py-2">
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SignOutIcon />
              {loggingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
