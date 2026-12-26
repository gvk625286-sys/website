'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [demoUrl, setDemoUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; demoResetUrl?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Request failed');
      toast.success(data.message || 'Check your email');
      if (data.demoResetUrl) setDemoUrl(data.demoResetUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="hive-card w-full p-8">
        <h1 className="font-serif text-2xl font-bold text-navy-900 dark:text-white">
          Reset your password
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-beige-200/70">
          Enter your account email to generate a secure password reset token.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            placeholder="you@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="hive-input"
          />
          <button type="submit" disabled={busy} className="hive-btn-primary w-full">
            {busy ? 'Generating...' : 'Send Reset Link'}
          </button>
        </form>

        {demoUrl && (
          <div className="mt-4 rounded-xl border border-gold-400/40 bg-gold-50 p-3 text-xs text-navy-900 dark:bg-gold-400/10 dark:text-gold-200">
            <p className="font-semibold">Local Demo Mode (no SMTP configured):</p>
            <Link href={demoUrl} className="mt-1 block underline">
              Continue to Reset Password Page →
            </Link>
          </div>
        )}

        <Link href="/auth/login" className="mt-5 block text-center text-xs font-semibold text-gold-600">
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}
