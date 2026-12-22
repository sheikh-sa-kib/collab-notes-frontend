'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AuthShell } from '@/components/AuthShell';

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Same-origin paths only, or ?next= becomes an open redirect after sign-in
  const rawNext = searchParams.get('next');
  const next = rawNext && /^\/(?![/\\])/.test(rawNext) ? rawNext : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to sign in');
      }

      router.push(next);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Sign in" intro="Open your notes and keep writing.">
      {error && (
        <div className="mb-6 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink-2 mb-1.5">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-paper-raised border border-rule-strong text-ink text-base focus:outline-none focus:border-quill focus:bg-white transition-colors"
            placeholder="name@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-2 mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-paper-raised border border-rule-strong text-ink text-base focus:outline-none focus:border-quill focus:bg-white transition-colors"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-lg bg-quill hover:bg-quill-strong text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-ink-2">
        Don&apos;t have an account?{' '}
        <Link href="/sign-up" className="text-quill hover:underline font-medium">
          Create one
        </Link>
      </div>
    </AuthShell>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-ink-3">Loading…</div>}>
      <SignInForm />
    </Suspense>
  );
}
