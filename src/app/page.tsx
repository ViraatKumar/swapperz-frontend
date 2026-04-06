import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GameCard from '@/components/GameCard';
import { listings } from '@/lib/mockData';

const howItWorks = [
  {
    step: '01',
    icon: '📤',
    title: 'List Your Games',
    description:
      "Add games you're done with to your profile. Set whether you want to trade, rent them out, or sell.",
  },
  {
    step: '02',
    icon: '🔍',
    title: 'Browse & Match',
    description:
      'Browse thousands of listings from gamers near you. Filter by platform, listing type, and condition.',
  },
  {
    step: '03',
    icon: '🎮',
    title: 'Trade, Rent, or Buy',
    description:
      'Connect with the other gamer, agree on terms, and make the exchange. Simple as that.',
  },
];

const stats = [
  { value: '2,400+', label: 'Games Listed' },
  { value: '1,800+', label: 'Active Traders' },
  { value: '$180K', label: 'Saved by Gamers' },
];

export default function Home() {
  const featured = listings.slice(0, 6);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-violet-950/20 via-zinc-950 to-zinc-950 pointer-events-none" />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 text-sm text-violet-400 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Now live — join 2,400+ gamers
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            Stop Paying Full Price
            <br />
            <span className="text-violet-400">For Games</span>
          </h1>

          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Trade, rent, or buy used physical games from fellow gamers. Save money, play more, and
            let your collection work for you.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/browse"
              className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-4 rounded-xl transition-colors text-lg"
            >
              Browse Games
            </Link>
            <Link
              href="/list"
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold px-8 py-4 rounded-xl transition-colors text-lg border border-zinc-700"
            >
              List a Game
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-sm mx-auto sm:max-w-md">
            {stats.map(({ value, label }) => (
              <div key={label}>
                <div className="text-2xl sm:text-3xl font-bold text-zinc-50">{value}</div>
                <div className="text-xs sm:text-sm text-zinc-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-zinc-400 text-lg">Three simple steps to start saving</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden"
              >
                <div className="absolute top-4 right-5 text-5xl font-bold text-zinc-800 select-none">
                  {item.step}
                </div>
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-zinc-400 leading-relaxed text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-20 px-4 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-1">Recently Listed</h2>
              <p className="text-zinc-400">Fresh games from the community</p>
            </div>
            <Link
              href="/browse"
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors text-sm hidden sm:block"
            >
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((listing) => (
              <GameCard key={listing.id} listing={listing} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/browse"
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              View all listings →
            </Link>
          </div>
        </div>
      </section>

      {/* Why Physical Games? */}
      <section className="py-20 px-4 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: '💸',
                title: 'Save Big',
                description:
                  'Get games at 40–70% off retail. Pay only for the time you actually play.',
              },
              {
                icon: '♻️',
                title: 'Trade Freely',
                description:
                  "Finished a game? Trade it for your next one instead of letting it collect dust on a shelf.",
              },
              {
                icon: '🤝',
                title: 'Community First',
                description:
                  'Every transaction is gamer-to-gamer. No middleman markups, no subscription fees.',
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-6 bg-zinc-900/50 rounded-2xl border border-zinc-800/50">
                <div className="text-2xl shrink-0">{item.icon}</div>
                <div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-4 pb-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-violet-950 to-violet-900 border border-violet-800/50 rounded-2xl p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Got games collecting dust?</h2>
          <p className="text-violet-200/70 mb-8 text-lg max-w-xl mx-auto">
            Turn your shelf into savings. List your physical games in under 2 minutes and start
            earning today.
          </p>
          <Link
            href="/list"
            className="inline-block bg-white text-violet-900 font-bold px-8 py-4 rounded-xl hover:bg-violet-50 transition-colors text-lg"
          >
            List Your First Game
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
