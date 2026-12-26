import type { Metadata } from 'next';
import Link from 'next/link';
import { EmiCalculator } from '@/components/EmiCalculator';
import { ArrowRight, Landmark, Percent, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'EMI & Mortgage Calculator',
  description: 'Calculate monthly mortgage EMI, down payment, and total interest for HIVE properties.',
};

export default function CalculatorPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
          Financial Planning
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
          Plan Your Property Financing
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-navy-500 dark:text-beige-200/75">
          Adjust purchase price, down payment, interest rate, and tenure to forecast your monthly ownership commitment.
        </p>
      </div>

      <EmiCalculator initialPrice={1850000} />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          {
            icon: Landmark,
            title: '20% Down Standard',
            desc: 'Most prime lenders waive private mortgage insurance once equity reaches 20%.',
          },
          {
            icon: Percent,
            title: 'Compare Rate Terms',
            desc: 'A 0.5% APR reduction on a 30-year note can save tens of thousands over life of loan.',
          },
          {
            icon: ShieldCheck,
            title: 'Budget Safely',
            desc: 'Financial advisors typically recommend keeping total housing costs below 28–32% of gross income.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="hive-card p-6">
              <Icon className="h-6 w-6 text-gold-500" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-navy-900 dark:text-white">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-navy-600 dark:text-beige-200/75">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 text-center">
        <Link href="/properties?listing_type=buy" className="hive-btn-primary px-6 py-3">
          Browse Homes For Sale
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
