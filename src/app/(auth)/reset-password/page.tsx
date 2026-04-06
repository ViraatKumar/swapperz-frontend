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
      <div className="flex flex-col items-center gap-4 text-center py-4">
        <div className="w-12 h-12 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center">
          <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
        </div>
        <div>
          <h1 className="text-2xl font-bold mb-2">Invalid reset link</h1>
          <p className="text-zinc-400 text-sm">
            This link is missing the required token. Please request a new one.
          </p>
        </div>
        <Link
          href="/forgot-password"
          className="text-sm text-violet-400 hover:text-violet-300 font-medium transition-colors"
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

  if (succeeded) {
    return (
      <div className="flex flex-col items-center gap-4 text-center py-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
          <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h1 className="text-2xl font-bold mb-2">Password reset!</h1>
          <p className="text-zinc-400 text-sm">Redirecting you to sign in…</p>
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
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold mb-1.5">Set a new password</h1>
        <p className="text-zinc-400 text-sm">Choose a strong password for your account.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
            <p>{error}</p>
            {error.includes('invalid or has expired') && (
              <p className="mt-1">
                <Link
                  href="/forgot-password"
                  className="text-violet-400 hover:text-violet-300 transition-colors underline underline-offset-2"
                >
                  Request a new reset link
                </Link>
              </p>
            )}
          </div>
        )}

        <Button type="submit" size="lg" loading={isLoading} className="mt-1">
          {isLoading ? 'Resetting…' : 'Reset Password'}
        </Button>
      </form>

      <div className="pt-2 border-t border-zinc-800 text-center">
        <Link
          href="/login"
          className="text-sm text-violet-400 hover:text-violet-300 font-medium transition-colors"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-8 w-48 bg-zinc-800 rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-zinc-800 rounded animate-pulse" />
          <div className="flex flex-col gap-4">
            <div className="h-12 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
            <div className="h-12 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
            <div className="h-12 bg-violet-600/30 rounded-xl animate-pulse" />
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
