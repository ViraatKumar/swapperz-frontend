import Link from 'next/link';

const footerLinks = {
  Product: [
    { href: '/browse', label: 'Browse Games' },
    { href: '/list', label: 'List a Game' },
    { href: '/#how-it-works', label: 'How It Works' },
  ],
  Support: [
    { href: '/safety', label: 'Safety Tips' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contact Us' },
  ],
  Company: [
    { href: '/about', label: 'About' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 py-12 px-4 mt-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0">
                S
              </div>
              <span className="text-zinc-50">SwappingDudes</span>
            </div>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
              The marketplace for physical game trading, renting, and buying. Save money, play more.
            </p>
          </div>

          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-semibold text-zinc-300 mb-3 text-xs uppercase tracking-wider">
                {section}
              </h4>
              <ul className="flex flex-col gap-2">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 text-sm">© 2025 SwappingDudes. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="text-zinc-600 hover:text-zinc-400 transition-colors text-sm">
              Twitter
            </a>
            <a href="#" className="text-zinc-600 hover:text-zinc-400 transition-colors text-sm">
              Discord
            </a>
            <a href="#" className="text-zinc-600 hover:text-zinc-400 transition-colors text-sm">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
