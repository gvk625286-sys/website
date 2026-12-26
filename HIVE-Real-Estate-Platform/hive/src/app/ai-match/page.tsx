'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sparkles, Wand2 } from 'lucide-react';
import type { PropertyItem } from '@/lib/types';
import { PropertyCard } from '@/components/PropertyCard';

const SAMPLE_PROMPTS = [
  '4 bed villa in Beverly Hills under $5M',
  'Furnished apartment for rent in Austin',
  'Penthouse for sale in Manhattan',
  'Executive office space in San Francisco',
  'Residential plot in Austin under $1M',
];

function AiMatchContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [budget, setBudget] = useState('');
  const [city, setCity] = useState('');
  const [listingType, setListingType] = useState<'' | 'buy' | 'rent'>('');
  const [results, setResults] = useState<PropertyItem[]>([]);
  const [explanation, setExplanation] = useState('');
  const [mode, setMode] = useState('');
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async (overrideQuery?: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: overrideQuery !== undefined ? overrideQuery : query,
          budget: budget ? Number(budget) : undefined,
          city: city || undefined,
          listing_type: listingType,
        }),
      });
      const data = (await res.json()) as {
        items: PropertyItem[];
        explanation: string;
        mode: string;
      };
      setResults(data.items || []);
      setExplanation(data.explanation || '');
      setMode(data.mode || '');
    } finally {
      setLoading(false);
    }
  }, [query, budget, city, listingType]);

  useEffect(() => {
    void runSearch(searchParams.get('q') || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-navy-gradient p-8 text-white shadow-luxury sm:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            HIVE AI Match
          </span>
          {mode && (
            <span className="rounded-full border border-white/20 px-3 py-1 text-[11px] text-beige-200/80">
              {mode === 'ai_provider'
                ? 'Powered by OpenAI NLP'
                : 'Built-in Smart Engine (Add OPENAI_API_KEY for LLM mode)'}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
          Describe your ideal property in natural language.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-beige-200/80">
          Ask for location, budget, bedrooms, furnishing, or investment style — HIVE parses intent and ranks listings instantly.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch();
          }}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Wand2 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-300" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try: "3 bed furnished villa for rent in Miami Beach under $25k"'
              className="w-full rounded-xl border border-white/20 bg-navy-950/75 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-beige-200/45 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            />
          </div>
          <button type="submit" disabled={loading} className="hive-btn-gold shrink-0 px-7 py-3.5">
            {loading ? 'Analyzing...' : 'Find Matches'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setQuery(p);
                void runSearch(p);
              }}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-beige-100 transition hover:border-gold-400 hover:bg-gold-400/15"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
          <input
            type="number"
            placeholder="Target Budget ($)"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="rounded-xl border border-white/15 bg-navy-950/60 px-3.5 py-2 text-xs text-white placeholder:text-beige-200/45"
          />
          <input
            type="text"
            placeholder="Preferred City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-white/15 bg-navy-950/60 px-3.5 py-2 text-xs text-white placeholder:text-beige-200/45"
          />
          <select
            value={listingType}
            onChange={(e) => setListingType(e.target.value as '' | 'buy' | 'rent')}
            className="rounded-xl border border-white/15 bg-navy-950/60 px-3.5 py-2 text-xs text-white"
          >
            <option value="">Buy or Rent</option>
            <option value="buy">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </div>
      </div>

      {explanation && (
        <div className="mt-6 rounded-xl border border-gold-400/40 bg-gold-50/80 px-4 py-3 text-sm font-medium text-navy-900 dark:bg-gold-400/10 dark:text-gold-200">
          <Sparkles className="mr-2 inline h-4 w-4 text-gold-500" />
          {explanation}
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="hive-card h-80 animate-pulse bg-beige-200/50 dark:bg-navy-900/50" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="hive-card p-12 text-center">
            <p className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
              No exact matches found for that prompt.
            </p>
            <p className="mt-2 text-sm text-navy-500 dark:text-beige-200/70">
              Try a broader budget or clear the query to see personalized recommendations.
            </p>
            <button onClick={() => { setQuery(''); void runSearch(''); }} className="hive-btn-primary mt-5">
              Show Top Recommendations
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AiMatchPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading AI Match...</div>}>
      <AiMatchContent />
    </Suspense>
  );
}
