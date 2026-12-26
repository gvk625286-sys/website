'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bell,
  Calendar,
  Clock,
  Heart,
  History,
  MessageSquare,
  Save,
  Settings,
  User,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { PropertyCard } from '@/components/PropertyCard';
import type { NotificationItem, PropertyItem } from '@/lib/types';
import { cn, STATUS_COLORS, timeAgo } from '@/lib/utils';
import { toast } from 'sonner';

interface InquiryRow {
  id: string;
  property_title: string;
  property_slug: string;
  message: string;
  status: string;
  created_at: string;
}

interface AppointmentRow {
  id: string;
  property_title: string;
  property_slug: string;
  visit_date: string;
  visit_time: string;
  visit_mode: string;
  status: string;
}

interface SearchRow {
  id: string;
  query: string;
  result_count: number;
  created_at: string;
}

function DashboardContent() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const initialTab = useSearchParams().get('tab') || 'favorites';
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);

  const [favorites, setFavorites] = useState<PropertyItem[]>([]);
  const [recent, setRecent] = useState<PropertyItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [history, setHistory] = useState<SearchRow[]>([]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [notifEmail, setNotifEmail] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard?mode=user', { cache: 'no-store' });
      if (res.ok) {
        const d = (await res.json()) as {
          favorites: PropertyItem[];
          recentlyViewed: PropertyItem[];
          inquiries: InquiryRow[];
          appointments: AppointmentRow[];
          notifications: NotificationItem[];
          searchHistory: SearchRow[];
        };
        setFavorites(d.favorites || []);
        setRecent(d.recentlyViewed || []);
        setInquiries(d.inquiries || []);
        setAppointments(d.appointments || []);
        setNotifications(d.notifications || []);
        setHistory(d.searchHistory || []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
      setCity(user.city || '');
      setBio(user.bio || '');
      setNotifEmail(Boolean(user.notification_email));
      void loadData();
    }
  }, [user, loadData]);

  const markAllRead = async () => {
    const res = await fetch('/api/dashboard', { method: 'PATCH' });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      toast.success('All notifications marked as read');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          city,
          bio,
          notification_email: notifEmail,
        }),
      });
      if (!res.ok) throw new Error('Failed to save profile');
      await refreshUser();
      toast.success('Profile updated!');
    } catch {
      toast.error('Could not save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading) return <div className="py-24 text-center text-sm">Loading account...</div>;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="hive-card p-10">
          <User className="mx-auto h-10 w-10 text-gold-400" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900 dark:text-white">
            Sign in to access your Dashboard
          </h1>
          <p className="mt-2 text-sm text-navy-500 dark:text-beige-200/70">
            Track saved properties, private tour requests, inquiries, and notifications.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/auth/login" className="hive-btn-primary">Sign In</Link>
            <Link href="/auth/register" className="hive-btn-outline">Register</Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const TABS = [
    { id: 'favorites', label: 'Saved Homes', icon: Heart, count: favorites.length },
    { id: 'recent', label: 'Recently Viewed', icon: Clock, count: recent.length },
    { id: 'appointments', label: 'Appointments', icon: Calendar, count: appointments.length },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, count: inquiries.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadCount },
    { id: 'history', label: 'Search History', icon: History, count: history.length },
    { id: 'profile', label: 'Profile & Settings', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600 dark:text-gold-300">
            Personal Hub · {user.role}
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-white">
            Welcome, {user.full_name}
          </h1>
        </div>
        <div className="flex gap-2.5">
          {['seller', 'landlord', 'agent', 'admin'].includes(user.role) && (
            <Link href="/dashboard/seller" className="hive-btn-gold text-xs">
              Seller & Agent Studio
            </Link>
          )}
          {user.role === 'admin' && (
            <Link href="/dashboard/admin" className="hive-btn-primary text-xs">
              Admin Console
            </Link>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Saved Properties', value: favorites.length },
          { label: 'Scheduled Tours', value: appointments.length },
          { label: 'Active Inquiries', value: inquiries.length },
          { label: 'Unread Alerts', value: unreadCount },
        ].map((kpi) => (
          <div key={kpi.label} className="hive-card p-5">
            <p className="text-xs font-medium text-navy-500 dark:text-beige-200/70">{kpi.label}</p>
            <p className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-gold-300">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition',
                tab === t.id
                  ? 'border-navy-900 bg-navy-900 text-gold-300 dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950'
                  : 'border-beige-200 bg-white text-navy-700 hover:border-gold-400 dark:border-white/10 dark:bg-surface-darkCard dark:text-beige-200'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
              {typeof t.count === 'number' && t.count > 0 && (
                <span className="rounded-md bg-gold-400/25 px-1.5 py-0.5 text-[10px] font-bold">
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="hive-card p-12 text-center text-sm text-navy-500">Loading data...</div>
        ) : tab === 'favorites' ? (
          favorites.length === 0 ? (
            <div className="hive-card p-12 text-center">
              <p className="text-sm text-navy-500 dark:text-beige-200/70">No saved properties yet.</p>
              <Link href="/properties" className="hive-btn-primary mt-4">Explore Properties</Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {favorites.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  onFavoriteChange={(id, fav) => {
                    if (!fav) setFavorites((prev) => prev.filter((item) => item.id !== id));
                  }}
                />
              ))}
            </div>
          )
        ) : tab === 'recent' ? (
          recent.length === 0 ? (
            <div className="hive-card p-12 text-center text-sm text-navy-500">No recently viewed homes yet.</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recent.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          )
        ) : tab === 'appointments' ? (
          <div className="hive-card divide-y divide-beige-200 dark:divide-white/10">
            {appointments.length === 0 ? (
              <p className="p-10 text-center text-sm text-navy-500">No tour appointments scheduled yet.</p>
            ) : (
              appointments.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <Link href={`/properties/${a.property_slug}`} className="font-serif text-lg font-semibold text-navy-900 hover:text-gold-600 dark:text-white">
                      {a.property_title}
                    </Link>
                    <p className="text-xs text-navy-500 dark:text-beige-200/70">
                      {a.visit_date} at {a.visit_time} · {a.visit_mode === 'video' ? 'Live Video Tour' : 'In-Person Viewing'}
                    </p>
                  </div>
                  <span className={cn('rounded-lg border px-3 py-1 text-xs font-bold capitalize', STATUS_COLORS[a.status])}>
                    {a.status}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : tab === 'inquiries' ? (
          <div className="hive-card divide-y divide-beige-200 dark:divide-white/10">
            {inquiries.length === 0 ? (
              <p className="p-10 text-center text-sm text-navy-500">No inquiries submitted yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/properties/${inq.property_slug}`} className="font-serif text-lg font-semibold text-navy-900 hover:text-gold-600 dark:text-white">
                      {inq.property_title}
                    </Link>
                    <span className={cn('rounded-lg border px-2.5 py-0.5 text-xs font-bold capitalize', STATUS_COLORS[inq.status])}>
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-navy-600 dark:text-beige-200/80">{inq.message}</p>
                  <p className="mt-1 text-[11px] text-navy-400">{timeAgo(inq.created_at)}</p>
                </div>
              ))
            )}
          </div>
        ) : tab === 'notifications' ? (
          <div className="hive-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">Notifications</h2>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs font-semibold text-gold-600 hover:underline">
                  Mark all as read
                </button>
              )}
            </div>
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-sm text-navy-500">All caught up!</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      'rounded-xl border p-4',
                      n.is_read
                        ? 'border-beige-200 dark:border-white/10'
                        : 'border-gold-400/50 bg-gold-50/60 dark:bg-gold-400/10'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-navy-900 dark:text-white">{n.title}</p>
                      <span className="text-[11px] text-navy-400">{timeAgo(n.created_at)}</span>
                    </div>
                    <p className="mt-1 text-xs text-navy-600 dark:text-beige-200/75">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : tab === 'history' ? (
          <div className="hive-card divide-y divide-beige-200 dark:divide-white/10">
            {history.length === 0 ? (
              <p className="p-10 text-center text-sm text-navy-500">No saved searches yet.</p>
            ) : (
              history.map((h) => (
                <div key={h.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold text-navy-900 dark:text-white">&ldquo;{h.query}&rdquo;</p>
                    <p className="text-[11px] text-navy-500">{h.result_count} results · {timeAgo(h.created_at)}</p>
                  </div>
                  <Link href={`/properties?q=${encodeURIComponent(h.query)}`} className="hive-btn-outline px-3 py-1.5 text-xs">
                    Re-run
                  </Link>
                </div>
              ))
            )}
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="hive-card max-w-2xl space-y-4 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
              Profile & Account Settings
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Full Name</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="hive-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="hive-input mt-1" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Preferred City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="hive-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Bio</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="hive-input mt-1" />
            </div>
            <label className="flex items-center gap-2.5 text-sm text-navy-700 dark:text-beige-100">
              <input
                type="checkbox"
                checked={notifEmail}
                onChange={(e) => setNotifEmail(e.target.checked)}
                className="h-4 w-4 accent-gold-500"
              />
              Receive email notifications for tour updates & new matches
            </label>
            <button type="submit" disabled={savingProfile} className="hive-btn-primary">
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
