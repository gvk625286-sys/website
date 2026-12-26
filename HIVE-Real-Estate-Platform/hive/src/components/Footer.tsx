'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';
import { toast } from 'sonner';

export function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not subscribe');
      toast.success(data.message || 'Welcome to HIVE Insider!');
      setEmail('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Subscription failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-navy-950 text-beige-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Newsletter Band */}
        <div className="mb-14 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-navy-900/80 p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              HIVE Private Dispatch
            </span>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-white sm:text-3xl">
              Off-market estates & AI valuation insights, weekly.
            </h3>
            <p className="mt-2 text-sm text-beige-200/70">
              Curated luxury launches, rental yield forecasts, and neighborhood price shifts delivered directly to your inbox.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-xl border border-white/15 bg-navy-950/90 px-4 py-3 text-sm text-white placeholder:text-beige-200/40 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
            />
            <button
              type="submit"
              disabled={submitting}
              className="hive-btn-gold shrink-0 px-6 py-3"
            >
              {submitting ? 'Joining...' : 'Subscribe'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Footer Grid */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo light size="lg" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-beige-200/70">
              Find Your Place. Build Your Future. HIVE brings architectural curation, verified property data, and intelligent discovery together for discerning buyers, sellers, and investors.
            </p>
            <div className="mt-6 space-y-2 text-sm text-beige-200/75">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-gold-300" />
                <span>450 Wilshire Blvd, Suite 1200, Beverly Hills, CA</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold-300" />
                <span>+1 (310) 555-0199</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold-300" />
                <span>concierge@hive.realestate</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              Discover
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-beige-200/75">
              <li><Link href="/properties?listing_type=buy" className="hover:text-white">Buy Property</Link></li>
              <li><Link href="/properties?listing_type=rent" className="hover:text-white">Rent Property</Link></li>
              <li><Link href="/properties?property_type=villa" className="hover:text-white">Luxury Villas</Link></li>
              <li><Link href="/properties?property_type=apartment" className="hover:text-white">Apartments & Penthouses</Link></li>
              <li><Link href="/properties?property_type=commercial" className="hover:text-white">Commercial & Offices</Link></li>
              <li><Link href="/properties?property_type=plot" className="hover:text-white">Residential Plots</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              Intelligence
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-beige-200/75">
              <li><Link href="/ai-match" className="hover:text-white">AI Property Match</Link></li>
              <li><Link href="/compare" className="hover:text-white">Side-by-Side Compare</Link></li>
              <li><Link href="/calculator" className="hover:text-white">EMI & Mortgage Calc</Link></li>
              <li><Link href="/properties?view=map" className="hover:text-white">Map Discovery</Link></li>
              <li><Link href="/properties?verified=1" className="hover:text-white">Verified Listings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              Company &amp; Portals
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-beige-200/75">
              <li><Link href="/sell" className="hover:text-white">Sell Property</Link></li>
              <li><Link href="/about" className="hover:text-white">About HIVE</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Buyer &amp; Tenant Hub</Link></li>
              <li><Link href="/dashboard/seller" className="hover:text-white">Seller Studio</Link></li>
              <li><Link href="/dashboard/agent" className="hover:text-white">Agent Dashboard</Link></li>
              <li><Link href="/dashboard/admin" className="hover:text-white">Admin Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-beige-200/50 sm:flex-row">
          <p>© {new Date().getFullYear()} HIVE Real Estate Technologies. All rights reserved.</p>
          <div className="flex items-center gap-2 text-beige-200/70">
            <ShieldCheck className="h-4 w-4 text-gold-300" />
            <span>Demo data seeded locally in SQLite · Cloud-ready PostgreSQL/Supabase schema included</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
