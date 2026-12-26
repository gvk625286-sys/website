'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Flag, ShieldCheck, Star, Users, X } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { cn, formatPrice, STATUS_COLORS } from '@/lib/utils';
import { toast } from 'sonner';

interface AdminStats {
  totalUsers: number;
  totalProperties: number;
  activeListings: number;
  pendingApprovals: number;
  totalInquiries: number;
  totalAgents: number;
  openReports: number;
  newsletterCount: number;
}

interface AdminProp {
  id: string;
  slug: string;
  title: string;
  city: string;
  property_type: string;
  price: number;
  currency: string;
  status: string;
  verified: number;
  featured: number;
  owner_name: string;
}

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  city: string;
  is_active: number;
}

interface AdminReport {
  id: string;
  property_title: string;
  property_slug: string;
  reporter_name: string;
  reason: string;
  details: string;
  status: string;
}

const COLORS = ['#091224', '#CFA140', '#355482', '#DDB968', '#162947', '#976B1E', '#5A78A4'];

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<'properties' | 'users' | 'reports' | 'analytics' | 'settings'>('properties');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [properties, setProperties] = useState<AdminProp[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [byType, setByType] = useState<Array<{ name: string; count: number }>>([]);
  const [byCity, setByCity] = useState<Array<{ name: string; count: number; avgPrice: number }>>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      if (res.ok) {
        const d = (await res.json()) as {
          stats: AdminStats;
          properties: AdminProp[];
          users: AdminUser[];
          reports: AdminReport[];
          byType: Array<{ name: string; count: number }>;
          byCity: Array<{ name: string; count: number; avgPrice: number }>;
          settings: Record<string, string>;
        };
        setStats(d.stats);
        setProperties(d.properties);
        setUsers(d.users);
        setReports(d.reports);
        setByType(d.byType);
        setByCity(d.byCity);
        setSettings(d.settings || {});
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') void loadAdmin();
  }, [user, loadAdmin]);

  const mutate = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    if (!res.ok) {
      toast.error(data.error || 'Action failed');
      return;
    }
    toast.success(data.message || 'Updated');
    await loadAdmin();
  };

  if (authLoading) return <div className="py-20 text-center text-sm">Checking permissions...</div>;

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="hive-card p-10">
          <ShieldCheck className="mx-auto h-10 w-10 text-gold-400" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-navy-900 dark:text-white">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-navy-500 dark:text-beige-200/70">
            Sign in using the Admin demo account on the login page to review approvals, users, and analytics.
          </p>
          <Link href="/auth/login" className="hive-btn-primary mt-6">Sign In as Admin</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
          HIVE Governance
        </span>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 dark:text-white">
          Platform Administration Console
        </h1>
      </div>

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Total Properties', value: stats.totalProperties },
            { label: 'Active Listings', value: stats.activeListings },
            { label: 'Pending Approvals', value: stats.pendingApprovals },
            { label: 'Total Inquiries', value: stats.totalInquiries },
            { label: 'Verified Agents', value: stats.totalAgents },
            { label: 'Open Reports', value: stats.openReports },
            { label: 'Newsletter Subs', value: stats.newsletterCount },
          ].map((k) => (
            <div key={k.label} className="hive-card p-4">
              <p className="text-xs text-navy-500 dark:text-beige-200/65">{k.label}</p>
              <p className="mt-1 font-serif text-2xl font-bold text-navy-900 dark:text-gold-300">{k.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { id: 'properties', label: `Listings (${properties.length})`, icon: ShieldCheck },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'reports', label: `Reports (${reports.length})`, icon: Flag },
          { id: 'analytics', label: 'Analytics', icon: Star },
          { id: 'settings', label: 'Settings', icon: Check },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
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
          <div className="hive-card p-12 text-center text-sm text-navy-500">Loading admin console...</div>
        ) : tab === 'properties' ? (
          <div className="hive-card overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-beige-200 bg-beige-50 text-xs uppercase text-navy-500 dark:border-white/10 dark:bg-navy-900/50">
                <tr>
                  <th className="p-4">Listing</th>
                  <th className="p-4">Owner</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-200 dark:divide-white/10">
                {properties.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4">
                      <Link href={`/properties/${p.slug}`} className="font-semibold text-navy-900 hover:text-gold-600 dark:text-white">
                        {p.title}
                      </Link>
                      <p className="text-xs text-navy-500">{p.city} · {p.property_type}</p>
                    </td>
                    <td className="p-4 text-xs">{p.owner_name}</td>
                    <td className="p-4 font-semibold">{formatPrice(p.price, p.currency)}</td>
                    <td className="p-4">
                      <span className={cn('rounded-lg border px-2 py-0.5 text-xs font-bold capitalize', STATUS_COLORS[p.status])}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {p.status !== 'active' && (
                          <button
                            onClick={() => mutate({ action: 'property_status', id: p.id, value: 'active' })}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                          >
                            <Check className="h-3 w-3" /> Approve
                          </button>
                        )}
                        {p.status === 'pending' && (
                          <button
                            onClick={() => mutate({ action: 'property_status', id: p.id, value: 'rejected' })}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            <X className="h-3 w-3" /> Reject
                          </button>
                        )}
                        <button
                          onClick={() => mutate({ action: 'property_verify', id: p.id, value: !p.verified })}
                          className={cn(
                            'rounded-lg border px-2.5 py-1 text-xs font-semibold',
                            p.verified
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'border-beige-300 text-navy-600 dark:border-white/15 dark:text-beige-200'
                          )}
                        >
                          {p.verified ? 'Verified ✓' : 'Verify'}
                        </button>
                        <button
                          onClick={() => mutate({ action: 'property_feature', id: p.id, value: !p.featured })}
                          className={cn(
                            'rounded-lg border px-2.5 py-1 text-xs font-semibold',
                            p.featured
                              ? 'border-gold-400 bg-gold-400/20 text-gold-700 dark:text-gold-300'
                              : 'border-beige-300 text-navy-600 dark:border-white/15 dark:text-beige-200'
                          )}
                        >
                          {p.featured ? 'Featured ★' : 'Feature'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'users' ? (
          <div className="hive-card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-beige-200 bg-beige-50 text-xs uppercase text-navy-500 dark:border-white/10 dark:bg-navy-900/50">
                <tr>
                  <th className="p-4">Member</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Role</th>
                  <th className="p-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-200 dark:divide-white/10">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-4">
                      <p className="font-semibold text-navy-900 dark:text-white">{u.full_name}</p>
                      <p className="text-xs text-navy-500">{u.email}</p>
                    </td>
                    <td className="p-4 text-xs">{u.city || '—'}</td>
                    <td className="p-4">
                      <select
                        value={u.role}
                        onChange={(e) => mutate({ action: 'user_role', id: u.id, value: e.target.value })}
                        className="hive-input w-auto py-1 text-xs"
                      >
                        <option value="buyer">buyer</option>
                        <option value="tenant">tenant</option>
                        <option value="seller">seller</option>
                        <option value="landlord">landlord</option>
                        <option value="agent">agent</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => mutate({ action: 'user_active', id: u.id, value: !u.is_active })}
                        className={cn(
                          'rounded-lg px-3 py-1 text-xs font-semibold',
                          u.is_active
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        )}
                      >
                        {u.is_active ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'reports' ? (
          <div className="hive-card divide-y divide-beige-200 dark:divide-white/10">
            {reports.length === 0 ? (
              <p className="p-10 text-center text-sm text-navy-500">No reported listings.</p>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <div>
                    <Link href={`/properties/${r.property_slug}`} className="font-serif text-lg font-semibold text-navy-900 hover:text-gold-600 dark:text-white">
                      {r.property_title}
                    </Link>
                    <p className="text-xs font-semibold text-rose-600">{r.reason}</p>
                    <p className="mt-1 text-xs text-navy-500 dark:text-beige-200/70">
                      Reported by {r.reporter_name} — {r.details}
                    </p>
                  </div>
                  <select
                    value={r.status}
                    onChange={(e) => mutate({ action: 'report_status', id: r.id, value: e.target.value })}
                    className="hive-input w-auto py-1.5 text-xs font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        ) : tab === 'analytics' ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="hive-card p-6">
              <h3 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
                Listings by City
              </h3>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byCity}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#CFA140" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="hive-card p-6">
              <h3 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
                Portfolio Mix by Category
              </h3>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byType} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {byType.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="hive-card max-w-xl space-y-4 p-6">
            <h2 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
              Platform Settings
            </h2>
            {Object.entries(settings).map(([k, v]) => (
              <div key={k}>
                <label className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                  {k.replace(/_/g, ' ')}
                </label>
                <input
                  value={v}
                  onChange={(e) => setSettings((prev) => ({ ...prev, [k]: e.target.value }))}
                  className="hive-input mt-1"
                />
              </div>
            ))}
            <button onClick={() => mutate({ action: 'settings', settings })} className="hive-btn-gold">
              Save Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
