'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import PasswordInput from '@/components/ui/PasswordInput';
import Divider from '@/components/ui/Divider';
import GoogleButton from '@/components/ui/GoogleButton';
import { signup, checkUsernameExists, AuthError } from '@/lib/api/Auth';

const strengthMeta = [
  { color: '', label: '', textColor: '' },
  { color: 'bg-red-500', label: 'Weak', textColor: 'text-red-400' },
  { color: 'bg-amber-400', label: 'Fair', textColor: 'text-amber-400' },
  { color: 'bg-emerald-500', label: 'Strong', textColor: 'text-emerald-400' },
];

function getStrength(pw: string): number {
  if (!pw) return 0;
  if (pw.length < 6) return 1;
  if (pw.length < 10) return 2;
  return 3;
}

type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken';

function UsernameHint({ status }: { status: UsernameStatus }) {
  if (status === 'checking') return <span className="text-xs text-zinc-500">Checking…</span>;
  if (status === 'available') return <span className="text-xs text-emerald-400">✓ Available</span>;
  if (status === 'taken') return <span className="text-xs text-red-400">✗ Already taken</span>;
  return null;
}

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('idle');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Debounced username availability check
  useEffect(() => {
    if (form.username.length < 3) {
      setUsernameStatus('idle');
      return;
    }
    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const taken = await checkUsernameExists(form.username);
        setUsernameStatus(taken ? 'taken' : 'available');
      } catch {
        setUsernameStatus('idle');
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [form.username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameStatus === 'taken') return;
    setError('');
    setIsLoading(true);
    try {
      await signup(form.username, form.email, form.password);
      router.push('/browse');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const strength = getStrength(form.password);
  const meta = strengthMeta[strength];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold mb-1.5">Create your account</h1>
        <p className="text-zinc-400 text-sm">Join thousands of gamers saving money</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Username"
          type="text"
          value={form.username}
          onChange={update('username')}
          placeholder="YourGamerTag"
          required
          autoComplete="username"
          error={usernameStatus === 'taken' ? ' ' : undefined}
          hint={<UsernameHint status={usernameStatus} />}
        />

        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          placeholder="you@example.com"
          required
          autoComplete="email"
        />

        <div>
          <PasswordInput
            label="Password"
            value={form.password}
            onChange={update('password')}
            placeholder="At least 8 characters"
            required
            minLength={8}
            autoComplete="new-password"
          />
          {form.password.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 flex gap-1">
                {[1, 2, 3].map((level) => (
                  <div
                    key={level}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${strength >= level ? meta.color : 'bg-zinc-800'}`}
                  />
                ))}
              </div>
              <span className={`text-xs font-medium ${meta.textColor}`}>{meta.label}</span>
            </div>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          loading={isLoading}
          disabled={usernameStatus === 'taken' || usernameStatus === 'checking'}
          className="mt-1"
        >
          {isLoading ? 'Creating account…' : 'Create Account'}
        </Button>

        <p className="text-center text-xs text-zinc-600">
          By signing up you agree to our{' '}
          <Link href="/terms" className="text-zinc-500 hover:text-zinc-300 underline underline-offset-2">Terms</Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-zinc-500 hover:text-zinc-300 underline underline-offset-2">Privacy Policy</Link>
        </p>
      </form>

      <Divider />
      <GoogleButton />

      <div className="pt-2 border-t border-zinc-800 text-center">
        <p className="text-zinc-500 text-sm">
          Already have an account?{' '}
          <Link href="/login" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
