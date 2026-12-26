'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  Camera,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function SellPropertyPage() {
  const [sqft, setSqft] = useState(3200);
  const [city, setCity] = useState('Beverly Hills');
  const [type, setType] = useState('villa');

  const baseRate =
    city === 'Manhattan'
      ? 1650
      : city === 'Beverly Hills'
        ? 1180
        : city === 'San Francisco'
          ? 1220
          : city === 'Miami Beach'
            ? 940
            : 560;
  const typeMult =
    type === 'villa' ? 1.15 : type === 'commercial' ? 1.08 : type === 'apartment' ? 0.96 : 0.9;
  const estMid = Math.round(sqft * baseRate * typeMult);
  const estLow = Math.round(estMid * 0.92);
  const estHigh = Math.round(estMid * 1.09);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 py-20 text-white">
        <img
          src="/images/villa-emerald.jpg"
          alt="Luxury villa exterior"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/45" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/40 bg-gold-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              HIVE Seller Studio
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              List Your Property With Precision &amp; Reach Qualified Buyers.
            </h1>
            <p className="mt-4 text-base text-beige-200/80">
              Showcase your home with editorial photography, verified status badges, real-time analytics, and direct tour scheduling — all from one platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard/seller?tab=add" className="hive-btn-gold px-7 py-3.5">
                Start Listing Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-gold-300 hover:bg-white/10"
              >
                Create Seller Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Instant Demo Valuation Estimator */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="hive-card grid gap-8 p-8 lg:grid-cols-2 lg:p-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600 dark:text-gold-300">
              Quick Estimate (Local Market Heuristic)
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white">
              Instant Property Valuation Preview
            </h2>
            <p className="mt-2 text-sm text-navy-600 dark:text-beige-200/75">
              Estimate your listing range using HIVE&apos;s baseline price-per-square-foot benchmarks. Request a verified advisor CMA for exact appraisal pricing.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-navy-600 dark:text-beige-200/70">
                  Market City
                </label>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="hive-input mt-1">
                  <option>Beverly Hills</option>
                  <option>Manhattan</option>
                  <option>San Francisco</option>
                  <option>Miami Beach</option>
                  <option>Austin</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-navy-600 dark:text-beige-200/70">
                  Property Type
                </label>
                <select value={type} onChange={(e) => setType(e.target.value)} className="hive-input mt-1">
                  <option value="villa">Luxury Villa</option>
                  <option value="apartment">Apartment / Penthouse</option>
                  <option value="house">Independent House</option>
                  <option value="commercial">Commercial Space</option>
                </select>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-navy-700 dark:text-beige-100">
                  <span>Interior Area</span>
                  <span className="text-gold-600 dark:text-gold-300">{sqft.toLocaleString()} sq ft</span>
                </div>
                <input
                  type="range"
                  min={700}
                  max={10000}
                  step={100}
                  value={sqft}
                  onChange={(e) => setSqft(Number(e.target.value))}
                  className="mt-2 w-full accent-gold-500"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl bg-navy-950 p-8 text-center text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              Estimated Listing Range
            </p>
            <p className="mt-3 font-serif text-4xl font-bold text-white sm:text-5xl">
              {formatPrice(estMid)}
            </p>
            <p className="mt-2 text-sm text-beige-200/75">
              Range: {formatPrice(estLow)} – {formatPrice(estHigh)}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-left text-xs">
              <div className="rounded-xl border border-white/10 bg-navy-900/70 p-3">
                <CheckCircle2 className="h-4 w-4 text-gold-300" />
                <p className="mt-1 font-semibold">Verified Badge Eligible</p>
                <p className="text-beige-200/60">Faster buyer trust &amp; higher tour conversion.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-navy-900/70 p-3">
                <BarChart3 className="h-4 w-4 text-gold-300" />
                <p className="mt-1 font-semibold">Live Engagement Tracking</p>
                <p className="text-beige-200/60">Monitor views, inquiries &amp; bookings.</p>
              </div>
            </div>
            <Link href="/dashboard/seller?tab=add" className="hive-btn-gold mt-6 w-full py-3">
              Publish This Property
            </Link>
          </div>
        </div>
      </section>

      {/* Why List With HIVE */}
      <section className="bg-beige-100/70 py-16 dark:bg-navy-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-3xl font-bold text-navy-900 dark:text-white">
            Built for Serious Sellers &amp; Developers
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Camera,
                title: 'High-Resolution Showcases',
                desc: 'Multi-image galleries, schematic floor plans, and full-screen lightbox presentation tailored for luxury buyers.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Listing Moderation',
                desc: 'Every submission goes through admin review to maintain marketplace trust and attract qualified inquiries.',
              },
              {
                icon: Award,
                title: 'Direct Lead & Tour Pipeline',
                desc: 'Receive WhatsApp inquiries, direct messages, and in-person/video visit bookings straight in your studio.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="hive-card p-7">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-navy-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-navy-600 dark:text-beige-200/75">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
