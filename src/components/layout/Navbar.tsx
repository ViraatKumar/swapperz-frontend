'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
  href: string;
  label: string;
  match: (path: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home', match: (p) => p === '/' },
  { href: '/browse', label: 'Browse', match: (p) => p.startsWith('/browse') },
  { href: '/vault', label: 'My Vault', match: (p) => p.startsWith('/vault') },
  { href: '/discover', label: 'Discover', match: (p) => p.startsWith('/discover') },
];

const HIDE_ON = ['/login', '/signup', '/forgot-password', '/reset-password'];

export default function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) closeMenu();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeMenu();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, closeMenu]);

  const closeAll = useCallback(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, []);

  if (HIDE_ON.some((p) => pathname.startsWith(p))) return null;

  const displayName = user?.display_name || user?.username || '';
  const initial = displayName.charAt(0).toUpperCase() || '?';

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        height: 'var(--nav-h)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        background: 'rgba(5, 6, 10, 0.72)',
        borderBottom: '1px solid var(--vault-line)',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--container-max)',
          margin: '0 auto',
          padding: '0 var(--s-6)',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--s-6)',
        }}
      >
        {/* Brand */}
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--s-3)',
            textDecoration: 'none',
          }}
        >
          <VaultLogo />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--fs-md)',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: 'var(--vault-text)',
            }}
          >
            Game Vault
          </span>
        </Link>

        {/* Desktop nav */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--s-2)',
          }}
          className="nav-desktop"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeAll}
                style={{
                  position: 'relative',
                  padding: '10px 14px',
                  borderRadius: 'var(--r-full)',
                  fontSize: 'var(--fs-sm)',
                  fontWeight: 500,
                  color: active ? 'var(--vault-text)' : 'var(--vault-text-dim)',
                  textDecoration: 'none',
                  transition: 'color var(--dur) var(--ease-out), background var(--dur) var(--ease-out)',
                  background: active ? 'rgba(167, 139, 250, 0.08)' : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.color = 'var(--vault-text)';
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.color = 'var(--vault-text-dim)';
                }}
              >
                {item.label}
                {active && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: -1,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '20px',
                      height: '2px',
                      borderRadius: '2px',
                      background: 'var(--vault-accent)',
                      boxShadow: '0 0 10px var(--vault-accent)',
                    }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right cluster */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-3)' }}>
          {!isLoading && user && (
            <Link
              href="/vault/add"
              className="btn btn-primary btn-sm"
              style={{ textDecoration: 'none' }}
            >
              <PlusIcon />
              Add Game
            </Link>
          )}

          {isLoading ? (
            <div
              className="skeleton"
              style={{ width: 36, height: 36, borderRadius: '50%' }}
            />
          ) : user ? (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="User menu"
                aria-expanded={menuOpen}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--vault-accent), var(--vault-accent-strong))',
                  color: 'var(--vault-text-inverse)',
                  border: '1px solid var(--vault-line-strong)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: 'var(--fs-sm)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(139, 92, 246, 0.35)',
                  transition: 'transform var(--dur) var(--ease-spring)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.06)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                {initial}
              </button>

              {menuOpen && (
                <div
                  className="animate-in"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    minWidth: 240,
                    padding: 'var(--s-2)',
                    background: 'rgba(11, 13, 19, 0.95)',
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                    border: '1px solid var(--vault-line-strong)',
                    borderRadius: 'var(--r-md)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div
                    style={{
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--s-3)',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--vault-accent), var(--vault-accent-strong))',
                        color: 'var(--vault-text-inverse)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 600,
                      }}
                    >
                      {initial}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span
                        style={{
                          fontSize: 'var(--fs-sm)',
                          fontWeight: 600,
                          color: 'var(--vault-text)',
                          textOverflow: 'ellipsis',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {displayName}
                      </span>
                      <Link
                        href={`/user/${user.username}`}
                        onClick={closeMenu}
                        style={{
                          fontSize: 'var(--fs-xs)',
                          color: 'var(--vault-accent)',
                          textDecoration: 'none',
                        }}
                      >
                        View public vault
                      </Link>
                    </div>
                  </div>
                  <div className="hairline" style={{ margin: '6px 0' }} />
                  <MenuLink href="/vault" onClick={closeMenu}>
                    My Vault
                  </MenuLink>
                  <MenuLink href="/vault/add" onClick={closeMenu}>
                    Add Game
                  </MenuLink>
                  <MenuLink href="/profile" onClick={closeMenu}>
                    Profile &amp; Settings
                  </MenuLink>
                  <div className="hairline" style={{ margin: '6px 0' }} />
                  <button
                    onClick={() => {
                      closeMenu();
                      void logout();
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 'var(--r-sm)',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--vault-error)',
                      fontSize: 'var(--fs-sm)',
                      cursor: 'pointer',
                      transition: 'background var(--dur) var(--ease-out)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(248, 113, 113, 0.1)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="btn btn-ghost btn-sm"
                style={{ textDecoration: 'none' }}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="btn btn-primary btn-sm"
                style={{ textDecoration: 'none' }}
              >
                Start your vault
              </Link>
            </>
          )}

          <button
            className="nav-mobile-toggle"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            style={{
              display: 'none',
              background: 'transparent',
              border: '1px solid var(--vault-line-strong)',
              borderRadius: 'var(--r-sm)',
              color: 'var(--vault-text)',
              padding: 8,
              cursor: 'pointer',
            }}
          >
            <BurgerIcon open={mobileOpen} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="nav-mobile-panel animate-in"
          style={{
            display: 'none',
            padding: 'var(--s-4) var(--s-6)',
            background: 'rgba(11, 13, 19, 0.98)',
            borderTop: '1px solid var(--vault-line)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeAll}
                style={{
                  display: 'block',
                  padding: '12px 14px',
                  borderRadius: 'var(--r-sm)',
                  fontSize: 'var(--fs-md)',
                  fontWeight: 500,
                  color: active ? 'var(--vault-accent)' : 'var(--vault-text)',
                  textDecoration: 'none',
                  background: active ? 'var(--vault-accent-dim)' : 'transparent',
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}

      <style>{`
        @media (max-width: 720px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-toggle { display: inline-flex !important; align-items: center; justify-content: center; }
          .nav-mobile-panel { display: block !important; }
        }
      `}</style>
    </nav>
  );
}

/* ─── Bits ─── */

function VaultLogo() {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: 8,
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, var(--vault-accent), var(--vault-accent-strong))',
        boxShadow: '0 4px 14px rgba(139, 92, 246, 0.45), inset 0 1px 0 rgba(255,255,255,0.3)',
        position: 'relative',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0b0d13" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M8 4v16M12 10v4" />
        <circle cx="12" cy="12" r="1.2" fill="#0b0d13" stroke="none" />
      </svg>
    </div>
  );
}

function MenuLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      style={{
        display: 'block',
        padding: '10px 12px',
        borderRadius: 'var(--r-sm)',
        fontSize: 'var(--fs-sm)',
        color: 'var(--vault-text)',
        textDecoration: 'none',
        transition: 'background var(--dur) var(--ease-out)',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      {children}
    </Link>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function BurgerIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}
