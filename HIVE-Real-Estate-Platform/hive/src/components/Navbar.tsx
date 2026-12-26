'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  Compass,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { useTheme } from './ThemeProvider';
import { useAuth } from './AuthContext';
import { useCompare } from './CompareContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const NAV_LINKS = [
  { href: '/properties?listing_type=buy', label: 'Buy', match: 'buy' },
  { href: '/properties?listing_type=rent', label: 'Rent', match: 'rent' },
  { href: '/sell', label: 'Sell', match: '/sell' },
  { href: '/ai-match', label: 'AI Match', match: '/ai-match', icon: Sparkles },
  { href: '/calculator', label: 'EMI Calc', match: '/calculator' },
  { href: '/about', label: 'About', match: '/about' },
  { href: '/contact', label: 'Contact', match: '/contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { items: compareItems } = useCompare();

  const isHome = pathname === '/';

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    setOpen(false);
    toast.success('Signed out successfully');
    router.push('/');
    router.refresh();
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b transition-colors duration-200 backdrop-blur-xl',
        isHome
          ? 'border-beige-200/70 bg-white/85 dark:border-white/10 dark:bg-navy-950/85'
          : 'border-beige-200 bg-white/95 dark:border-white/10 dark:bg-navy-950/95'
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.match === pathname ||
              (link.href === '/properties' && pathname === '/properties');
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors xl:px-3 xl:text-sm',
                  active
                    ? 'bg-navy-900/5 text-navy-900 dark:bg-white/10 dark:text-gold-300'
                    : 'text-navy-700 hover:bg-beige-100 hover:text-navy-900 dark:text-beige-200/80 dark:hover:bg-white/5 dark:hover:text-white'
                )}
              >
                {Icon && <Icon className="h-3.5 w-3.5 text-gold-500 dark:text-gold-300" />}
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/compare"
            className="relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-navy-700 transition-colors hover:bg-beige-100 hover:text-navy-900 dark:text-beige-200/80 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <GitCompareArrows className="h-3.5 w-3.5" />
            Compare
            {compareItems.length > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-navy-950">
                {compareItems.length}
              </span>
            )}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-beige-200 text-navy-700 transition hover:border-gold-400 hover:text-gold-600 dark:border-white/15 dark:text-beige-100 dark:hover:border-gold-400 dark:hover:text-gold-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/dashboard/seller?tab=add"
            className="hive-btn-outline px-3.5 py-2 text-xs font-semibold"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            List Property
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-beige-200 bg-beige-50 px-3 py-1.5 text-sm font-medium text-navy-900 transition hover:border-gold-400 dark:border-white/15 dark:bg-navy-900 dark:text-white"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                  {user.full_name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.full_name.split(' ')[0]}</span>
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-beige-200 bg-white shadow-luxury dark:border-white/10 dark:bg-surface-darkCard">
                    <div className="border-b border-beige-200/80 px-4 py-3 dark:border-white/10">
                      <p className="truncate text-sm font-semibold text-navy-900 dark:text-white">
                        {user.full_name}
                      </p>
                      <p className="truncate text-xs text-navy-500 dark:text-beige-300/70">
                        {user.email}
                      </p>
                      <span className="mt-1.5 inline-block rounded-md bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                        {user.role}
                      </span>
                    </div>
                    <div className="p-1.5">
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-navy-800 hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
                      >
                        <LayoutDashboard className="h-4 w-4 text-gold-500" />
                        User Dashboard
                      </Link>
                      <Link
                        href="/dashboard?tab=favorites"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-navy-800 hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
                      >
                        <Heart className="h-4 w-4 text-gold-500" />
                        Saved Properties
                      </Link>
                      {['seller', 'landlord', 'agent', 'admin'].includes(user.role) && (
                        <Link
                          href="/dashboard/seller"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-navy-800 hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
                        >
                          <Building2 className="h-4 w-4 text-gold-500" />
                          Seller & Agent Studio
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link
                          href="/dashboard/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-navy-800 hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
                        >
                          <ShieldCheck className="h-4 w-4 text-gold-500" />
                          Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-navy-800 transition hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
              >
                Sign In
              </Link>
              <Link href="/auth/register" className="hive-btn-primary px-4 py-2 text-xs">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Buttons */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-beige-200 text-navy-800 dark:border-white/15 dark:text-beige-100"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-beige-200 text-navy-800 dark:border-white/15 dark:text-beige-100"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-beige-200 bg-white px-4 pb-5 pt-3 dark:border-white/10 dark:bg-navy-950 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-800 hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
              >
                <Compass className="h-4 w-4 text-gold-500" />
                {link.label}
              </Link>
            ))}
            <Link
              href="/compare"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-navy-800 hover:bg-beige-100 dark:text-beige-100 dark:hover:bg-white/5"
            >
              <span className="flex items-center gap-2">
                <GitCompareArrows className="h-4 w-4 text-gold-500" />
                Compare Properties
              </span>
              {compareItems.length > 0 && (
                <span className="rounded-full bg-gold-400 px-2 py-0.5 text-xs font-bold text-navy-950">
                  {compareItems.length}
                </span>
              )}
            </Link>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-beige-200 pt-4 dark:border-white/10">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="hive-btn-primary w-full"
                >
                  <User className="h-4 w-4" />
                  Dashboard ({user.full_name.split(' ')[0]})
                </Link>
                {['seller', 'landlord', 'agent', 'admin'].includes(user.role) && (
                  <Link
                    href="/dashboard/seller"
                    onClick={() => setOpen(false)}
                    className="hive-btn-outline w-full"
                  >
                    Seller & Agent Studio
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    href="/dashboard/admin"
                    onClick={() => setOpen(false)}
                    className="hive-btn-outline w-full"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="rounded-xl py-2 text-sm font-medium text-rose-600 dark:text-rose-400"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="hive-btn-outline w-full"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setOpen(false)}
                  className="hive-btn-primary w-full"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
