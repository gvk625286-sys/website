'use client';

import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Calculator } from 'lucide-react';
import { calculateEmi, formatPrice } from '@/lib/utils';

interface EmiCalculatorProps {
  initialPrice?: number;
  compact?: boolean;
}

export function EmiCalculator({ initialPrice = 1500000, compact = false }: EmiCalculatorProps) {
  const [price, setPrice] = useState(initialPrice);
  const [downPercent, setDownPercent] = useState(20);
  const [rate, setRate] = useState(6.25);
  const [years, setYears] = useState(30);

  const downPayment = (price * downPercent) / 100;
  const loanAmount = Math.max(0, price - downPayment);

  const result = useMemo(
    () => calculateEmi(loanAmount, rate, years),
    [loanAmount, rate, years]
  );

  const chartData = [
    { name: 'Principal Loan', value: Math.round(result.principal), color: '#091224' },
    { name: 'Total Interest', value: Math.round(result.totalInterest), color: '#CFA140' },
  ];

  return (
    <div className="hive-card p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
          <Calculator className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
            EMI & Mortgage Calculator
          </h3>
          <p className="text-xs text-navy-500 dark:text-beige-200/70">
            Instant monthly ownership estimate with principal vs. interest split
          </p>
        </div>
      </div>

      <div className={`mt-6 grid gap-8 ${compact ? 'grid-cols-1' : 'lg:grid-cols-2'}`}>
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-xs font-semibold text-navy-700 dark:text-beige-100">
              <span>Property Price</span>
              <span className="text-gold-600 dark:text-gold-300">{formatPrice(price)}</span>
            </div>
            <input
              type="range"
              min={100000}
              max={15000000}
              step={25000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="mt-2 w-full accent-gold-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-navy-700 dark:text-beige-100">
              <span>Down Payment ({downPercent}%)</span>
              <span className="text-gold-600 dark:text-gold-300">{formatPrice(downPayment)}</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              className="mt-2 w-full accent-gold-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-navy-700 dark:text-beige-100">
              <span>Interest Rate (APR)</span>
              <span className="text-gold-600 dark:text-gold-300">{rate.toFixed(2)}%</span>
            </div>
            <input
              type="range"
              min={1.5}
              max={12}
              step={0.05}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="mt-2 w-full accent-gold-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-navy-700 dark:text-beige-100">
              <span>Loan Tenure</span>
              <span className="text-gold-600 dark:text-gold-300">{years} Years</span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="mt-2 w-full accent-gold-500"
            />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl bg-beige-50 p-6 dark:bg-navy-900/60">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-navy-500 dark:text-gold-300">
            Estimated Monthly EMI
          </p>
          <p className="mt-1 font-serif text-4xl font-bold text-navy-900 dark:text-white">
            {formatPrice(result.monthlyPayment)}
            <span className="text-base font-sans font-normal text-navy-500 dark:text-beige-200/70">
              /mo
            </span>
          </p>

          <div className="mt-4 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={72}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => formatPrice(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid w-full grid-cols-2 gap-3 text-center text-xs">
            <div className="rounded-xl border border-beige-200 bg-white p-3 dark:border-white/10 dark:bg-surface-darkCard">
              <p className="flex items-center justify-center gap-1.5 text-navy-500 dark:text-beige-200/70">
                <span className="h-2.5 w-2.5 rounded-full bg-navy-900 dark:bg-navy-400" />
                Loan Amount
              </p>
              <p className="mt-1 font-semibold text-navy-900 dark:text-white">
                {formatPrice(result.principal)}
              </p>
            </div>
            <div className="rounded-xl border border-beige-200 bg-white p-3 dark:border-white/10 dark:bg-surface-darkCard">
              <p className="flex items-center justify-center gap-1.5 text-navy-500 dark:text-beige-200/70">
                <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />
                Total Interest
              </p>
              <p className="mt-1 font-semibold text-navy-900 dark:text-white">
                {formatPrice(result.totalInterest)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-navy-500 dark:text-beige-200/60">
            Total Payable: <strong className="text-navy-800 dark:text-white">{formatPrice(result.totalPayment)}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
