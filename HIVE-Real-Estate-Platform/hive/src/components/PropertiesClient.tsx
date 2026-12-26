'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import {
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { PropertyItem } from '@/lib/types';
import { PropertyCard } from './PropertyCard';
import { cn } from '@/lib/utils';

const PropertyMap = dynamic(() => import('./PropertyMap').then((m) => m.PropertyMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-[540px] items-center justify-center rounded-2xl border border-beige-200 bg-beige-100 text-sm text-navy-500 dark:border-white/10 dark:bg-navy-900">
      Loading interactive map...
    </div>
  ),
});

export function PropertiesClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<PropertyItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'grid' | 'list' | 'map'>(
    (searchParams.get('view') as 'grid' | 'list' | 'map') || 'grid'
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [listingType, setListingType] = useState(searchParams.get('listing_type') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('property_type') || 'all');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms] = useState(searchParams.get('bathrooms') || '');
  const [minArea, setMinArea] = useState(searchParams.get('min_area') || '');
  const [furnishing, setFurnishing] = useState(searchParams.get('furnishing') || 'all');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verified') === '1');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (listingType) params.set('listing_type', listingType);
    if (propertyType && propertyType !== 'all') params.set('property_type', propertyType);
    if (city.trim()) params.set('city', city.trim());
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    if (bedrooms) params.set('bedrooms', bedrooms);
    if (bathrooms) params.set('bathrooms', bathrooms);
    if (minArea) params.set('min_area', minArea);
    if (furnishing !== 'all') params.set('furnishing', furnishing);
    if (verifiedOnly) params.set('verified', '1');
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', view === 'map' ? '30' : '9');

    try {
      const res = await fetch(`/api/properties?${params.toString()}`, { cache: 'no-store' });
      const data = (await res.json()) as {
        items: PropertyItem[];
        total: number;
        totalPages: number;
      };
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [
    q,
    listingType,
    propertyType,
    city,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    furnishing,
    verifiedOnly,
    sort,
    page,
    view,
  ]);

  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  const resetFilters = () => {
    setQ('');
    setListingType('');
    setPropertyType('all');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('');
    setBathrooms('');
    setMinArea('');
    setFurnishing('all');
    setVerifiedOnly(false);
    setSort('newest');
    setPage(1);
    router.replace('/properties');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
            HIVE Marketplace
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
            {listingType === 'buy'
              ? 'Properties for Sale'
              : listingType === 'rent'
                ? 'Properties for Rent'
                : 'Explore All Properties'}
          </h1>
          <p className="mt-1 text-sm text-navy-500 dark:text-beige-200/70">
            {loading ? 'Searching verified inventory...' : `${total} curated ${total === 1 ? 'property' : 'properties'} matched`}
          </p>
        </div>

        {/* View switcher + Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="hive-btn-outline lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="hive-input w-auto py-2 text-xs font-semibold"
          >
            <option value="newest">Sort: Newest Listed</option>
            <option value="featured">Sort: Featured First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="area_desc">Area: Largest First</option>
            <option value="views_desc">Most Viewed</option>
          </select>

          <div className="inline-flex rounded-xl border border-beige-200 bg-white p-1 dark:border-white/15 dark:bg-navy-900">
            {(
              [
                { k: 'grid', icon: LayoutGrid, label: 'Grid' },
                { k: 'list', icon: List, label: 'List' },
                { k: 'map', icon: MapIcon, label: 'Map' },
              ] as const
            ).map(({ k, icon: Icon, label }) => (
              <button
                key={k}
                onClick={() => setView(k)}
                aria-label={label}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                  view === k
                    ? 'bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950'
                    : 'text-navy-600 hover:text-navy-900 dark:text-beige-200/70'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Search Strip */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, address, architectural feature..."
            className="hive-input pl-10"
          />
        </div>
        <button
          onClick={() => router.push('/ai-match')}
          className="hive-btn-gold shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          AI Natural Search
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={cn(
            'lg:col-span-3 lg:block',
            filtersOpen ? 'block' : 'hidden'
          )}
        >
          <div className="hive-card sticky top-24 space-y-5 p-5">
            <div className="flex items-center justify-between border-b border-beige-200 pb-3 dark:border-white/10">
              <h2 className="font-serif text-lg font-semibold text-navy-900 dark:text-white">
                Refine Results
              </h2>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-gold-500 dark:text-gold-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Listing Type */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                Transaction
              </label>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {[
                  { val: '', lbl: 'All' },
                  { val: 'buy', lbl: 'Buy' },
                  { val: 'rent', lbl: 'Rent' },
                ].map((opt) => (
                  <button
                    key={opt.lbl}
                    onClick={() => {
                      setListingType(opt.val);
                      setPage(1);
                    }}
                    className={cn(
                      'rounded-lg border px-2 py-2 text-xs font-semibold transition',
                      listingType === opt.val
                        ? 'border-navy-900 bg-navy-900 text-gold-300 dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950'
                        : 'border-beige-200 text-navy-700 hover:border-gold-400 dark:border-white/10 dark:text-beige-200'
                    )}
                  >
                    {opt.lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                City / Area
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                placeholder="Beverly Hills, Manhattan..."
                className="hive-input mt-2 py-2"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                Property Category
              </label>
              <select
                value={propertyType}
                onChange={(e) => {
                  setPropertyType(e.target.value);
                  setPage(1);
                }}
                className="hive-input mt-2 py-2"
              >
                <option value="all">All Categories</option>
                <option value="villa">Villas</option>
                <option value="apartment">Apartments</option>
                <option value="house">Independent Houses</option>
                <option value="plot">Residential Plots</option>
                <option value="commercial">Commercial Properties</option>
                <option value="office">Office Spaces</option>
                <option value="shop">Retail Shops</option>
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                Price Range ($)
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  className="hive-input py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  className="hive-input py-2 text-xs"
                />
              </div>
            </div>

            {/* Beds & Baths */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                  Beds
                </label>
                <select
                  value={bedrooms}
                  onChange={(e) => {
                    setBedrooms(e.target.value);
                    setPage(1);
                  }}
                  className="hive-input mt-1.5 py-2 text-xs"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                  Baths
                </label>
                <select
                  value={bathrooms}
                  onChange={(e) => {
                    setBathrooms(e.target.value);
                    setPage(1);
                  }}
                  className="hive-input mt-1.5 py-2 text-xs"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>
            </div>

            {/* Area */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                Min Area (sq ft)
              </label>
              <input
                type="number"
                placeholder="e.g. 2000"
                value={minArea}
                onChange={(e) => {
                  setMinArea(e.target.value);
                  setPage(1);
                }}
                className="hive-input mt-1.5 py-2 text-xs"
              />
            </div>

            {/* Furnishing */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                Furnishing
              </label>
              <select
                value={furnishing}
                onChange={(e) => {
                  setFurnishing(e.target.value);
                  setPage(1);
                }}
                className="hive-input mt-1.5 py-2 text-xs"
              >
                <option value="all">Any</option>
                <option value="furnished">Furnished</option>
                <option value="semi-furnished">Semi-Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </div>

            {/* Verified */}
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-beige-200 bg-beige-50/70 p-3 dark:border-white/10 dark:bg-navy-900/50">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => {
                  setVerifiedOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded accent-gold-500"
              />
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 dark:text-beige-100">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Verified Properties Only
              </span>
            </label>
          </div>
        </aside>

        {/* Results Area */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="hive-card h-80 animate-pulse bg-beige-200/50 dark:bg-navy-900/60" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="hive-card flex flex-col items-center justify-center p-14 text-center">
              <Search className="h-10 w-10 text-gold-400" />
              <h3 className="mt-4 font-serif text-xl font-semibold text-navy-900 dark:text-white">
                No matching properties found
              </h3>
              <p className="mt-2 max-w-md text-sm text-navy-500 dark:text-beige-200/70">
                Try broadening your price range, clearing the city filter, or asking HIVE AI Match to suggest nearby alternatives.
              </p>
              <button onClick={resetFilters} className="hive-btn-primary mt-6">
                Reset All Filters
              </button>
            </div>
          ) : view === 'map' ? (
            <div className="space-y-6">
              <PropertyMap properties={items} heightClass="h-[540px]" />
              <div className="grid gap-5 sm:grid-cols-2">
                {items.slice(0, 6).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </div>
          ) : view === 'list' ? (
            <div className="space-y-5">
              {items.map((property) => (
                <PropertyCard key={property.id} property={property} layout="list" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && view !== 'map' && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="hive-btn-outline px-4 py-2 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-xs font-semibold text-navy-600 dark:text-beige-200">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="hive-btn-outline px-4 py-2 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
