'use client';

import Link from 'next/link';
import { GitCompareArrows, X } from 'lucide-react';
import { useCompare } from './CompareContext';

export function CompareBar() {
  const { items, removeCompare, clearCompare } = useCompare();

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-gold-400/40 bg-navy-950/95 p-3 text-white shadow-luxury-dark backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-x-auto">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-400/20 text-gold-300">
            <GitCompareArrows className="h-4 w-4" />
          </span>
          <div className="flex items-center gap-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="group relative flex items-center gap-1.5 rounded-lg bg-white/10 pl-1 pr-2 py-1 text-xs"
              >
                <img
                  src={item.images?.[0]?.url || '/images/hero-villa.jpg'}
                  alt={item.title}
                  className="h-6 w-6 rounded object-cover"
                />
                <span className="max-w-[90px] truncate">{item.title}</span>
                <button
                  onClick={() => removeCompare(item.id)}
                  aria-label="Remove from compare"
                  className="text-beige-200/60 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearCompare}
            className="rounded-lg px-2.5 py-1.5 text-xs text-beige-200/70 hover:text-white"
          >
            Clear
          </button>
          <Link href="/compare" className="hive-btn-gold px-4 py-1.5 text-xs">
            Compare ({items.length})
          </Link>
        </div>
      </div>
    </div>
  );
}
