'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  Flag,
  GitCompareArrows,
  GraduationCap,
  Heart,
  Hospital,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  TrainFront,
  Trees,
  Utensils,
  X,
} from 'lucide-react';
import type { PropertyItem, ReviewItem } from '@/lib/types';
import { cn, formatArea, formatPrice, PROPERTY_TYPE_LABELS, timeAgo } from '@/lib/utils';
import { useAuth } from './AuthContext';
import { useCompare } from './CompareContext';
import { EmiCalculator } from './EmiCalculator';
import { PropertyCard } from './PropertyCard';
import { toast } from 'sonner';

const PropertyMap = dynamic(() => import('./PropertyMap').then((m) => m.PropertyMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] items-center justify-center rounded-2xl bg-beige-100 text-xs text-navy-500 dark:bg-navy-900">
      Loading neighborhood map...
    </div>
  ),
});

interface Props {
  property: PropertyItem;
  similar: PropertyItem[];
  initialReviews: ReviewItem[];
}

const NEARBY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  school: GraduationCap,
  hospital: Hospital,
  shopping: ShoppingBag,
  transport: TrainFront,
  park: Trees,
  dining: Utensils,
};

export function PropertyDetailClient({ property, similar, initialReviews }: Props) {
  const { user } = useAuth();
  const { toggleCompare, isComparing } = useCompare();

  const images =
    property.images && property.images.length > 0
      ? property.images
      : [{ id: 'default', property_id: property.id, url: '/images/hero-villa.jpg', caption: property.title, is_primary: 1, sort_order: 0 }];

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [favorited, setFavorited] = useState(Boolean(property.is_favorited));
  const [actionTab, setActionTab] = useState<'inquiry' | 'visit'>('inquiry');
  const [reportOpen, setReportOpen] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);

  // Inquiry form
  const [inqName, setInqName] = useState(user?.full_name || '');
  const [inqEmail, setInqEmail] = useState(user?.email || '');
  const [inqPhone, setInqPhone] = useState(user?.phone || '');
  const [inqMsg, setInqMsg] = useState(
    `Hello, I am interested in ${property.title}. Please share floor plans and availability.`
  );
  const [inqBusy, setInqBusy] = useState(false);

  // Visit form
  const [visitDate, setVisitDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400 * 1000);
    return d.toISOString().split('T')[0];
  });
  const [visitTime, setVisitTime] = useState('11:00');
  const [visitMode, setVisitMode] = useState<'in_person' | 'video'>('in_person');
  const [visitNotes, setVisitNotes] = useState('');
  const [visitBusy, setVisitBusy] = useState(false);

  // Review form
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revBusy, setRevBusy] = useState(false);

  // Report form
  const [repReason, setRepReason] = useState('Inaccurate pricing or details');
  const [repDetails, setRepDetails] = useState('');

  const handleFavorite = async () => {
    if (!user) {
      toast.info('Please sign in to save this property');
      return;
    }
    const res = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ property_id: property.id }),
    });
    if (res.ok) {
      const data = (await res.json()) as { favorited: boolean };
      setFavorited(data.favorited);
      toast.success(data.favorited ? 'Saved to favorites' : 'Removed from favorites');
    }
  };

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqBusy(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: property.id,
          name: inqName || user?.full_name || '',
          email: inqEmail || user?.email || '',
          phone: inqPhone || user?.phone || '',
          message: inqMsg,
          inquiry_type: 'info',
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not send inquiry');
      toast.success(data.message || 'Inquiry submitted!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send inquiry');
    } finally {
      setInqBusy(false);
    }
  };

  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVisitBusy(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: property.id,
          visitor_name: inqName || user?.full_name || '',
          visitor_email: inqEmail || user?.email || '',
          visitor_phone: inqPhone || user?.phone || '',
          visit_date: visitDate,
          visit_time: visitTime,
          visit_mode: visitMode,
          notes: visitNotes,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not schedule visit');
      toast.success(data.message || 'Tour scheduled!');
      setVisitNotes('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Scheduling failed');
    } finally {
      setVisitBusy(false);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to leave a review');
      return;
    }
    setRevBusy(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: property.id,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not post review');
      setReviews((prev) => [
        {
          id: data.id || String(Date.now()),
          property_id: property.id,
          agent_id: property.agent_id,
          user_id: user.id,
          user_name: user.full_name,
          user_avatar: '',
          rating: revRating,
          title: revTitle,
          comment: revComment,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      setRevTitle('');
      setRevComment('');
      toast.success('Review published!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish review');
    } finally {
      setRevBusy(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        property_id: property.id,
        reason: repReason,
        details: repDetails,
      }),
    });
    if (res.ok) {
      toast.success('Report sent to moderation team.');
      setReportOpen(false);
      setRepDetails('');
    }
  };

  const whatsappNumber = (
    property.agent?.whatsapp ||
    process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP ||
    '+13105550199'
  ).replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi, I'm interested in "${property.title}" (${formatPrice(property.price, property.currency, property.price_unit)}) listed on HIVE.`
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-navy-500 dark:text-beige-200/70">
        <Link href="/" className="hover:text-gold-600">Home</Link>
        <span>/</span>
        <Link href="/properties" className="hover:text-gold-600">Properties</Link>
        <span>/</span>
        <Link href={`/properties?city=${encodeURIComponent(property.city)}`} className="hover:text-gold-600">
          {property.city}
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-navy-900 dark:text-white">{property.title}</span>
      </nav>

      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-navy-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-300 dark:bg-gold-400 dark:text-navy-950">
              {property.listing_type === 'buy' ? 'For Sale' : 'For Rent'}
            </span>
            <span className="rounded-lg border border-beige-300 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-navy-700 dark:border-white/15 dark:text-beige-200">
              {PROPERTY_TYPE_LABELS[property.property_type] || property.property_type}
            </span>
            {property.verified === 1 && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                HIVE Verified
              </span>
            )}
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
            {property.title}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-navy-600 dark:text-beige-200/75">
            <MapPin className="h-4 w-4 text-gold-500" />
            {[property.address, property.locality, property.city, property.state, property.postal_code]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <p className="font-serif text-3xl font-bold text-navy-900 dark:text-gold-300 sm:text-4xl">
            {formatPrice(property.price, property.currency, property.price_unit)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={handleFavorite} className="hive-btn-outline px-3.5 py-2 text-xs">
              <Heart className={cn('h-4 w-4', favorited && 'fill-rose-500 text-rose-500')} />
              {favorited ? 'Saved' : 'Save'}
            </button>
            <button
              onClick={() => toggleCompare(property)}
              className={cn(
                'hive-btn-outline px-3.5 py-2 text-xs',
                isComparing(property.id) && 'border-gold-400 bg-gold-400/15 text-navy-900 dark:text-gold-300'
              )}
            >
              <GitCompareArrows className="h-4 w-4" />
              {isComparing(property.id) ? 'Comparing' : 'Compare'}
            </button>
            <button
              onClick={() => setReportOpen(true)}
              className="hive-btn-outline px-3 py-2 text-xs text-rose-600 hover:border-rose-400 dark:text-rose-400"
            >
              <Flag className="h-3.5 w-3.5" />
              Report
            </button>
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="mt-6 grid gap-3 lg:grid-cols-4">
        <div
          onClick={() => setLightboxOpen(true)}
          className="relative aspect-[16/10] cursor-pointer overflow-hidden rounded-2xl bg-navy-900/10 lg:col-span-3"
        >
          <img
            src={images[activeIdx]?.url}
            alt={images[activeIdx]?.caption || property.title}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
          <span className="absolute bottom-3 right-3 rounded-lg bg-navy-950/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            {activeIdx + 1} / {images.length} · Expand Gallery
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          {images.slice(0, 3).map((img, idx) => (
            <button
              key={img.id}
              onClick={() => setActiveIdx(idx)}
              className={cn(
                'relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition lg:aspect-auto lg:h-full',
                activeIdx === idx
                  ? 'border-gold-400 shadow-gold'
                  : 'border-transparent opacity-80 hover:opacity-100'
              )}
            >
              <img
                src={img.url}
                alt={img.caption || property.title}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left Details Column */}
        <div className="space-y-8 lg:col-span-8">
          {/* Quick Specs Bar */}
          <div className="hive-card grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-beige-100 text-gold-600 dark:bg-navy-900 dark:text-gold-300">
                <BedDouble className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-navy-500 dark:text-beige-200/60">Bedrooms</p>
                <p className="font-semibold text-navy-900 dark:text-white">{property.bedrooms || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-beige-100 text-gold-600 dark:bg-navy-900 dark:text-gold-300">
                <Bath className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-navy-500 dark:text-beige-200/60">Bathrooms</p>
                <p className="font-semibold text-navy-900 dark:text-white">{property.bathrooms || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-beige-100 text-gold-600 dark:bg-navy-900 dark:text-gold-300">
                <Maximize2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-navy-500 dark:text-beige-200/60">Area</p>
                <p className="font-semibold text-navy-900 dark:text-white">{formatArea(property.area_sqft)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-beige-100 text-gold-600 dark:bg-navy-900 dark:text-gold-300">
                <Car className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-navy-500 dark:text-beige-200/60">Parking</p>
                <p className="font-semibold text-navy-900 dark:text-white">{property.parking_spaces} Spaces</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <section className="hive-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
              Architectural Overview
            </h2>
            <p className="mt-4 leading-relaxed text-navy-700 dark:text-beige-100/85">
              {property.description}
            </p>

            {/* Full Spec Grid */}
            <div className="mt-6 grid gap-3 border-t border-beige-200 pt-6 text-sm sm:grid-cols-2 lg:grid-cols-3 dark:border-white/10">
              <div className="flex items-center justify-between rounded-xl bg-beige-50 px-3.5 py-2.5 dark:bg-navy-900/50">
                <span className="text-navy-500 dark:text-beige-200/60">Year Built</span>
                <span className="font-semibold text-navy-900 dark:text-white">{property.year_built}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-beige-50 px-3.5 py-2.5 dark:bg-navy-900/50">
                <span className="text-navy-500 dark:text-beige-200/60">Furnishing</span>
                <span className="font-semibold capitalize text-navy-900 dark:text-white">
                  {property.furnishing.replace('-', ' ')}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-beige-50 px-3.5 py-2.5 dark:bg-navy-900/50">
                <span className="flex items-center gap-1 text-navy-500 dark:text-beige-200/60">
                  <Compass className="h-3.5 w-3.5" /> Facing
                </span>
                <span className="font-semibold text-navy-900 dark:text-white">{property.facing}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-beige-50 px-3.5 py-2.5 dark:bg-navy-900/50">
                <span className="flex items-center gap-1 text-navy-500 dark:text-beige-200/60">
                  <Layers className="h-3.5 w-3.5" /> Floors
                </span>
                <span className="font-semibold text-navy-900 dark:text-white">
                  {property.floor_number > 0 ? `Floor ${property.floor_number}` : `${property.floors} Levels`}
                </span>
              </div>
              {property.lot_size_sqft > 0 && (
                <div className="flex items-center justify-between rounded-xl bg-beige-50 px-3.5 py-2.5 dark:bg-navy-900/50">
                  <span className="text-navy-500 dark:text-beige-200/60">Lot Size</span>
                  <span className="font-semibold text-navy-900 dark:text-white">
                    {formatArea(property.lot_size_sqft)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between rounded-xl bg-beige-50 px-3.5 py-2.5 dark:bg-navy-900/50">
                <span className="text-navy-500 dark:text-beige-200/60">Views</span>
                <span className="font-semibold text-navy-900 dark:text-white">
                  {property.views_count.toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </section>

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <section className="hive-card p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
                Curated Amenities & Features
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {property.amenities.map((am) => (
                  <div
                    key={am.id}
                    className="flex items-center gap-2.5 rounded-xl border border-beige-200/80 bg-beige-50/70 px-3.5 py-3 text-sm font-medium text-navy-800 dark:border-white/10 dark:bg-navy-900/40 dark:text-beige-100"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-500" />
                    <span>{am.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Floor Plan Schematic */}
          <section className="hive-card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
                Floor Plan Layout
              </h2>
              <span className="rounded-lg bg-gold-400/15 px-2.5 py-1 text-xs font-semibold text-gold-700 dark:text-gold-300">
                Schematic Preview · {formatArea(property.area_sqft)}
              </span>
            </div>
            <div className="mt-5 rounded-2xl border border-navy-900/15 bg-navy-950 p-6 text-gold-200">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-gold-300/35 bg-navy-900/70 p-4 sm:col-span-2">
                  <p className="text-[11px] uppercase tracking-widest text-gold-300">Primary Living Pavilion</p>
                  <p className="mt-1 font-serif text-lg text-white">
                    {Math.round(property.area_sqft * 0.36).toLocaleString()} sq ft
                  </p>
                  <p className="mt-1 text-xs text-beige-200/60">Open-plan lounge, dining &amp; glass frontage</p>
                </div>
                <div className="rounded-xl border border-gold-300/35 bg-navy-900/70 p-4">
                  <p className="text-[11px] uppercase tracking-widest text-gold-300">Chef Kitchen</p>
                  <p className="mt-1 font-serif text-lg text-white">
                    {Math.round(property.area_sqft * 0.14).toLocaleString()} sq ft
                  </p>
                  <p className="mt-1 text-xs text-beige-200/60">Island &amp; pantry</p>
                </div>
                <div className="rounded-xl border border-gold-300/35 bg-navy-900/70 p-4">
                  <p className="text-[11px] uppercase tracking-widest text-gold-300">Private Suites ({property.bedrooms || 1})</p>
                  <p className="mt-1 font-serif text-lg text-white">
                    {Math.round(property.area_sqft * 0.32).toLocaleString()} sq ft
                  </p>
                  <p className="mt-1 text-xs text-beige-200/60">En-suite &amp; dressing zones</p>
                </div>
                <div className="rounded-xl border border-gold-300/35 bg-navy-900/70 p-4 sm:col-span-2">
                  <p className="text-[11px] uppercase tracking-widest text-gold-300">Terrace / Utility / Circulation</p>
                  <p className="mt-1 font-serif text-lg text-white">
                    {Math.round(property.area_sqft * 0.18).toLocaleString()} sq ft
                  </p>
                  <p className="mt-1 text-xs text-beige-200/60">
                    {property.facing} orientation · Request verified CAD sheet via inquiry form
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Map & Nearby Facilities */}
          <section className="hive-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
              Location &amp; Neighborhood
            </h2>
            <p className="mt-1 text-sm text-navy-500 dark:text-beige-200/70">
              {property.city}, {property.state} · Exact coordinates pinned
            </p>
            <div className="mt-5">
              <PropertyMap properties={[property]} heightClass="h-[340px]" selectedId={property.id} />
            </div>

            {property.nearby_places && property.nearby_places.length > 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {property.nearby_places.map((place, idx) => {
                  const Icon = NEARBY_ICONS[place.category] || Building2;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-beige-200 bg-beige-50/70 px-4 py-3 dark:border-white/10 dark:bg-navy-900/50"
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900/10 text-navy-800 dark:bg-gold-400/15 dark:text-gold-300">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-navy-900 dark:text-white">{place.name}</p>
                          <p className="text-[11px] capitalize text-navy-500 dark:text-beige-200/60">
                            {place.category}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-gold-600 dark:text-gold-300">
                        {place.distance_km} km
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* EMI Calculator */}
          {property.listing_type === 'buy' && (
            <EmiCalculator initialPrice={property.price} compact />
          )}

          {/* Reviews */}
          <section className="hive-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
              Verified Reviews ({reviews.length})
            </h2>

            <form onSubmit={handleReview} className="mt-5 space-y-3 rounded-2xl bg-beige-50 p-5 dark:bg-navy-900/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900 dark:text-white">
                  Share your experience
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRevRating(star)}
                      className="text-gold-400"
                    >
                      <Star className={cn('h-5 w-5', star <= revRating && 'fill-current')} />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Headline (optional)"
                className="hive-input py-2"
              />
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Write your thoughts on the neighborhood, architecture, or tour..."
                className="hive-input"
              />
              <button type="submit" disabled={revBusy} className="hive-btn-primary text-xs">
                {revBusy ? 'Publishing...' : 'Post Review'}
              </button>
            </form>

            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-navy-500 dark:text-beige-200/70">
                  Be the first to review this property.
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-beige-200 p-4 dark:border-white/10"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-navy-900 dark:text-white">
                          {rev.user_name}
                        </p>
                        <p className="text-[11px] text-navy-500 dark:text-beige-200/60">
                          {timeAgo(rev.created_at)}
                        </p>
                      </div>
                      <div className="flex gap-0.5 text-gold-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    {rev.title && (
                      <p className="mt-2 text-sm font-semibold text-navy-900 dark:text-white">
                        {rev.title}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-navy-600 dark:text-beige-200/80">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Sticky Contact & Tour Card */}
        <aside className="lg:col-span-4">
          <div className="hive-card sticky top-24 overflow-hidden">
            {/* Agent Info */}
            {property.agent && (
              <div className="bg-navy-950 p-6 text-white">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400 font-serif text-lg font-bold text-navy-950">
                    {property.agent.full_name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 font-serif text-lg font-semibold">
                      {property.agent.full_name}
                      {property.agent.verified === 1 && (
                        <BadgeCheck className="h-4 w-4 text-emerald-400" />
                      )}
                    </p>
                    <p className="text-xs text-gold-300">{property.agent.agency_name}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-beige-200/75">
                  <span>{property.agent.license_number}</span>
                  <span>{property.agent.rating} ★ ({property.agent.reviews_count})</span>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-beige-100 p-1 dark:bg-navy-900">
                <button
                  type="button"
                  onClick={() => setActionTab('inquiry')}
                  className={cn(
                    'rounded-lg py-2 text-xs font-bold transition',
                    actionTab === 'inquiry'
                      ? 'bg-white text-navy-900 shadow dark:bg-gold-400 dark:text-navy-950'
                      : 'text-navy-600 dark:text-beige-200/70'
                  )}
                >
                  Contact Advisor
                </button>
                <button
                  type="button"
                  onClick={() => setActionTab('visit')}
                  className={cn(
                    'rounded-lg py-2 text-xs font-bold transition',
                    actionTab === 'visit'
                      ? 'bg-white text-navy-900 shadow dark:bg-gold-400 dark:text-navy-950'
                      : 'text-navy-600 dark:text-beige-200/70'
                  )}
                >
                  Schedule Visit
                </button>
              </div>

              {actionTab === 'inquiry' ? (
                <form onSubmit={handleInquiry} className="mt-5 space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    className="hive-input py-2.5"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    className="hive-input py-2.5"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={inqPhone}
                    onChange={(e) => setInqPhone(e.target.value)}
                    className="hive-input py-2.5"
                  />
                  <textarea
                    required
                    rows={3}
                    value={inqMsg}
                    onChange={(e) => setInqMsg(e.target.value)}
                    className="hive-input"
                  />
                  <button type="submit" disabled={inqBusy} className="hive-btn-primary w-full py-3">
                    <Send className="h-4 w-4" />
                    {inqBusy ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleScheduleVisit} className="mt-5 space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    className="hive-input py-2.5"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    className="hive-input py-2.5"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      required
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="hive-input py-2 text-xs"
                    />
                    <select
                      value={visitTime}
                      onChange={(e) => setVisitTime(e.target.value)}
                      className="hive-input py-2 text-xs"
                    >
                      <option value="09:30">9:30 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="14:00">2:00 PM</option>
                      <option value="16:30">4:30 PM</option>
                      <option value="18:00">6:00 PM</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVisitMode('in_person')}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-semibold',
                        visitMode === 'in_person'
                          ? 'border-gold-400 bg-gold-400/15 text-navy-900 dark:text-gold-300'
                          : 'border-beige-200 text-navy-600 dark:border-white/15 dark:text-beige-200'
                      )}
                    >
                      In-Person Tour
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitMode('video')}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-semibold',
                        visitMode === 'video'
                          ? 'border-gold-400 bg-gold-400/15 text-navy-900 dark:text-gold-300'
                          : 'border-beige-200 text-navy-600 dark:border-white/15 dark:text-beige-200'
                      )}
                    >
                      Live Video Tour
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Notes or special requests..."
                    value={visitNotes}
                    onChange={(e) => setVisitNotes(e.target.value)}
                    className="hive-input text-xs"
                  />
                  <button type="submit" disabled={visitBusy} className="hive-btn-gold w-full py-3">
                    <Calendar className="h-4 w-4" />
                    {visitBusy ? 'Scheduling...' : 'Confirm Tour Request'}
                  </button>
                </form>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-beige-200 pt-4 dark:border-white/10">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${property.agent?.phone || '+13105550199'}`}
                  className="hive-btn-outline px-3 py-2.5 text-xs"
                >
                  <Phone className="h-4 w-4" />
                  Call Advisor
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <section className="mt-16 border-t border-beige-200 pt-14 dark:border-white/10">
          <h2 className="font-serif text-3xl font-bold text-navy-900 dark:text-white">
            Similar Properties You May Love
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {similar.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-xl bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="max-w-5xl text-center">
            <img
              src={images[activeIdx]?.url}
              alt={images[activeIdx]?.caption || property.title}
              className="max-h-[75vh] w-auto rounded-2xl object-contain"
            />
            <p className="mt-3 text-sm text-beige-200">{images[activeIdx]?.caption}</p>
            <div className="mt-4 flex justify-center gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveIdx(i)}
                  className={cn(
                    'h-12 w-16 overflow-hidden rounded-lg border-2',
                    activeIdx === i ? 'border-gold-400' : 'border-transparent opacity-60'
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm">
          <div className="hive-card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
                Report This Listing
              </h3>
              <button onClick={() => setReportOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleReport} className="mt-4 space-y-3">
              <select
                value={repReason}
                onChange={(e) => setRepReason(e.target.value)}
                className="hive-input"
              >
                <option>Inaccurate pricing or details</option>
                <option>Duplicate or expired listing</option>
                <option>Suspicious or fraudulent content</option>
                <option>Request boundary/verification check</option>
              </select>
              <textarea
                rows={3}
                placeholder="Additional details for our moderation team..."
                value={repDetails}
                onChange={(e) => setRepDetails(e.target.value)}
                className="hive-input"
              />
              <button type="submit" className="hive-btn-primary w-full">
                Submit Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
