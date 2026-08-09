import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = (await cookies()).get('auth_token')?.value;
  if (!token) {
    redirect('/login');
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', marginTop: '4rem' }}>
        {children}
      </div>
    </div>
  );
}
