import { cookies } from 'next/headers';
import { UserDetails } from '@/types';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:5001';

async function fetchUserDetails(token: string): Promise<UserDetails> {
  const res = await fetch(`${BACKEND_URL}/user/v1/user-details`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch user details: ${res.status}`);
  }
  const data = (await res.json()) as { payload: UserDetails };
  return data.payload;
}

export default async function ProfilePage() {
  const token = (await cookies()).get('auth_token')?.value ?? '';
  let user: UserDetails | null = null;
  let fetchError = '';

  try {
    user = await fetchUserDetails(token);
  } catch {
    fetchError = 'Unable to load profile. Please try again later.';
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-zinc-400 text-sm mt-1">Manage your account details</p>
      </div>

      {fetchError && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
          {fetchError}
        </div>
      )}

      {user && (
        <>
          {/* Avatar + Name section */}
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-violet-600 flex items-center justify-center text-white font-bold text-2xl shrink-0">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl font-semibold">{user.username}</span>
                {user.role.map((r) => (
                  <span
                    key={r.id}
                    className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs font-medium"
                  >
                    {r.role}
                  </span>
                ))}
              </div>
              <span className="text-zinc-500 text-sm">{user.email}</span>
            </div>
          </div>

          {/* Details card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-300">Account Details</h2>
            </div>
            <dl className="divide-y divide-zinc-800">
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <dt className="text-sm text-zinc-500 shrink-0 w-32">Username</dt>
                <dd className="text-sm text-zinc-100 font-medium text-right">{user.username}</dd>
              </div>
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <dt className="text-sm text-zinc-500 shrink-0 w-32">Email</dt>
                <dd className="text-sm text-zinc-100 font-medium text-right">{user.email}</dd>
              </div>
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <dt className="text-sm text-zinc-500 shrink-0 w-32">Phone</dt>
                <dd className="text-sm text-right">
                  {user.phone_no ? (
                    <span className="text-zinc-100 font-medium">{user.phone_no}</span>
                  ) : (
                    <span className="text-zinc-600 italic">Not set</span>
                  )}
                </dd>
              </div>
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <dt className="text-sm text-zinc-500 shrink-0 w-32">Role</dt>
                <dd className="text-sm text-right flex flex-wrap gap-1 justify-end">
                  {user.role.map((r) => (
                    <span
                      key={r.id}
                      className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs font-medium"
                    >
                      {r.role}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {/* Edit section */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-300">Edit Profile</h2>
                <p className="text-xs text-zinc-600 mt-0.5">Update your personal information</p>
              </div>
              <div className="relative group">
                <button
                  type="button"
                  disabled
                  className="py-2 px-4 text-xs rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-600 font-medium disabled:cursor-not-allowed"
                >
                  Edit Profile
                </button>
                {/* Tooltip */}
                <div className="absolute bottom-full right-0 mb-2 px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  Coming soon
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
