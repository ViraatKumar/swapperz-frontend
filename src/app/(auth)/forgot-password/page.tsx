'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { forgotPassword, AuthError } from '@/lib/api/Auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
        <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--brand-primary-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg style={{ width: '24px', height: '24px', color: 'var(--brand-primary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Check your email</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.5' }}>
                If that address is registered, we&apos;ve sent a reset link to{' '}
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{email}</span>.
              </p>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              Didn&apos;t receive it? Check your spam folder or{' '}
              <button
                type="button"
                style={{ color: 'var(--brand-primary)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '2px' }}
                onClick={() => { setSubmitted(false); setEmail(''); }}
              >
                try again
              </button>
              .
            </p>
          </div>
          <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--glass-border)', textAlign: 'center', marginTop: '1rem' }}>
            <Link href="/login" style={{ fontSize: '0.875rem', color: 'var(--brand-primary)', fontWeight: 500, textDecoration: 'none' }}>
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
      <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
        <div style={{ marginBottom: 'var(--spacing-6)' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.375rem' }}>Forgot your password?</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Enter your email and we&apos;ll send you a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />

          {error && (
            <p className="error-text" style={{ padding: '0.5rem', background: 'rgba(255,59,48,0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,59,48,0.2)' }}>
              {error}
            </p>
          )}

          <Button type="submit" size="lg" loading={isLoading} style={{ marginTop: '0.25rem' }}>
            {isLoading ? 'Sending…' : 'Send Reset Link'}
          </Button>
        </form>

        <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--glass-border)', textAlign: 'center', marginTop: '1.5rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Remembered it?{' '}
            <Link href="/login" style={{ color: 'var(--brand-primary)', fontWeight: 500, textDecoration: 'none' }}>
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
