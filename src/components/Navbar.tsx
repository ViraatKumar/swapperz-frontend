'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import UserMenu from '@/components/auth/UserMenu';
import { logout } from '@/lib/api/Auth';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.username) setUsername(data.username);
      })
      .catch(() => {});
  }, []);

  async function handleMobileLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Proceed to redirect even on error — tokens are cleared server-side
    }
    window.location.href = '/login';
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0">
              S
            </div>
            <span className="text-zinc-50">SwappingDudes</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/browse"
              className="text-zinc-400 hover:text-zinc-100 transition-colors font-medium text-sm"
            >
              Browse Games
            </Link>
            <Link
              href="/#how-it-works"
              className="text-zinc-400 hover:text-zinc-100 transition-colors font-medium text-sm"
            >
              How It Works
            </Link>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {username ? (
              <UserMenu username={username} />
            ) : (
              <Link
                href="/login"
                className="text-zinc-400 hover:text-zinc-100 transition-colors font-medium text-sm"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/list"
              className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
            >
              List a Game
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-zinc-400 hover:text-zinc-100 p-2 -mr-2"
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t border-zinc-800 py-4 flex flex-col gap-1">
            <Link
              href="/browse"
              className="text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/50 font-medium px-3 py-2.5 rounded-lg transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Browse Games
            </Link>
            <Link
              href="/#how-it-works"
              className="text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/50 font-medium px-3 py-2.5 rounded-lg transition-colors"
              onClick={() => setIsOpen(false)}
            >
              How It Works
            </Link>

            <div className="flex flex-col gap-2 pt-3 mt-1 border-t border-zinc-800">
              {username ? (
                <>
                  {/* Inline avatar row */}
                  <div className="flex items-center gap-3 px-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-bold shrink-0 select-none">
                      {username.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-zinc-200 truncate">{username}</span>
                  </div>

                  {/* Mobile logout button */}
                  <button
                    onClick={handleMobileLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 font-medium px-3 py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg
                      className="w-4 h-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    {loggingOut ? 'Signing out…' : 'Sign out'}
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="text-zinc-300 hover:text-zinc-100 font-medium px-3 py-2.5 rounded-lg transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Sign In
                </Link>
              )}

              <Link
                href="/list"
                className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-4 py-3 rounded-lg transition-colors text-center"
                onClick={() => setIsOpen(false)}
              >
                List a Game
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
