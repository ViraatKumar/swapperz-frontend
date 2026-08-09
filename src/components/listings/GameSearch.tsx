'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Input from '@/components/ui/Input';
import { searchGames } from '@/lib/api/Games';
import { Game } from '@/types';

interface GameSearchProps {
  onSelect: (game: Game) => void;
  value?: string; // display name of currently selected game
}

function SearchSpinner() {
  return (
    <svg className="animate-spin shrink-0" style={{ width: '1rem', height: '1rem', color: 'var(--text-muted)' }} fill="none" viewBox="0 0 24 24">
      <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function GameSearch({ onSelect, value }: GameSearchProps) {
  const [query, setQuery] = useState(value ?? '');
  const [results, setResults] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync external value changes
  useEffect(() => {
    if (value !== undefined) {
      setQuery(value);
    }
  }, [value]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const runSearch = useCallback(async (q: string) => {
    setIsLoading(true);
    // Do NOT clear results here — keeps the previous list visible (dimmed)
    // during refetch so the dropdown never flashes empty.
    setShowDropdown(true);
    try {
      const games = await searchGames(q);
      setResults(games);
      setHasSearched(true);
    } catch {
      setResults([]);
      setHasSearched(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (q.length < 4) {
      setShowDropdown(false);
      setResults([]);
      setHasSearched(false);
      setIsLoading(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      void runSearch(q);
    }, 300);
  };

  const handleSelect = (game: Game) => {
    setQuery(game.name);
    setShowDropdown(false);
    setResults([]);
    onSelect(game);
  };

  const hintText =
    query.length < 4
      ? 'Type at least 4 characters to search'
      : undefined;

  const showDropdownContent = showDropdown && query.length >= 4;

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <Input
        label="Search for a game"
        value={query}
        onChange={handleChange}
        onFocus={() => {
          if (results.length > 0 && query.length >= 4) setShowDropdown(true);
        }}
        placeholder="e.g. Elden Ring"
        autoComplete="off"
        hint={
          hintText ? (
            <span style={{ color: 'var(--text-muted)' }}>{hintText}</span>
          ) : undefined
        }
        suffix={isLoading ? <SearchSpinner /> : undefined}
      />

      {showDropdownContent && (
        <div
          className="game-search-dropdown"
          style={{
            position: 'absolute',
            zIndex: 100,
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '0.375rem',
            overflow: 'hidden',
            // Solid, opaque dark surface — no bleed-through from form below.
            background: 'var(--vault-bg-elev-2, #12141c)',
            border: '1px solid var(--vault-line-strong, rgba(255,255,255,0.12))',
            borderRadius: 'var(--r-md, 12px)',
            boxShadow: '0 20px 40px -12px rgba(0,0,0,0.85), 0 8px 16px -8px rgba(0,0,0,0.6)',
          }}
        >
          {/* Loading skeleton — only when we have no prior results to keep visible */}
          {isLoading && results.length === 0 ? (
            <div style={{ padding: '0.5rem' }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="skeleton"
                  style={{
                    height: 40,
                    borderRadius: 'var(--r-sm, 8px)',
                    marginBottom: i < 2 ? 6 : 0,
                  }}
                />
              ))}
            </div>
          ) : results.length > 0 ? (
            <ul
              role="listbox"
              aria-label="Game search results"
              aria-busy={isLoading}
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                // Dim while refetching — old results stay in place so the
                // dropdown never "resets" during a live search.
                opacity: isLoading ? 0.55 : 1,
                transition: 'opacity 180ms var(--ease-out, ease-out)',
              }}
            >
              {results.map((game) => (
                <li key={game.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    className="game-search-item"
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.625rem 0.875rem',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      color: 'var(--vault-text, #f5f5f7)',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      transition: 'background 140ms ease-out, color 140ms ease-out',
                    }}
                    onClick={() => handleSelect(game)}
                  >
                    <span
                      style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {game.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : hasSearched ? (
            <div
              style={{
                padding: '0.875rem 1rem',
                fontSize: '0.875rem',
                color: 'var(--vault-text-dim, #a1a1aa)',
                textAlign: 'center',
              }}
            >
              No games found for &ldquo;{query}&rdquo;
            </div>
          ) : null}
        </div>
      )}

      <style>{`
        .game-search-dropdown {
          animation: gameSearchDropdownIn 160ms var(--ease-out, cubic-bezier(0.16,1,0.3,1)) both;
          transform-origin: top center;
        }
        @keyframes gameSearchDropdownIn {
          from { opacity: 0; transform: translateY(-4px) scale(0.99); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
        .game-search-item:hover,
        .game-search-item:focus-visible {
          background: rgba(167, 139, 250, 0.12);
          color: var(--vault-accent, #a78bfa);
          outline: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .game-search-dropdown { animation: none; }
        }
      `}</style>
    </div>
  );
}
