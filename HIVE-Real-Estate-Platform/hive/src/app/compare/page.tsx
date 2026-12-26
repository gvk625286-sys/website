'use client';

import Link from 'next/link';
import { GitCompareArrows, ShieldCheck, Trash2, X } from 'lucide-react';
import { useCompare } from '@/components/CompareContext';
import { formatArea, formatPrice, PROPERTY_TYPE_LABELS } from '@/lib/utils';

export default function ComparePage() {
  const { items, removeCompare, clearCompare } = useCompare();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
            Decision Matrix
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
            Compare Properties
          </h1>
          <p className="mt-1 text-sm text-navy-500 dark:text-beige-200/70">
            Analyze up to 4 residences side-by-side across price, size, location, and amenities.
          </p>
        </div>
        {items.length > 0 && (
          <button onClick={clearCompare} className="hive-btn-outline text-xs text-rose-600">
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="hive-card mt-10 flex flex-col items-center justify-center p-16 text-center">
          <GitCompareArrows className="h-12 w-12 text-gold-400" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-navy-900 dark:text-white">
            Your comparison list is empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-navy-500 dark:text-beige-200/70">
            Click the compare icon on any property card to stack prices, square footage, and features side-by-side.
          </p>
          <Link href="/properties" className="hive-btn-primary mt-6">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="hive-card mt-8 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-beige-200 dark:border-white/10">
                <th className="w-44 p-5 text-xs font-bold uppercase tracking-wider text-navy-500 dark:text-beige-200/60">
                  Property
                </th>
                {items.map((p) => (
                  <th key={p.id} className="p-5 align-top">
                    <div className="relative">
                      <button
                        onClick={() => removeCompare(p.id)}
                        className="absolute right-2 top-2 rounded-lg bg-navy-950/75 p-1 text-white hover:bg-rose-500"
                        aria-label="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <img
                        src={p.images?.[0]?.url || '/images/villa-emerald.jpg'}
                        alt={p.title}
                        className="h-36 w-full rounded-xl object-cover"
                      />
                      <Link
                        href={`/properties/${p.slug}`}
                        className="mt-3 block font-serif text-base font-semibold text-navy-900 hover:text-gold-600 dark:text-white dark:hover:text-gold-300"
                      >
                        {p.title}
                      </Link>
                      <p className="text-xs font-normal text-navy-500 dark:text-beige-200/70">
                        {p.city}, {p.state}
                      </p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-200/70 dark:divide-white/10">
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Price</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4 font-serif text-lg font-bold text-navy-900 dark:text-gold-300">
                    {formatPrice(p.price, p.currency, p.price_unit)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Price / sq ft</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.area_sqft > 0 ? `$${Math.round(p.price / p.area_sqft).toLocaleString()}` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Type</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4">{PROPERTY_TYPE_LABELS[p.property_type]}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Bedrooms / Baths</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4">{p.bedrooms} Beds · {p.bathrooms} Baths</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Area</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4">{formatArea(p.area_sqft)}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Furnishing</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4 capitalize">{p.furnishing.replace('-', ' ')}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Year Built</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4">{p.year_built}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Verified</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.verified === 1 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="h-4 w-4" /> Verified
                      </span>
                    ) : 'Pending'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-navy-600 dark:text-beige-200/70">Amenities</td>
                {items.map((p) => (
                  <td key={p.id} className="p-4 text-xs">
                    {(p.amenities || []).slice(0, 5).map((a) => a.name).join(', ') || '—'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
