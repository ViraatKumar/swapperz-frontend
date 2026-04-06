// Server component — no 'use client' needed.
// AuthImagePanel (client) is imported and rendered inside the right panel.
import Link from 'next/link';
import AuthImagePanel from '@/components/auth/AuthImagePanel';
import { LOCAL_AUTH_IMAGES } from '@/lib/authImages';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex">
      {/* ── Left: form panel ── */}
      <div className="flex-1 lg:max-w-[44%] flex flex-col px-8 py-10 sm:px-12">
        {/* Logo */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-bold text-lg self-start"
        >
          <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0">
            S
          </div>
          <span>SwappingDudes</span>
        </Link>

        {/* Form — vertically centered in remaining space */}
        <div className="flex-1 flex flex-col justify-center items-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>

        {/* Back to home */}
        <p className="text-xs text-zinc-700">
          <Link href="/" className="hover:text-zinc-500 transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>

      {/* ── Right: full-bleed image panel (desktop only) ── */}
      <div className="hidden lg:block flex-1">
        <AuthImagePanel images={LOCAL_AUTH_IMAGES} />
      </div>
    </div>
  );
}
