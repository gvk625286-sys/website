'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { toast } from 'sonner';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'tenant' | 'seller' | 'landlord' | 'agent'>('buyer');
  const [agencyName, setAgencyName] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password, role, agencyName }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      await refreshUser();
      toast.success('Account created! Welcome to HIVE.');
      if (['seller', 'landlord', 'agent'].includes(role)) router.push('/dashboard/seller');
      else router.push('/dashboard');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to register');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-lg items-center px-4 py-12">
      <div className="hive-card w-full p-8 sm:p-10">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600 dark:text-gold-300">
          Join HIVE
        </span>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-white">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-beige-200/70">
          Already have an account?{' '}
          <Link href="/auth/login" className="font-semibold text-gold-600 hover:underline dark:text-gold-300">
            Sign in
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="hive-input"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="hive-input"
          />
          <input
            type="tel"
            placeholder="Phone / WhatsApp (optional)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="hive-input"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
            className="hive-input"
          >
            <option value="buyer">Role: Buyer</option>
            <option value="tenant">Role: Tenant</option>
            <option value="seller">Role: Property Seller</option>
            <option value="landlord">Role: Landlord</option>
            <option value="agent">Role: Real Estate Agent</option>
          </select>
          {role === 'agent' && (
            <input
              type="text"
              placeholder="Agency / Brokerage Name"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              className="hive-input"
            />
          )}
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min. 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="hive-input"
          />
          <button type="submit" disabled={busy} className="hive-btn-gold w-full py-3">
            {busy ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
