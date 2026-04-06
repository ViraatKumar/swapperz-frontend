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
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-4 text-center py-4">
          <div className="w-12 h-12 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
            <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">Check your email</h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              If that address is registered, we&apos;ve sent a reset link to{' '}
              <span className="text-zinc-300 font-medium">{email}</span>.
            </p>
          </div>
          <p className="text-zinc-500 text-xs">
            Didn&apos;t receive it? Check your spam folder or{' '}
            <button
              type="button"
              className="text-violet-400 hover:text-violet-300 transition-colors underline underline-offset-2"
              onClick={() => { setSubmitted(false); setEmail(''); }}
            >
              try again
            </button>
            .
          </p>
        </div>
        <div className="pt-2 border-t border-zinc-800 text-center">
          <Link href="/login" className="text-sm text-violet-400 hover:text-violet-300 font-medium transition-colors">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold mb-1.5">Forgot your password?</h1>
        <p className="text-zinc-400 text-sm">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" loading={isLoading} className="mt-1">
          {isLoading ? 'Sending…' : 'Send Reset Link'}
        </Button>
      </form>

      <div className="pt-2 border-t border-zinc-800 text-center">
        <p className="text-zinc-500 text-sm">
          Remembered it?{' '}
          <Link href="/login" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
