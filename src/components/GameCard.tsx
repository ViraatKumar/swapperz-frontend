import Link from 'next/link';
import { GameListing } from '@/lib/mockData';

const platformColors: Record<string, string> = {
  PS5: 'var(--brand-primary)',
  PS4: '#3b82f6',
  'Xbox Series X': '#16a34a',
  'Xbox One': '#22c55e',
  'Nintendo Switch': '#ef4444',
  PC: '#a855f7',
};

const typeStyles: Record<string, React.CSSProperties> = {
  trade: { backgroundColor: 'rgba(0, 255, 255, 0.1)', color: 'var(--brand-primary)', border: '1px solid rgba(0, 255, 255, 0.2)' },
  rent: { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#fcd34d', border: '1px solid rgba(245, 158, 11, 0.2)' },
  sell: { backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.2)' },
};

const conditionColors: Record<string, string> = {
  'Like New': '#34c759',
  Good: '#ffcc00',
  Fair: '#ff9500',
};

const boxArtGradients: Record<string, string> = {
  red: 'linear-gradient(135deg, #7f1d1d, #4c0519)',
  yellow: 'linear-gradient(135deg, #854d0e, #022c22)',
  amber: 'linear-gradient(135deg, #78350f, #422006)',
  blue: 'linear-gradient(135deg, #1e3a8a, #1e1b4b)',
  orange: 'linear-gradient(135deg, #9a3412, #082f49)',
  purple: 'linear-gradient(135deg, #581c87, #2e1065)',
  green: 'linear-gradient(135deg, #14532d, #042f2e)',
  rose: 'linear-gradient(135deg, #9f1239, #4c0519)',
  cyan: 'linear-gradient(135deg, #164e63, #172554)',
  indigo: 'linear-gradient(135deg, #312e81, #0f172a)',
  emerald: 'linear-gradient(135deg, #064e3b, #022c22)',
  slate: 'linear-gradient(135deg, #334155, #18181b)',
};

interface Props {
  listing: GameListing;
}

export default function GameCard({ listing }: Props) {
  const gradient = boxArtGradients[listing.colorKey] ?? 'linear-gradient(135deg, #27272a, #18181b)';
  const primaryPrice = listing.sellPrice
    ? `$${listing.sellPrice}`
    : listing.rentPerWeek
    ? `$${listing.rentPerWeek}/wk`
    : null;

  return (
    <Link
      href={`/listing/${listing.id}`}
      className="glass-panel"
      style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', textDecoration: 'none', transition: 'all 0.2s', padding: 0 }}
    >
      {/* Box Art */}
      <div style={{ height: '9rem', background: gradient, position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0.75rem' }}>
        <span
          style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.125rem 0.5rem', borderRadius: '0.375rem', color: '#fff', backgroundColor: platformColors[listing.platform] ?? '#3f3f46' }}
        >
          {listing.platform}
        </span>
        {primaryPrice && (
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff', backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', padding: '0.125rem 0.625rem', borderRadius: '0.5rem' }}>
            {primaryPrice}
          </span>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.125rem', fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {listing.title}
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{listing.genre}</span>
          <span style={{ color: 'var(--glass-border)' }}>·</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 500, color: conditionColors[listing.condition] }}>
            {listing.condition}
          </span>
        </div>

        {/* Type badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: 'auto' }}>
          {listing.types.map((type) => (
            <span
              key={type}
              style={{ fontSize: '0.75rem', fontWeight: 500, padding: '0.125rem 0.5rem', borderRadius: '9999px', textTransform: 'capitalize', ...typeStyles[type] }}
            >
              {type}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--glass-border)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span>{listing.location}</span>
          <span>{listing.postedDaysAgo === 0 ? 'Today' : `${listing.postedDaysAgo}d ago`}</span>
        </div>
      </div>
    </Link>
  );
}
