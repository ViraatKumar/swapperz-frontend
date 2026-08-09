'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import PasswordInput from '@/components/ui/PasswordInput';
import Divider from '@/components/ui/Divider';
import GoogleButton from '@/components/ui/GoogleButton';
import { login, AuthError } from '@/lib/api/Auth';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { checkAuth } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(username, password);
      await checkAuth();
      router.push('/browse');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
      <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
        <div style={{ marginBottom: 'var(--spacing-6)', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
            <span className="text-gradient">Welcome back</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign in to your SwappingDudes account</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
          <Input
            label="Username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="YourGamerTag"
            required
            autoComplete="username"
          />

          <PasswordInput
            label="Password"
            hint={
              <Link href="/forgot-password" style={{ color: 'var(--brand-primary)', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />

          {error && (
            <p className="error-text" style={{ padding: '0.5rem', background: 'rgba(255,59,48,0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,59,48,0.2)' }}>
              {error}
            </p>
          )}

          <Button type="submit" size="lg" loading={isLoading} style={{ marginTop: 'var(--spacing-4)' }}>
            {isLoading ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>

        <Divider />
        <GoogleButton />

        <div style={{ marginTop: 'var(--spacing-6)', paddingTop: 'var(--spacing-4)', borderTop: '1px solid var(--glass-border)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Don&apos;t have an account?{' '}
            <Link href="/signup" style={{ color: 'var(--brand-primary)', fontWeight: 600, textDecoration: 'none' }}>
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
