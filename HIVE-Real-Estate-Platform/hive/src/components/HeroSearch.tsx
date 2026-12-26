'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Search, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function HeroSearch() {
  const router = useRouter();
  const [mode, setMode] = useState<'buy' | 'rent' | 'sell'>('buy');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('all');
  const [budget, setBudget] = useState('');
  const [aiMode, setAiMode] = useState(false);
  const [aiQuery, setAiQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'sell') {
      router.push('/dashboard/seller?tab=add');
      return;
    }
    if (aiMode && aiQuery.trim()) {
      router.push(`/ai-match?q=${encodeURIComponent(aiQuery.trim())}`);
      return;
    }
    const params = new URLSearchParams();
    params.set('listing_type', mode);
    if (location.trim()) params.set('city', location.trim());
    if (propertyType !== 'all') params.set('property_type', propertyType);
    if (budget) params.set('max_price', budget);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className="mx-auto w-full max-w-5xl rounded-3xl border border-white/25 bg-white/95 p-3 shadow-luxury-dark backdrop-blur-xl dark:border-white/10 dark:bg-navy-950/90 sm:p-4">
      {/* Tabs */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex rounded-xl bg-beige-100 p-1 dark:bg-navy-900">
          {(['buy', 'rent', 'sell'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={cn(
                'rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider transition',
                mode === tab
                  ? 'bg-navy-900 text-gold-300 shadow dark:bg-gold-400 dark:text-navy-950'
                  : 'text-navy-600 hover:text-navy-900 dark:text-beige-200/70 dark:hover:text-white'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {mode !== 'sell' && (
          <button
            type="button"
            onClick={() => setAiMode((v) => !v)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
              aiMode
                ? 'border-gold-400 bg-gold-400/20 text-gold-700 dark:text-gold-300'
                : 'border-beige-200 text-navy-600 hover:border-gold-400 dark:border-white/15 dark:text-beige-200'
            )}
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-500" />
            {aiMode ? 'AI Search Active' : 'Try AI Search'}
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        {mode === 'sell' ? (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-beige-50 px-5 py-4 dark:bg-navy-900/70 sm:flex-row">
            <div className="text-left">
              <p className="font-serif text-lg font-semibold text-navy-900 dark:text-white">
                Ready to showcase your property?
              </p>
              <p className="text-xs text-navy-600 dark:text-beige-200/70">
                Publish to HIVE’s verified network with high-resolution galleries, lead tracking, and instant tour scheduling.
              </p>
            </div>
            <button type="submit" className="hive-btn-gold shrink-0 px-6 py-3">
              List Your Property
            </button>
          </div>
        ) : aiMode ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Sparkles className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder='e.g. "4 bed luxury villa in Beverly Hills under $5M" or "furnished apartment for rent in Austin"'
                className="hive-input pl-11 py-3.5"
              />
            </div>
            <button type="submit" className="hive-btn-gold shrink-0 px-7 py-3.5">
              <Sparkles className="h-4 w-4" />
              Match Properties
            </button>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, neighborhood, or ZIP..."
                className="hive-input pl-10 py-3"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="hive-input py-3"
                aria-label="Property type"
              >
                <option value="all">All Types</option>
                <option value="villa">Luxury Villa</option>
                <option value="apartment">Apartment</option>
                <option value="house">Independent House</option>
                <option value="plot">Residential Plot</option>
                <option value="commercial">Commercial Building</option>
                <option value="office">Office Space</option>
                <option value="shop">Retail Shop</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="hive-input py-3"
                aria-label="Maximum budget"
              >
                <option value="">Any Budget</option>
                {mode === 'buy' ? (
                  <>
                    <option value="1000000">Up to $1M</option>
                    <option value="2500000">Up to $2.5M</option>
                    <option value="5000000">Up to $5M</option>
                    <option value="10000000">Up to $10M</option>
                    <option value="25000000">Up to $25M</option>
                  </>
                ) : (
                  <>
                    <option value="5000">Up to $5,000/mo</option>
                    <option value="10000">Up to $10,000/mo</option>
                    <option value="20000">Up to $20,000/mo</option>
                    <option value="30000">Up to $30,000/mo</option>
                  </>
                )}
              </select>
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="hive-btn-primary h-full w-full py-3">
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
