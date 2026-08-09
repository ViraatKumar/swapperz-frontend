// Server component — no 'use client' needed.

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {children}
    </div>
  );
}
