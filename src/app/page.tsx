import Link from 'next/link';
import VaultCard from '@/components/vault/VaultCard';
import type { VaultEntry } from '@/types/vault';

// Decorative marketing data for the landing shelves — not user data.
const daysAgoIso = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const mockVault: VaultEntry[] = [
  { user_game_id: "v-1",  title: 'Elden Ring: Shadow of the Erdtree',         platform: 'PlayStation 5',  cover_url: null, color_key: 'amber',    completion: 'IN_PROGRESS', favorite: true,  created_at: daysAgoIso(30) },
  { user_game_id: "v-2",  title: 'Baldur’s Gate 3',                           platform: 'PC (Microsoft Windows)',          cover_url: null, color_key: 'ruby',     completion: 'COMPLETED',   favorite: true,  created_at: daysAgoIso(120) },
  { user_game_id: "v-3",  title: 'Hollow Knight: Silksong',                   platform: 'Nintendo Switch',cover_url: null, color_key: 'teal',     completion: 'IN_PROGRESS', favorite: false, created_at: daysAgoIso(9) },
  { user_game_id: "v-4",  title: 'Cyberpunk 2077: Phantom Liberty',           platform: 'PC (Microsoft Windows)',          cover_url: null, color_key: 'violet',   completion: 'COMPLETED',   favorite: true,  created_at: daysAgoIso(200) },
  { user_game_id: "v-5",  title: 'The Legend of Zelda: Tears of the Kingdom', platform: 'Nintendo Switch',cover_url: null, color_key: 'emerald',  completion: 'COMPLETED',   favorite: true,  created_at: daysAgoIso(300) },
  { user_game_id: "v-6",  title: 'Helldivers 2',                              platform: 'PlayStation 5',  cover_url: null, color_key: 'gold',     completion: 'IN_PROGRESS', favorite: false, created_at: daysAgoIso(45) },
  { user_game_id: "v-7",  title: 'Starfield',                                 platform: 'Xbox Series X|S',    cover_url: null, color_key: 'indigo',   completion: 'ABANDONED',   favorite: false, created_at: daysAgoIso(240) },
  { user_game_id: "v-8",  title: 'Hades II',                                  platform: 'PC (Microsoft Windows)',          cover_url: null, color_key: 'plum',     completion: 'COMPLETED',   favorite: true,  created_at: daysAgoIso(50) },
  { user_game_id: "v-9",  title: 'Sea of Stars',                              platform: 'Nintendo Switch',cover_url: null, color_key: 'cyan',     completion: 'NOT_STARTED', favorite: false, created_at: daysAgoIso(15) },
  { user_game_id: "v-10", title: 'Balatro',                                   platform: 'PC (Microsoft Windows)',          cover_url: null, color_key: 'rose',     completion: 'IN_PROGRESS', favorite: true,  created_at: daysAgoIso(70) },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Create your account',
    body: 'Sign up in seconds. Your vault is yours forever — bring games from any platform.',
  },
  {
    step: '02',
    title: 'Build your vault',
    body: 'Catalog every game you own. Track hours, rate them, mark favorites, add personal notes.',
  },
  {
    step: '03',
    title: 'Showcase & discover',
    body: 'Share your public vault. Explore other collectors. Find your next obsession.',
  },
];

const HIGHLIGHTS = [
  { label: 'Every platform', body: 'PlayStation, Xbox, Nintendo, Steam, Epic, GOG — all in one place.' },
  { label: 'Rich metadata', body: 'Cover art, editions, tags, completion status, playtime, ratings.' },
  { label: 'Beautiful by default', body: 'A vault worth showing off — no configuration needed.' },
  { label: 'Discover collectors', body: 'Find gamers with taste that matches yours. Learn what to play next.' },
];

export default function LandingPage() {
  const featured = mockVault.slice(0, 8);
  const shelf1 = mockVault.slice(0, 5);
  const shelf2 = mockVault.slice(5, 10);

  return (
    <div style={{ paddingBottom: 'var(--s-20)' }}>
      {/* ───────── Hero ───────── */}
      <section
        style={{
          position: 'relative',
          padding: 'var(--s-20) var(--s-6) var(--s-16)',
          overflow: 'hidden',
        }}
      >
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(1200px 700px at 20% 0%, rgba(167,139,250,0.28), transparent 60%), radial-gradient(900px 600px at 90% 20%, rgba(245,158,11,0.14), transparent 60%)',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', textAlign: 'center' }}>
          <div
            className="animate-in"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 'var(--r-full)',
              background: 'var(--vault-accent-dim)',
              border: '1px solid var(--vault-line-accent)',
              fontSize: 'var(--fs-xs)',
              color: 'var(--vault-accent)',
              marginBottom: 'var(--s-6)',
              letterSpacing: '0.02em',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--vault-accent)',
                boxShadow: '0 0 8px var(--vault-accent)',
              }}
            />
            The digital game vault, reimagined
          </div>

          <h1
            className="animate-rise"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(3rem, 8vw + 1rem, 6rem)',
              fontWeight: 600,
              letterSpacing: '-0.045em',
              lineHeight: 0.95,
              margin: '0 auto var(--s-6)',
              maxWidth: 980,
            }}
          >
            Every game you own.
            <br />
            <span className="text-gradient">Beautifully catalogued.</span>
          </h1>

          <p
            className="animate-rise delay-100"
            style={{
              fontSize: 'clamp(1rem, 1vw + 0.75rem, 1.375rem)',
              color: 'var(--vault-text-dim)',
              maxWidth: 640,
              margin: '0 auto var(--s-8)',
              lineHeight: 1.5,
            }}
          >
            Build the ultimate digital collection. Track every platform,
            every hour, every playthrough. Showcase it to the world.
          </p>

          <div
            className="animate-rise delay-200"
            style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Link href="/signup" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
              Start your vault — free
            </Link>
            <Link href="/browse" className="btn btn-secondary btn-lg" style={{ textDecoration: 'none' }}>
              Explore games
            </Link>
          </div>

          {/* Trust strip */}
          <div
            className="animate-in delay-300"
            style={{
              marginTop: 'var(--s-12)',
              display: 'flex',
              gap: 'var(--s-8)',
              justifyContent: 'center',
              flexWrap: 'wrap',
              opacity: 0.75,
              fontSize: 'var(--fs-xs)',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--vault-text-mute)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span>Steam</span><span>·</span>
            <span>PlayStation</span><span>·</span>
            <span>Xbox</span><span>·</span>
            <span>Nintendo</span><span>·</span>
            <span>Epic</span><span>·</span>
            <span>GOG</span>
          </div>
        </div>

        {/* Floating card preview */}
        <div
          aria-hidden
          className="animate-rise delay-400"
          style={{
            position: 'relative',
            maxWidth: 1180,
            margin: 'var(--s-16) auto 0',
            padding: '0 var(--s-6)',
          }}
        >
          <div
            className="surface-elev"
            style={{
              padding: 'var(--s-6)',
              borderRadius: 'var(--r-xl)',
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.03), transparent), var(--vault-bg-elev-1)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${featured.length}, minmax(140px, 1fr))`,
                gap: 'var(--s-4)',
              }}
            >
              {featured.map((entry, i) => (
                <div
                  key={entry.user_game_id}
                  className="animate-rise"
                  style={{ animationDelay: `${500 + i * 60}ms` }}
                >
                  <VaultCard entry={entry} index={i} />
                </div>
              ))}
            </div>
            {/* fade bottom */}
            <div
              aria-hidden
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 80,
                background: 'linear-gradient(180deg, transparent, var(--vault-bg-elev-1))',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section style={{ padding: 'var(--s-20) var(--s-6)', borderTop: '1px solid var(--vault-line)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto var(--s-12)' }}>
            <span className="eyebrow">How it works</span>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2rem, 3vw + 1rem, 3.5rem)',
                fontWeight: 600,
                letterSpacing: '-0.03em',
                margin: '12px 0',
              }}
            >
              Three steps to your vault
            </h2>
            <p style={{ color: 'var(--vault-text-dim)', fontSize: 'var(--fs-md)' }}>
              No spreadsheets. No mess. Just a beautiful, personal catalog.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--s-5)',
            }}
          >
            {HOW_IT_WORKS.map((item, i) => (
              <div
                key={item.step}
                className="animate-rise"
                style={{
                  animationDelay: `${i * 100}ms`,
                  padding: 'var(--s-6)',
                  borderRadius: 'var(--r-lg)',
                  background: 'var(--vault-bg-elev-1)',
                  border: '1px solid var(--vault-line)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 18,
                    fontFamily: 'var(--font-display)',
                    fontSize: '5rem',
                    fontWeight: 700,
                    color: 'rgba(167, 139, 250, 0.07)',
                    letterSpacing: '-0.05em',
                    userSelect: 'none',
                  }}
                >
                  {item.step}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--fs-xs)',
                    color: 'var(--vault-accent)',
                    letterSpacing: '0.14em',
                    marginBottom: 12,
                  }}
                >
                  STEP {item.step}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--fs-xl)',
                    fontWeight: 600,
                    marginBottom: 10,
                    color: 'var(--vault-text)',
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ color: 'var(--vault-text-dim)', lineHeight: 1.55, fontSize: 'var(--fs-sm)' }}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Highlights ───────── */}
      <section style={{ padding: 'var(--s-16) var(--s-6)', borderTop: '1px solid var(--vault-line)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 'var(--s-4)',
            }}
          >
            {HIGHLIGHTS.map((h) => (
              <div
                key={h.label}
                style={{
                  padding: 'var(--s-5)',
                  borderRadius: 'var(--r-lg)',
                  borderTop: '1px solid var(--vault-line-accent)',
                  background: 'linear-gradient(180deg, rgba(167,139,250,0.05), transparent 40%)',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    fontSize: 'var(--fs-md)',
                    color: 'var(--vault-text)',
                    marginBottom: 8,
                  }}
                >
                  {h.label}
                </div>
                <p style={{ color: 'var(--vault-text-dim)', fontSize: 'var(--fs-sm)', lineHeight: 1.5 }}>
                  {h.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Community shelf preview ───────── */}
      <section style={{ padding: 'var(--s-16) var(--s-6)', borderTop: '1px solid var(--vault-line)' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              marginBottom: 'var(--s-6)',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <span className="eyebrow">In the community</span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--fs-2xl)',
                  fontWeight: 600,
                  margin: '8px 0 0',
                }}
              >
                What collectors are loving
              </h2>
            </div>
            <Link
              href="/discover"
              style={{ fontSize: 'var(--fs-sm)', color: 'var(--vault-accent)', textDecoration: 'none', fontWeight: 500 }}
            >
              Discover collectors →
            </Link>
          </div>

          <div style={{ display: 'grid', gap: 'var(--s-6)' }}>
            <FakeShelf label="@fromsoftfan · Souls masters" entries={shelf1} />
            <FakeShelf label="@switch_only · Nintendo devotee" entries={shelf2} />
          </div>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section style={{ padding: 'var(--s-16) var(--s-6)' }}>
        <div className="container">
          <div
            className="surface-elev"
            style={{
              padding: 'var(--s-16) var(--s-8)',
              textAlign: 'center',
              borderRadius: 'var(--r-xl)',
              background:
                'radial-gradient(600px 300px at 50% 0%, rgba(167,139,250,0.28), transparent 65%), linear-gradient(180deg, var(--vault-bg-elev-2), var(--vault-bg-elev-1))',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2rem, 3vw + 1rem, 3.25rem)',
                fontWeight: 600,
                letterSpacing: '-0.03em',
                marginBottom: 12,
              }}
            >
              Ready to build your vault?
            </h2>
            <p
              style={{
                maxWidth: 480,
                margin: '0 auto var(--s-8)',
                color: 'var(--vault-text-dim)',
                fontSize: 'var(--fs-md)',
              }}
            >
              It takes less than a minute to sign up. Add your first game before your coffee gets cold.
            </p>
            <Link href="/signup" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
              Create my vault
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FakeShelf({ label, entries }: { label: string; entries: VaultEntry[] }) {
  return (
    <div
      style={{
        padding: 'var(--s-4) var(--s-5)',
        border: '1px solid var(--vault-line)',
        borderRadius: 'var(--r-lg)',
        background: 'var(--vault-bg-elev-1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--vault-text-dim)', fontFamily: 'var(--font-mono)' }}>
          {label}
        </span>
        <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--vault-text-mute)' }}>
          {entries.length} shown
        </span>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${entries.length}, minmax(120px, 1fr))`,
          gap: 'var(--s-3)',
        }}
      >
        {entries.map((e, i) => (
          <VaultCard key={e.user_game_id} entry={e} index={i} />
        ))}
      </div>
    </div>
  );
}
