import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { NearbyPlace } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency = 'USD', priceUnit = 'total'): string {
  const num = Number(amount) || 0;
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(num);
  if (priceUnit === 'month') return `${formatted}/mo`;
  if (priceUnit === 'year') return `${formatted}/yr`;
  return formatted;
}

export function formatCompactPrice(amount: number, currency = 'USD'): string {
  const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  if (amount >= 1_000_000) return `${sym}${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 2)}M`;
  if (amount >= 1_000) return `${sym}${(amount / 1_000).toFixed(0)}K`;
  return `${sym}${amount}`;
}

export function formatArea(sqft: number): string {
  return `${new Intl.NumberFormat('en-US').format(Math.round(sqft || 0))} sq ft`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function parseNearbyPlaces(json: string | null | undefined): NearbyPlace[] {
  return safeJsonParse<NearbyPlace[]>(json, []);
}

export function calculateEmi(principal: number, annualRatePercent: number, years: number) {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(years * 12));
  const r = Math.max(0, annualRatePercent) / 12 / 100;
  if (r === 0) {
    const monthly = P / n;
    return {
      monthlyPayment: monthly,
      totalPayment: P,
      totalInterest: 0,
      principal: P,
    };
  }
  const factor = Math.pow(1 + r, n);
  const monthly = (P * r * factor) / (factor - 1);
  const totalPayment = monthly * n;
  const totalInterest = totalPayment - P;
  return {
    monthlyPayment: monthly,
    totalPayment,
    totalInterest,
    principal: P,
  };
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const PROPERTY_TYPE_LABELS: Record<string, string> = {
  apartment: 'Apartment',
  villa: 'Villa',
  house: 'Independent House',
  plot: 'Residential Plot',
  commercial: 'Commercial',
  office: 'Office Space',
  shop: 'Retail Shop',
};

export const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  sold: 'bg-navy-500/15 text-navy-700 dark:text-navy-200 border-navy-500/30',
  rented: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  completed: 'bg-navy-500/15 text-navy-700 dark:text-navy-200 border-navy-500/30',
  cancelled: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  new: 'bg-gold-400/20 text-gold-700 dark:text-gold-300 border-gold-400/40',
  contacted: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  qualified: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  closed: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  open: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  reviewed: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  resolved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  dismissed: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
};
