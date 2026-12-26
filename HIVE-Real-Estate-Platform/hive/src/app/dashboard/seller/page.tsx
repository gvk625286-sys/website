'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  Calendar,
  Eye,
  MessageSquare,
  PlusCircle,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import type { PropertyItem } from '@/lib/types';
import { cn, formatPrice, STATUS_COLORS } from '@/lib/utils';
import { toast } from 'sonner';

interface SellerStats {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  totalViews: number;
  totalInquiries: number;
  totalAppointments: number;
}

interface InquiryItem {
  id: string;
  property_title: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: string;
}

interface AppointmentItem {
  id: string;
  property_title: string;
  visitor_name: string;
  visitor_email: string;
  visit_date: string;
  visit_time: string;
  visit_mode: string;
  status: string;
}

function SellerContent() {
  const { user, loading: authLoading } = useAuth();
  const initialTab = useSearchParams().get('tab') || 'listings';
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<SellerStats>({
    totalListings: 0,
    activeListings: 0,
    pendingListings: 0,
    totalViews: 0,
    totalInquiries: 0,
    totalAppointments: 0,
  });
  const [listings, setListings] = useState<PropertyItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);

  // New Listing Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [listingType, setListingType] = useState<'buy' | 'rent'>('buy');
  const [propertyType, setPropertyType] = useState('villa');
  const [price, setPrice] = useState('1850000');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Beverly Hills');
  const [stateCode, setStateCode] = useState('CA');
  const [bedrooms, setBedrooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('3');
  const [areaSqft, setAreaSqft] = useState('2800');
  const [furnishing, setFurnishing] = useState('furnished');
  const [amenitiesText, setAmenitiesText] = useState('Swimming Pool, Smart Home, 2-Car Garage, Security');
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard?mode=seller', { cache: 'no-store' });
      if (res.ok) {
        const d = (await res.json()) as {
          stats: SellerStats;
          listings: PropertyItem[];
          inquiries: InquiryItem[];
          appointments: AppointmentItem[];
        };
        setStats(d.stats);
        setListings(d.listings || []);
        setInquiries(d.inquiries || []);
        setAppointments(d.appointments || []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadData();
  }, [user, loadData]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok) throw new Error(data.error || 'Upload failed');
        if (data.url) urls.push(data.url);
      }
      setUploadedUrls((prev) => [...prev, ...urls]);
      toast.success(`${urls.length} image(s) uploaded!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          listing_type: listingType,
          property_type: propertyType,
          price: Number(price),
          address,
          city,
          state: stateCode,
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          area_sqft: Number(areaSqft),
          furnishing,
          amenities: amenitiesText
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
          images: uploadedUrls.length > 0 ? uploadedUrls : ['/images/villa-emerald.jpg'],
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not publish listing');
      toast.success(data.message || 'Listing submitted!');
      setTitle('');
      setDescription('');
      setAddress('');
      setUploadedUrls([]);
      setTab('listings');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create listing');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setListings((prev) => prev.filter((l) => l.id !== id));
      toast.success('Listing deleted');
    }
  };

  const updateInquiryStatus = async (id: string, status: string) => {
    const res = await fetch('/api/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      toast.success('Inquiry updated');
    }
  };

  const updateAppointmentStatus = async (id: string, status: string) => {
    const res = await fetch('/api/appointments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      toast.success('Appointment updated');
    }
  };

  if (authLoading) return <div className="py-20 text-center text-sm">Loading studio...</div>;

  if (!user || !['seller', 'landlord', 'agent', 'admin'].includes(user.role)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="hive-card p-10">
          <Building2 className="mx-auto h-10 w-10 text-gold-400" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900 dark:text-white">
            Seller &amp; Agent Access Required
          </h1>
          <p className="mt-2 text-sm text-navy-500 dark:text-beige-200/70">
            Sign in with a Seller, Landlord, Agent, or Admin account (try the demo accounts on the Sign In page).
          </p>
          <Link href="/auth/login" className="hive-btn-primary mt-6">Sign In</Link>
        </div>
      </div>
    );
  }

  const chartData = listings.slice(0, 6).map((l) => ({
    name: l.title.split(' ').slice(0, 2).join(' '),
    views: l.views_count,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600 dark:text-gold-300">
            Seller &amp; Agent Studio
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-white">
            Portfolio &amp; Lead Command
          </h1>
        </div>
        <button onClick={() => setTab('add')} className="hive-btn-gold">
          <PlusCircle className="h-4 w-4" />
          Add New Property
        </button>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Listings', val: stats.totalListings, sub: `${stats.activeListings} live · ${stats.pendingListings} pending`, icon: Building2 },
          { label: 'Total Views', val: stats.totalViews.toLocaleString(), sub: 'Across portfolio', icon: Eye },
          { label: 'Buyer Inquiries', val: stats.totalInquiries, sub: 'Tracked leads', icon: MessageSquare },
          { label: 'Scheduled Tours', val: stats.totalAppointments, sub: 'In-person & video', icon: Calendar },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="hive-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-navy-500 dark:text-beige-200/70">{k.label}</p>
                <Icon className="h-4 w-4 text-gold-500" />
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-gold-300">{k.val}</p>
              <p className="mt-1 text-[11px] text-navy-400">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { id: 'listings', label: `Listings (${listings.length})` },
          { id: 'add', label: '+ Add Listing' },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
          { id: 'appointments', label: `Appointments (${appointments.length})` },
          { id: 'analytics', label: 'Analytics' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-xl border px-4 py-2 text-xs font-semibold transition',
              tab === t.id
                ? 'border-navy-900 bg-navy-900 text-gold-300 dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950'
                : 'border-beige-200 bg-white text-navy-700 dark:border-white/10 dark:bg-surface-darkCard dark:text-beige-200'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="hive-card p-12 text-center text-sm text-navy-500">Loading portfolio...</div>
        ) : tab === 'add' ? (
          <form onSubmit={handleCreateListing} className="hive-card space-y-5 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
              Publish a New Property Listing
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Property Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sunlit Limestone Villa with Infinity Pool" className="hive-input mt-1" />
              </div>

              <select value={listingType} onChange={(e) => setListingType(e.target.value as 'buy' | 'rent')} className="hive-input">
                <option value="buy">For Sale</option>
                <option value="rent">For Rent</option>
              </select>

              <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="hive-input">
                <option value="villa">Luxury Villa</option>
                <option value="apartment">Apartment</option>
                <option value="house">Independent House</option>
                <option value="plot">Residential Plot</option>
                <option value="commercial">Commercial Building</option>
                <option value="office">Office Space</option>
                <option value="shop">Retail Shop</option>
              </select>

              <input required type="number" placeholder="Price ($)" value={price} onChange={(e) => setPrice(e.target.value)} className="hive-input" />
              <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)} className="hive-input">
                <option value="furnished">Furnished</option>
                <option value="semi-furnished">Semi-Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>

              <input required placeholder="Street Address" value={address} onChange={(e) => setAddress(e.target.value)} className="hive-input md:col-span-2" />
              <input required placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="hive-input" />
              <input placeholder="State / Region" value={stateCode} onChange={(e) => setStateCode(e.target.value)} className="hive-input" />

              <div className="grid grid-cols-3 gap-2 md:col-span-2">
                <input type="number" placeholder="Beds" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="hive-input" />
                <input type="number" step="0.5" placeholder="Baths" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} className="hive-input" />
                <input required type="number" placeholder="Area sq ft" value={areaSqft} onChange={(e) => setAreaSqft(e.target.value)} className="hive-input" />
              </div>

              <textarea
                required
                rows={4}
                placeholder="Describe architectural details, natural light, neighborhood appeal..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="hive-input md:col-span-2"
              />

              <input
                placeholder="Amenities (comma-separated)"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                className="hive-input md:col-span-2"
              />
            </div>

            {/* Real File Upload */}
            <div className="rounded-2xl border-2 border-dashed border-gold-400/50 bg-beige-50/70 p-6 text-center dark:bg-navy-900/40">
              <Upload className="mx-auto h-7 w-7 text-gold-500" />
              <p className="mt-2 text-sm font-semibold text-navy-900 dark:text-white">
                Upload Property Photography (JPEG, PNG, WebP — max 8MB each)
              </p>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="mt-3 text-xs"
              />
              {uploading && <p className="mt-2 text-xs text-gold-600">Uploading images...</p>}
              {uploadedUrls.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  {uploadedUrls.map((url) => (
                    <img key={url} src={url} alt="Uploaded preview" className="h-20 w-28 rounded-xl object-cover shadow" />
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={submitting} className="hive-btn-gold px-8 py-3">
              {submitting ? 'Submitting...' : user.role === 'admin' ? 'Publish Live' : 'Submit for Approval'}
            </button>
          </form>
        ) : tab === 'inquiries' ? (
          <div className="hive-card divide-y divide-beige-200 dark:divide-white/10">
            {inquiries.length === 0 ? (
              <p className="p-10 text-center text-sm text-navy-500">No inquiries yet.</p>
            ) : (
              inquiries.map((i) => (
                <div key={i.id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-serif text-lg font-semibold text-navy-900 dark:text-white">{i.property_title}</p>
                    <p className="text-xs font-medium text-gold-600 dark:text-gold-300">
                      {i.name} · {i.email} {i.phone && `· ${i.phone}`}
                    </p>
                    <p className="mt-1 text-sm text-navy-600 dark:text-beige-200/80">{i.message}</p>
                  </div>
                  <select
                    value={i.status}
                    onChange={(e) => updateInquiryStatus(i.id, e.target.value)}
                    className="hive-input w-auto py-1.5 text-xs font-semibold"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        ) : tab === 'appointments' ? (
          <div className="hive-card divide-y divide-beige-200 dark:divide-white/10">
            {appointments.length === 0 ? (
              <p className="p-10 text-center text-sm text-navy-500">No appointments yet.</p>
            ) : (
              appointments.map((a) => (
                <div key={a.id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-serif text-lg font-semibold text-navy-900 dark:text-white">{a.property_title}</p>
                    <p className="text-xs text-navy-500 dark:text-beige-200/70">
                      {a.visitor_name} ({a.visitor_email}) · {a.visit_date} at {a.visit_time} ({a.visit_mode})
                    </p>
                  </div>
                  <select
                    value={a.status}
                    onChange={(e) => updateAppointmentStatus(a.id, e.target.value)}
                    className="hive-input w-auto py-1.5 text-xs font-semibold"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              ))
            )}
          </div>
        ) : tab === 'analytics' ? (
          <div className="hive-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
              Listing Engagement (Views)
            </h2>
            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="views" fill="#CFA140" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="hive-card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-beige-200 bg-beige-50 text-xs uppercase text-navy-500 dark:border-white/10 dark:bg-navy-900/50">
                <tr>
                  <th className="p-4">Property</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Views</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-200 dark:divide-white/10">
                {listings.map((item) => (
                  <tr key={item.id}>
                    <td className="p-4">
                      <Link href={`/properties/${item.slug}`} className="flex items-center gap-3 hover:text-gold-600">
                        <img
                          src={item.images?.[0]?.url || '/images/villa-emerald.jpg'}
                          alt=""
                          className="h-12 w-16 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-navy-900 dark:text-white">{item.title}</p>
                          <p className="text-xs text-navy-500">{item.city} · {item.property_type}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="p-4 font-semibold">{formatPrice(item.price, item.currency, item.price_unit)}</td>
                    <td className="p-4">
                      <span className={cn('rounded-lg border px-2.5 py-0.5 text-xs font-bold capitalize', STATUS_COLORS[item.status])}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4">{item.views_count}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading seller studio...</div>}>
      <SellerContent />
    </Suspense>
  );
}
