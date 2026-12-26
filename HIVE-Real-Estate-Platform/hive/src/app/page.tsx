import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  CalendarCheck,
  Compass,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { getFeaturedAgents, getPopularLocations, queryProperties } from '@/lib/properties';
import { HeroSearch } from '@/components/HeroSearch';
import { PropertyCard } from '@/components/PropertyCard';
import { formatCompactPrice } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const TESTIMONIALS = [
  {
    name: 'Jonathan Mercer',
    role: 'Acquired in Beverly Crest',
    quote:
      'HIVE felt like working with a private architectural concierge. The verified comps, floor-level lighting details, and instant video tour scheduling saved us months.',
    rating: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Portfolio Investor, Manhattan',
    quote:
      'Comparing commercial assets and modeling EMI cash flow right beside the listings turned a complex acquisition into a confident afternoon decision.',
    rating: 5,
  },
  {
    name: 'Carlos Mendoza',
    role: 'Sold Villa in Austin',
    quote:
      'Within 72 hours of publishing through HIVE Seller Studio we had four qualified tour requests and a seamless closing timeline.',
    rating: 5,
  },
];

const WHY_HIVE = [
  {
    icon: ShieldCheck,
    title: 'Verified Listings Only',
    desc: 'Every featured residence passes title, photography, and pricing review before earning the HIVE Verified badge.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Discovery',
    desc: 'Describe your dream lifestyle in plain language and let our intelligent match engine rank properties instantly.',
  },
  {
    icon: Compass,
    title: 'Interactive Map Context',
    desc: 'Explore properties alongside schools, hospitals, transit hubs, and shopping districts with live distance data.',
  },
  {
    icon: Building2,
    title: 'Unified Seller & Buyer Portals',
    desc: 'Track favorites, inquiries, scheduled visits, analytics, and admin approvals from one secure dashboard.',
  },
];

const STEPS = [
  {
    num: '01',
    icon: Search,
    title: 'Search Intelligently',
    desc: 'Filter by neighborhood, budget, architectural style, or try natural-language AI Match.',
  },
  {
    num: '02',
    icon: CalendarCheck,
    title: 'Tour Privately',
    desc: 'Book in-person or live video viewings directly with verified listing advisors.',
  },
  {
    num: '03',
    icon: Award,
    title: 'Secure With Confidence',
    desc: 'Compare top contenders side-by-side, model financing with our EMI calculator, and submit offers.',
  },
];

export default async function HomePage() {
  ensureSeeded();
  const user = await getCurrentUser();

  const featured = queryProperties({
    featured: true,
    sort: 'featured',
    limit: 6,
    userId: user?.id || null,
  }).items;

  const newest = queryProperties({
    sort: 'newest',
    limit: 4,
    userId: user?.id || null,
  }).items;

  const locations = getPopularLocations();
  const agents = getFeaturedAgents(3);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[82vh] items-center overflow-hidden bg-navy-950 py-20">
        <img
          src="/images/hero-villa.jpg"
          alt="Luxury architectural villa at twilight overlooking city skyline"
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-950/45 to-navy-950/90" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/40 bg-navy-950/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Find Your Place. Build Your Future.
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.1] text-white sm:text-5xl lg:text-6xl">
              Discover a Place You&apos;ll Love to Call Home.
            </h1>

            <p className="mt-5 text-base text-beige-100/85 sm:text-lg">
              Find, explore, and secure your dream property with HIVE.
            </p>
          </div>

          <div className="mt-10">
            <HeroSearch />
          </div>

          {/* Trust strip */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-4 border-t border-white/15 pt-6 text-center text-white">
            <div>
              <p className="font-serif text-2xl font-bold text-gold-300 sm:text-3xl">$4.2B+</p>
              <p className="text-[11px] uppercase tracking-widest text-beige-200/70">Curated Inventory</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-gold-300 sm:text-3xl">100%</p>
              <p className="text-[11px] uppercase tracking-widest text-beige-200/70">Verified Advisors</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-gold-300 sm:text-3xl">5 Cities</p>
              <p className="text-[11px] uppercase tracking-widest text-beige-200/70">Prime Markets</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PROPERTIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
              Signature Collection
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
              Featured Properties
            </h2>
            <p className="mt-2 max-w-xl text-sm text-navy-600 dark:text-beige-200/75">
              Hand-selected architectural estates, skyline penthouses, and Class-A commercial investments.
            </p>
          </div>
          <Link href="/properties?featured=1" className="hive-btn-outline shrink-0">
            View All Featured
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* 3. POPULAR LOCATIONS */}
      <section className="bg-beige-100/70 py-20 dark:bg-navy-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
                Global Corridors
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
                Popular Locations
              </h2>
            </div>
            <Link href="/properties?view=map" className="hive-btn-outline">
              Explore Map View
              <MapPin className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {locations.map((loc) => (
              <Link
                key={loc.city}
                href={`/properties?city=${encodeURIComponent(loc.city)}`}
                className="group relative h-64 overflow-hidden rounded-2xl border border-beige-200 shadow-sm dark:border-white/10"
              >
                <img
                  src={loc.image_url || '/images/penthouse-skyline.jpg'}
                  alt={loc.city}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                  <div>
                    <h3 className="font-serif text-2xl font-bold">{loc.city}</h3>
                    <p className="text-xs text-beige-200/80">
                      {loc.state ? `${loc.state} · ` : ''}
                      {loc.count} active {Number(loc.count) === 1 ? 'listing' : 'listings'}
                    </p>
                  </div>
                  <span className="rounded-lg bg-gold-400/90 px-2.5 py-1 text-xs font-bold text-navy-950">
                    Avg {formatCompactPrice(Number(loc.avg_price || 0))}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. NEWLY LISTED */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
              Just Arrived
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
              Newly Listed Properties
            </h2>
          </div>
          <Link href="/properties?sort=newest" className="hive-btn-outline">
            Browse Latest
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {newest.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* 5. WHY CHOOSE HIVE */}
      <section className="bg-navy-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-300">
              The HIVE Advantage
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Why Choose HIVE?
            </h2>
            <p className="mt-3 text-sm text-beige-200/75">
              Modern real estate demands clarity, precision, and architectural taste — built on a transparent technology platform.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_HIVE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-navy-900/75 p-6 transition hover:border-gold-400/50"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-beige-200/70">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
            Seamless Journey
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
            How It Works
          </h2>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="hive-card relative p-8">
                <span className="font-serif text-5xl font-bold text-gold-400/25">
                  {step.num}
                </span>
                <div className="mt-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-navy-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600 dark:text-beige-200/75">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. AGENT HIGHLIGHTS */}
      <section className="bg-beige-100/70 py-20 dark:bg-navy-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
                Advisory Collective
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
                Meet Our Premier Agents
              </h2>
            </div>
            <Link href="/properties" className="hive-btn-outline">
              Connect With an Advisor
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {agents.map((agent) => (
              <div key={agent.id} className="hive-card p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy-900 font-serif text-xl font-bold text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                    {agent.full_name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-serif text-lg font-semibold text-navy-900 dark:text-white">
                        {agent.full_name}
                      </h3>
                      {agent.verified === 1 && (
                        <BadgeCheck className="h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                    <p className="text-xs font-medium text-gold-600 dark:text-gold-300">
                      {agent.agency_name}
                    </p>
                    <p className="mt-1 text-xs text-navy-500 dark:text-beige-200/70">
                      {agent.specialization}
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-3 text-sm text-navy-600 dark:text-beige-200/75">
                  {agent.bio}
                </p>
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-beige-200 pt-4 text-center text-xs dark:border-white/10">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{agent.rating} ★</p>
                    <p className="text-navy-500 dark:text-beige-200/60">Rating</p>
                  </div>
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{agent.total_sales}</p>
                    <p className="text-navy-500 dark:text-beige-200/60">Closed</p>
                  </div>
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{agent.experience_years}y</p>
                    <p className="text-navy-500 dark:text-beige-200/60">Exp</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
            Client Voices
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
            Trusted by Homeowners & Investors
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="hive-card flex flex-col justify-between p-7">
              <div>
                <Quote className="h-7 w-7 text-gold-400" />
                <div className="mt-3 flex gap-1 text-gold-400">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-navy-700 dark:text-beige-100/85">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-beige-200 pt-4 dark:border-white/10">
                <p className="font-serif text-base font-semibold text-navy-900 dark:text-white">
                  {t.name}
                </p>
                <p className="text-xs text-navy-500 dark:text-beige-200/65">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. AI MATCH CALLOUT */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-navy-gradient p-10 text-white shadow-luxury sm:p-14">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-300">
                <Sparkles className="h-3.5 w-3.5" />
                Intelligent Discovery
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
                Not sure where to start? Let HIVE AI Match curate your shortlist.
              </h2>
              <p className="mt-3 text-sm text-beige-200/80">
                Tell us your budget, preferred lifestyle, or natural-language criteria and get personalized property recommendations in seconds.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/ai-match" className="hive-btn-gold px-7 py-3.5">
                Launch AI Match
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/calculator"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-gold-300 hover:bg-white/10"
              >
                EMI Calculator
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
