'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import PasswordInput from '@/components/ui/PasswordInput';
import { resetPassword, AuthError } from '@/lib/api/Auth';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [succeeded, setSucceeded] = useState(false);

  // Redirect to login after success
  useEffect(() => {
    if (!succeeded) return;
    const timer = setTimeout(() => {
      router.push('/login');
    }, 2000);
    return () => clearTimeout(timer);
  }, [succeeded, router]);

  // No token in URL
  if (!token) {
    return (
      <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
        <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,59,48,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg style={{ width: '24px', height: '24px', color: 'var(--error)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Invalid reset link</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                This link is missing the required token. Please request a new one.
              </p>
            </div>
            <Link
              href="/forgot-password"
              style={{ fontSize: '0.875rem', color: 'var(--brand-primary)', fontWeight: 500, textDecoration: 'none' }}
            >
              Request a new reset link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (succeeded) {
    return (
      <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
        <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(52,199,89,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg style={{ width: '24px', height: '24px', color: 'var(--success)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Password reset!</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Redirecting you to sign in…</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmError('');
    setError('');

    if (newPassword !== confirmPassword) {
      setConfirmError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(token, newPassword);
      setSucceeded(true);
    } catch (err) {
      if (err instanceof AuthError && err.statusCode === 401) {
        setError('This reset link is invalid or has expired.');
      } else {
        setError(
          err instanceof AuthError ? err.message : 'Something went wrong. Please try again.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
      <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
        <div style={{ marginBottom: 'var(--spacing-6)' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.375rem' }}>Set a new password</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Choose a strong password for your account.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <PasswordInput
            label="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            minLength={8}
            autoComplete="new-password"
          />

          <PasswordInput
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (confirmError) setConfirmError('');
            }}
            placeholder="••••••••"
            required
            autoComplete="new-password"
            error={confirmError}
          />

          {error && (
            <div className="error-text" style={{ padding: '0.5rem', background: 'rgba(255,59,48,0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,59,48,0.2)' }}>
              <p>{error}</p>
              {error.includes('invalid or has expired') && (
                <p style={{ marginTop: '0.25rem' }}>
                  <Link
                    href="/forgot-password"
                    style={{ color: 'var(--brand-primary)', textDecoration: 'underline' }}
                  >
                    Request a new reset link
                  </Link>
                </p>
              )}
            </div>
          )}

          <Button type="submit" size="lg" loading={isLoading} style={{ marginTop: '0.25rem' }}>
            {isLoading ? 'Resetting…' : 'Reset Password'}
          </Button>
        </form>

        <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--glass-border)', textAlign: 'center', marginTop: '1.5rem' }}>
          <Link
            href="/login"
            style={{ fontSize: '0.875rem', color: 'var(--brand-primary)', fontWeight: 500, textDecoration: 'none' }}
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-center" style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: 'var(--spacing-8)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ height: '2rem', width: '12rem', backgroundColor: 'var(--bg-surface-hover)', borderRadius: '0.5rem' }} />
              <div style={{ height: '1rem', width: '16rem', backgroundColor: 'var(--bg-surface-hover)', borderRadius: '0.25rem' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ height: '3rem', backgroundColor: 'var(--bg-surface-hover)', borderRadius: '0.75rem' }} />
                <div style={{ height: '3rem', backgroundColor: 'var(--bg-surface-hover)', borderRadius: '0.75rem' }} />
                <div style={{ height: '3rem', backgroundColor: 'var(--brand-primary-dim)', borderRadius: '0.75rem' }} />
              </div>
            </div>
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
