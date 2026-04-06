'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Input from '@/components/ui/Input';
import { searchGames } from '@/lib/api/Games';
import { Game } from '@/types';

interface GameSearchProps {
  onSelect: (game: Game) => void;
  value?: string; // display name of currently selected game
}

function releaseYear(timestamp: number | null): string {
  if (!timestamp) return '';
  return new Date(timestamp * 1000).getFullYear().toString();
}

function SearchSpinner() {
  return (
    <svg className="w-4 h-4 animate-spin text-zinc-400 shrink-0" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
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
    setHasSearched(false);
    try {
      const games = await searchGames(q);
      setResults(games);
      setHasSearched(true);
      setShowDropdown(true);
    } catch {
      setResults([]);
      setHasSearched(true);
      setShowDropdown(true);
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

  return (
    <div ref={containerRef} className="relative">
      <Input
        label="Search for a game"
        value={query}
        onChange={handleChange}
        onFocus={() => {
          if (results.length > 0) setShowDropdown(true);
        }}
        placeholder="e.g. Elden Ring"
        autoComplete="off"
        hint={
          hintText ? (
            <span className="text-zinc-500">{hintText}</span>
          ) : undefined
        }
        suffix={isLoading ? <SearchSpinner /> : undefined}
      />

      {showDropdown && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
          {results.length > 0 ? (
            <ul role="listbox" aria-label="Game search results">
              {results.map((game) => {
                const year = releaseYear(game.first_release_date);
                return (
                  <li key={game.id} role="option" aria-selected={false}>
                    <button
                      type="button"
                      className="w-full text-left px-4 py-3 hover:bg-zinc-800 transition-colors flex items-center justify-between gap-3 group"
                      onClick={() => handleSelect(game)}
                    >
                      <span className="text-sm text-zinc-100 group-hover:text-white font-medium truncate">
                        {game.name}
                      </span>
                      {year && (
                        <span className="text-xs text-zinc-500 shrink-0">{year}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : hasSearched ? (
            <div className="px-4 py-3 text-sm text-zinc-500 text-center">
              No games found for &ldquo;{query}&rdquo;
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
