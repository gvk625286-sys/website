'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bath,
  BedDouble,
  GitCompareArrows,
  Heart,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { cn, formatArea, formatPrice, PROPERTY_TYPE_LABELS } from '@/lib/utils';
import type { PropertyItem } from '@/lib/types';
import { useCompare } from './CompareContext';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

interface PropertyCardProps {
  property: PropertyItem;
  layout?: 'grid' | 'list';
  onFavoriteChange?: (id: string, favorited: boolean) => void;
}

export function PropertyCard({
  property,
  layout = 'grid',
  onFavoriteChange,
}: PropertyCardProps) {
  const [favorited, setFavorited] = useState(Boolean(property.is_favorited));
  const [savingFav, setSavingFav] = useState(false);
  const { toggleCompare, isComparing } = useCompare();
  const { user } = useAuth();

  const primaryImg =
    property.images?.find((i) => i.is_primary)?.url ||
    property.images?.[0]?.url ||
    '/images/villa-emerald.jpg';

  const comparing = isComparing(property.id);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Please sign in to save favorite properties');
      return;
    }
    setSavingFav(true);
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: property.id }),
      });
      const data = (await res.json()) as { favorited?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not update favorites');
      setFavorited(Boolean(data.favorited));
      onFavoriteChange?.(property.id, Boolean(data.favorited));
      toast.success(data.favorited ? 'Saved to favorites' : 'Removed from favorites');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setSavingFav(false);
    }
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(property);
  };

  const isList = layout === 'list';

  return (
    <Link
      href={`/properties/${property.slug}`}
      className={cn(
        'hive-card group overflow-hidden hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-luxury dark:hover:shadow-luxury-dark',
        isList ? 'flex flex-col sm:flex-row' : 'flex flex-col'
      )}
    >
      {/* Image */}
      <div
        className={cn(
          'relative overflow-hidden bg-navy-900/10',
          isList ? 'aspect-[4/3] w-full sm:w-80 sm:shrink-0' : 'aspect-[4/3] w-full'
        )}
      >
        <img
          src={primaryImg}
          alt={property.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/65 via-transparent to-navy-950/20" />

        {/* Badges top left */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md',
              property.listing_type === 'buy'
                ? 'bg-navy-900/85 text-gold-300'
                : 'bg-gold-400/95 text-navy-950'
            )}
          >
            {property.listing_type === 'buy' ? 'For Sale' : 'For Rent'}
          </span>
          {property.verified === 1 && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/90 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </span>
          )}
          {property.match_score && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-[10px] font-bold text-navy-900 shadow">
              <Sparkles className="h-3 w-3 text-gold-500" />
              {property.match_score}% Match
            </span>
          )}
        </div>

        {/* Actions top right */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            onClick={handleCompare}
            aria-label="Compare property"
            title="Compare"
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-lg backdrop-blur-md transition',
              comparing
                ? 'bg-gold-400 text-navy-950'
                : 'bg-navy-950/55 text-white hover:bg-navy-950/80'
            )}
          >
            <GitCompareArrows className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleFavorite}
            disabled={savingFav}
            aria-label="Save favorite"
            title={favorited ? 'Saved' : 'Save'}
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-lg backdrop-blur-md transition',
              favorited
                ? 'bg-rose-500 text-white'
                : 'bg-navy-950/55 text-white hover:bg-navy-950/80'
            )}
          >
            <Heart className={cn('h-3.5 w-3.5', favorited && 'fill-current')} />
          </button>
        </div>

        {/* Price bottom left */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <p className="font-serif text-xl font-bold text-white drop-shadow">
              {formatPrice(property.price, property.currency, property.price_unit)}
            </p>
            <p className="text-[11px] font-medium uppercase tracking-wider text-beige-100/85">
              {PROPERTY_TYPE_LABELS[property.property_type] || property.property_type}
            </p>
          </div>
          {property.featured === 1 && (
            <span className="rounded-md border border-gold-300/60 bg-navy-950/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-300">
              Featured
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-1 font-serif text-lg font-semibold text-navy-900 transition group-hover:text-gold-600 dark:text-white dark:group-hover:text-gold-300">
            {property.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-navy-500 dark:text-beige-200/70">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-500" />
            <span className="line-clamp-1">
              {[property.locality, property.city, property.state].filter(Boolean).join(', ')}
            </span>
          </p>
          {isList && (
            <p className="mt-3 line-clamp-2 text-sm text-navy-600 dark:text-beige-200/80">
              {property.description}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-beige-200/80 pt-3.5 text-xs font-medium text-navy-700 dark:border-white/10 dark:text-beige-100/85">
          <div className="flex items-center gap-3.5">
            {property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5 text-gold-500" />
                {property.bedrooms} Beds
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 text-gold-500" />
                {property.bathrooms} Baths
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-gold-500" />
              {formatArea(property.area_sqft)}
            </span>
          </div>
          <span className="text-[11px] font-semibold capitalize text-navy-400 dark:text-beige-300/60">
            {property.furnishing.replace('-', ' ')}
          </span>
        </div>
      </div>
    </Link>
  );
}
