'use client';

import { useState, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GameCard from '@/components/GameCard';
import { listings, Platform, ListingType, Condition } from '@/lib/mockData';

const platforms: Platform[] = ['PS5', 'PS4', 'Xbox Series X', 'Xbox One', 'Nintendo Switch', 'PC'];
const types: ListingType[] = ['trade', 'rent', 'sell'];
const conditions: Condition[] = ['Like New', 'Good', 'Fair'];

type SortOption = 'newest' | 'price-asc' | 'price-desc';

function toggle<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

const typeActiveStyles: Record<ListingType, string> = {
  trade: 'bg-violet-600 border-violet-600 text-white',
  rent: 'bg-amber-600 border-amber-600 text-white',
  sell: 'bg-emerald-600 border-emerald-600 text-white',
};

export default function BrowsePage() {
  const [search, setSearch] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<ListingType[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<Condition[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const hasFilters =
    search.length > 0 ||
    selectedPlatforms.length > 0 ||
    selectedTypes.length > 0 ||
    selectedConditions.length > 0;

  const clearAll = () => {
    setSearch('');
    setSelectedPlatforms([]);
    setSelectedTypes([]);
    setSelectedConditions([]);
  };

  const filtered = useMemo(() => {
    return listings
      .filter((l) => {
        if (
          search &&
          !l.title.toLowerCase().includes(search.toLowerCase()) &&
          !l.platform.toLowerCase().includes(search.toLowerCase()) &&
          !l.genre.toLowerCase().includes(search.toLowerCase())
        )
          return false;
        if (selectedPlatforms.length && !selectedPlatforms.includes(l.platform)) return false;
        if (selectedTypes.length && !l.types.some((t) => selectedTypes.includes(t))) return false;
        if (selectedConditions.length && !selectedConditions.includes(l.condition)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return a.postedDaysAgo - b.postedDaysAgo;
        const aPrice = a.sellPrice ?? a.rentPerWeek ?? 0;
        const bPrice = b.sellPrice ?? b.rentPerWeek ?? 0;
        return sortBy === 'price-asc' ? aPrice - bPrice : bPrice - aPrice;
      });
  }, [search, selectedPlatforms, selectedTypes, selectedConditions, sortBy]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <Navbar />

      <main className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-1">Browse Games</h1>
            <p className="text-zinc-400">
              {filtered.length} listing{filtered.length !== 1 ? 's' : ''} available
            </p>
          </div>

          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search by title, platform, or genre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-600 focus:ring-1 focus:ring-violet-600/30 transition-colors text-sm"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-300 focus:outline-none focus:border-violet-600 transition-colors sm:w-48 cursor-pointer text-sm appearance-none"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {/* Platform pills */}
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPlatforms(toggle(selectedPlatforms, p))}
                className={`text-xs sm:text-sm px-3 py-1.5 rounded-full border font-medium transition-colors ${
                  selectedPlatforms.includes(p)
                    ? 'bg-violet-600 border-violet-600 text-white'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                }`}
              >
                {p}
              </button>
            ))}

            <div className="w-px h-5 bg-zinc-700 hidden sm:block" />

            {/* Type pills */}
            {types.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTypes(toggle(selectedTypes, t))}
                className={`text-xs sm:text-sm px-3 py-1.5 rounded-full border font-medium capitalize transition-colors ${
                  selectedTypes.includes(t)
                    ? typeActiveStyles[t]
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                }`}
              >
                {t}
              </button>
            ))}

            <div className="w-px h-5 bg-zinc-700 hidden sm:block" />

            {/* Condition pills */}
            {conditions.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedConditions(toggle(selectedConditions, c))}
                className={`text-xs sm:text-sm px-3 py-1.5 rounded-full border font-medium transition-colors ${
                  selectedConditions.includes(c)
                    ? 'bg-zinc-500 border-zinc-500 text-white'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                }`}
              >
                {c}
              </button>
            ))}

            {hasFilters && (
              <button
                onClick={clearAll}
                className="text-xs sm:text-sm px-3 py-1.5 text-zinc-500 hover:text-zinc-300 transition-colors ml-1"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Results */}
          {filtered.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-5xl mb-4">🎮</div>
              <p className="text-zinc-300 text-xl font-semibold mb-2">No listings found</p>
              <p className="text-zinc-500 mb-6">Try adjusting your filters or search terms.</p>
              <button
                onClick={clearAll}
                className="text-violet-400 hover:text-violet-300 transition-colors font-medium"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((listing) => (
                <GameCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
