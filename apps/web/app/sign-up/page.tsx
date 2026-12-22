'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthShell } from '@/components/AuthShell';

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register');
      }

      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create an account" intro="Start a note, then invite people to write it with you.">
      {error && (
        <div className="mb-6 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink-2 mb-1.5">
            Your name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-paper-raised border border-rule-strong text-ink text-base focus:outline-none focus:border-quill focus:bg-white transition-colors"
            placeholder="Nadia"
          />
        </div>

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
            Password (at least 8 characters)
          </label>
          <input
            type="password"
            required
            minLength={8}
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
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-ink-2">
        Already have an account?{' '}
        <Link href="/sign-in" className="text-quill hover:underline font-medium">
          Sign in
        </Link>
      </div>
    </AuthShell>
  );
}
