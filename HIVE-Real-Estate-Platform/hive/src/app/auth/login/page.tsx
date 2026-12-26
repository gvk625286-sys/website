'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Mail } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/components/AuthContext';
import { toast } from 'sonner';

const DEMO_ACCOUNTS = [
  { label: 'Buyer', email: 'aria@hive.realestate', pass: 'HiveBuyer2026!', role: 'Buyer' },
  { label: 'Seller', email: 'david@hive.realestate', pass: 'HiveSeller2026!', role: 'Seller' },
  { label: 'Agent', email: 'elena@hive.realestate', pass: 'HiveAgent2026!', role: 'Agent' },
  { label: 'Admin', email: 'admin@hive.realestate', pass: 'HiveAdmin2026!', role: 'Admin' },
];

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) throw new Error(data.error || 'Sign in failed');
      await refreshUser();
      toast.success('Welcome back to HIVE!');
      if (data.user?.role === 'admin') router.push('/dashboard/admin');
      else if (['seller', 'agent', 'landlord'].includes(data.user?.role || '')) {
        router.push('/dashboard/seller');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-beige-200 bg-white shadow-luxury dark:border-white/10 dark:bg-surface-darkCard lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-navy-950 p-10 text-white lg:flex">
          <img
            src="/images/penthouse-skyline.jpg"
            alt="HIVE Penthouse"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative z-10">
            <Logo light size="lg" />
          </div>
          <div className="relative z-10">
            <h2 className="font-serif text-3xl font-bold leading-snug">
              Find Your Place. Build Your Future.
            </h2>
            <p className="mt-3 text-sm text-beige-200/80">
              Access saved estates, scheduled tours, seller analytics, and verified market intelligence.
            </p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white">
            Sign in to HIVE
          </h1>
          <p className="mt-1 text-sm text-navy-500 dark:text-beige-200/70">
            New here?{' '}
            <Link href="/auth/register" className="font-semibold text-gold-600 hover:underline dark:text-gold-300">
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-600 dark:text-beige-200/70">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="hive-input pl-10"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-navy-600 dark:text-beige-200/70">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-semibold text-gold-600 hover:underline dark:text-gold-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="hive-input pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={busy} className="hive-btn-primary w-full py-3">
              {busy ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Clearly Labeled Local Demo Accounts */}
          <div className="mt-7 border-t border-beige-200 pt-5 dark:border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-navy-500 dark:text-beige-200/60">
              Quick Fill Demo Accounts (Local SQLite Demo Data)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.pass);
                  }}
                  className="rounded-xl border border-beige-200 bg-beige-50 px-3 py-2 text-left text-xs transition hover:border-gold-400 dark:border-white/10 dark:bg-navy-900/60"
                >
                  <p className="font-bold text-navy-900 dark:text-gold-300">{acc.label}</p>
                  <p className="truncate text-[10px] text-navy-500 dark:text-beige-200/60">{acc.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
