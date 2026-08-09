import { cookies } from 'next/headers';
import { UserDetails, PublicProfile } from '@/types';
import EditProfileForm from './EditProfileForm';
import MatrixToggle from './MatrixToggle';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:5001';

function unwrapEnvelope<T>(json: unknown): T {
  if (json !== null && typeof json === 'object' && 'data' in (json as object)) {
    return (json as { data: T }).data;
  }
  return json as T;
}

async function fetchUserDetails(token: string): Promise<UserDetails> {
  const res = await fetch(`${BACKEND_URL}/user/v1/user-details`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch user details: ${res.status}`);
  }
  return unwrapEnvelope<UserDetails>(await res.json());
}

async function fetchPublicProfile(token: string): Promise<PublicProfile | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/user/v1/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return unwrapEnvelope<PublicProfile>(await res.json());
  } catch {
    return null;
  }
}

export default async function ProfilePage() {
  const token = (await cookies()).get('auth_token')?.value ?? '';
  let user: UserDetails | null = null;
  let profile: PublicProfile | null = null;
  let fetchError = '';

  try {
    user = await fetchUserDetails(token);
    profile = await fetchPublicProfile(token);
  } catch {
    fetchError = 'Unable to load profile. Please try again later.';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>
          <span className="text-gradient">My Profile</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Manage your account details</p>
      </div>

      {fetchError && (
        <div className="error-text" style={{ padding: '0.75rem 1rem', background: 'rgba(255,59,48,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,59,48,0.2)' }}>
          {fetchError}
        </div>
      )}

      {user && (
        <>
          {/* Avatar + Name section */}
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
            <div style={{ width: '4rem', height: '4rem', borderRadius: '1rem', backgroundColor: 'var(--brand-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontWeight: 'bold', fontSize: '1.5rem', flexShrink: 0, boxShadow: '0 4px 20px rgba(0,255,255,0.2)' }}>
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>{user.username}</span>
                {user.role?.map((r) => (
                  <span
                    key={r.id}
                    style={{ display: 'inline-flex', alignItems: 'center', padding: '0.125rem 0.5rem', borderRadius: '0.375rem', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--glass-border)', color: 'var(--brand-secondary)', fontSize: '0.75rem', fontWeight: 500 }}
                  >
                    {r.role}
                  </span>
                ))}
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{user.email}</span>
            </div>
          </div>

          {/* Details card */}
          <div className="glass-panel" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--glass-border)', backgroundColor: 'var(--bg-surface-hover)' }}>
              <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Account Details</h2>
            </div>
            <dl style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                <dt style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flexShrink: 0, width: '8rem' }}>Username</dt>
                <dd style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right' }}>{user.username}</dd>
              </div>
              <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                <dt style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flexShrink: 0, width: '8rem' }}>Email</dt>
                <dd style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right' }}>{user.email}</dd>
              </div>
              <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <dt style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flexShrink: 0, width: '8rem' }}>Phone</dt>
                <dd style={{ fontSize: '0.875rem', textAlign: 'right' }}>
                  {user.phone_number ? (
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{user.phone_number}</span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not set</span>
                  )}
                </dd>
              </div>
              <div style={{ borderTop: '1px solid var(--glass-border)' }}>
                <MatrixToggle />
              </div>
            </dl>
          </div>

          {/* Edit Profile section */}
          <div className="glass-panel" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--glass-border)', backgroundColor: 'var(--bg-surface-hover)' }}>
              <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Edit Profile</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>Update your public information</p>
            </div>
            <div style={{ padding: '1.25rem' }}>
              <EditProfileForm defaultValues={profile} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
