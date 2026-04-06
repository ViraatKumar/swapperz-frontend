import Link from 'next/link';
import { GameListing } from '@/lib/mockData';

const platformColors: Record<string, string> = {
  PS5: 'bg-blue-600',
  PS4: 'bg-blue-500',
  'Xbox Series X': 'bg-green-700',
  'Xbox One': 'bg-green-600',
  'Nintendo Switch': 'bg-red-600',
  PC: 'bg-purple-600',
};

const typeStyles: Record<string, string> = {
  trade: 'bg-violet-500/20 text-violet-300 border border-violet-500/30',
  rent: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
  sell: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
};

const conditionColors: Record<string, string> = {
  'Like New': 'text-emerald-400',
  Good: 'text-amber-400',
  Fair: 'text-orange-400',
};

// Full class strings so Tailwind picks them up at build time
const boxArtGradients: Record<string, string> = {
  red: 'from-red-900 to-rose-950',
  yellow: 'from-yellow-800 to-emerald-950',
  amber: 'from-amber-900 to-yellow-950',
  blue: 'from-blue-900 to-indigo-950',
  orange: 'from-orange-800 to-sky-950',
  purple: 'from-purple-900 to-violet-950',
  green: 'from-green-900 to-teal-950',
  rose: 'from-rose-800 to-pink-950',
  cyan: 'from-cyan-900 to-blue-950',
  indigo: 'from-indigo-900 to-slate-950',
  emerald: 'from-emerald-900 to-green-950',
  slate: 'from-slate-700 to-zinc-900',
};

interface Props {
  listing: GameListing;
}

export default function GameCard({ listing }: Props) {
  const gradient = boxArtGradients[listing.colorKey] ?? 'from-zinc-800 to-zinc-900';
  const primaryPrice = listing.sellPrice
    ? `$${listing.sellPrice}`
    : listing.rentPerWeek
    ? `$${listing.rentPerWeek}/wk`
    : null;

  return (
    <Link
      href={`/listing/${listing.id}`}
      className="group bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/40 flex flex-col"
    >
      {/* Box Art */}
      <div className={`h-36 bg-gradient-to-br ${gradient} relative flex items-end justify-between p-3`}>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-md text-white ${platformColors[listing.platform] ?? 'bg-zinc-700'}`}
        >
          {listing.platform}
        </span>
        {primaryPrice && (
          <span className="text-sm font-bold text-white bg-black/40 backdrop-blur-sm px-2.5 py-0.5 rounded-lg">
            {primaryPrice}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-zinc-50 mb-0.5 group-hover:text-violet-300 transition-colors line-clamp-1 text-sm">
          {listing.title}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs text-zinc-500">{listing.genre}</span>
          <span className="text-zinc-700">·</span>
          <span className={`text-xs font-medium ${conditionColors[listing.condition]}`}>
            {listing.condition}
          </span>
        </div>

        {/* Type badges */}
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {listing.types.map((type) => (
            <span
              key={type}
              className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${typeStyles[type]}`}
            >
              {type}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-800 text-xs text-zinc-500">
          <span>{listing.location}</span>
          <span>{listing.postedDaysAgo === 0 ? 'Today' : `${listing.postedDaysAgo}d ago`}</span>
        </div>
      </div>
    </Link>
  );
}
