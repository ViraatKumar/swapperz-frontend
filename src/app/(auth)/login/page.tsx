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

export default function LoginPage() {
  const router = useRouter();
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
      router.push('/browse');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold mb-1.5">Welcome back</h1>
        <p className="text-zinc-400 text-sm">Sign in to your SwappingDudes account</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            <Link href="/forgot-password" className="text-violet-400 hover:text-violet-300 transition-colors">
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
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" loading={isLoading} className="mt-1">
          {isLoading ? 'Signing in…' : 'Sign In'}
        </Button>
      </form>

      <Divider />
      <GoogleButton />

      <div className="pt-2 border-t border-zinc-800 text-center">
        <p className="text-zinc-500 text-sm">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
