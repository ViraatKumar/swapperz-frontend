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
  { color: 'var(--bg-surface-hover)', label: '', textColor: '' },
  { color: 'var(--error)', label: 'Weak', textColor: 'var(--error)' },
  { color: '#ffcc00', label: 'Fair', textColor: '#ffcc00' },
  { color: 'var(--success)', label: 'Strong', textColor: 'var(--success)' },
];

function getStrength(pw: string): number {
  if (!pw) return 0;
  if (pw.length < 6) return 1;
  if (pw.length < 10) return 2;
  return 3;
}

type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken';

function UsernameHint({ status }: { status: UsernameStatus }) {
  if (status === 'checking') return <span style={{ color: 'var(--text-muted)' }}>Checking…</span>;
  if (status === 'available') return <span style={{ color: 'var(--success)' }}>✓ Available</span>;
  if (status === 'taken') return <span style={{ color: 'var(--error)' }}>✗ Already taken</span>;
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
    <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
      <div className="glass-panel animate-in delay-100" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
        <div style={{ marginBottom: 'var(--spacing-6)', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
            <span className="text-gradient">Create your account</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Join thousands of gamers saving money</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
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
              <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ flex: 1, display: 'flex', gap: '0.25rem' }}>
                  {[1, 2, 3].map((level) => (
                    <div
                      key={level}
                      style={{
                        height: '4px',
                        flex: 1,
                        borderRadius: '999px',
                        transition: 'all 0.3s ease',
                        backgroundColor: strength >= level ? meta.color : 'var(--bg-surface-hover)'
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 500, color: meta.textColor }}>{meta.label}</span>
              </div>
            )}
          </div>

          {error && (
            <p className="error-text" style={{ padding: '0.5rem', background: 'rgba(255,59,48,0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,59,48,0.2)' }}>
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            loading={isLoading}
            disabled={usernameStatus === 'taken' || usernameStatus === 'checking'}
            style={{ marginTop: 'var(--spacing-4)' }}
          >
            {isLoading ? 'Creating account…' : 'Create Account'}
          </Button>

          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
            By signing up you agree to our{' '}
            <Link href="/terms" style={{ color: 'var(--text-secondary)' }}>Terms</Link>{' '}
            and{' '}
            <Link href="/privacy" style={{ color: 'var(--text-secondary)' }}>Privacy Policy</Link>
          </p>
        </form>

        <Divider />
        <GoogleButton />

        <div style={{ marginTop: 'var(--spacing-6)', paddingTop: 'var(--spacing-4)', borderTop: '1px solid var(--glass-border)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--brand-primary)', fontWeight: 600, textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
