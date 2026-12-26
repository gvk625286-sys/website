import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Award, BadgeCheck, Building2, Globe2, ShieldCheck, Sparkles } from 'lucide-react';
import { ensureSeeded } from '@/lib/seed';
import { getFeaturedAgents } from '@/lib/properties';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About HIVE',
  description: 'Learn how HIVE blends architectural curation, verified property data, and AI-powered discovery.',
};

export default function AboutPage() {
  ensureSeeded();
  const db = getDb();
  const activeCount = Number(
    db.prepare("SELECT COUNT(*) AS c FROM properties WHERE status = 'active'").get()?.c || 0
  );
  const agentCount = Number(db.prepare('SELECT COUNT(*) AS c FROM agents').get()?.c || 0);
  const agents = getFeaturedAgents(3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 py-20 text-white">
        <img
          src="/images/commercial-tower.jpg"
          alt="HIVE architectural glass tower"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/80 via-navy-950/70 to-navy-950" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/40 bg-gold-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            About HIVE
          </span>
          <h1 className="mt-5 font-serif text-4xl font-bold sm:text-5xl">
            Find Your Place. Build Your Future.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-beige-200/80">
            HIVE is a modern real estate technology platform uniting architectural excellence, verified property transparency, and intelligent discovery across premier residential and commercial markets.
          </p>
        </div>
      </section>

      {/* Metrics */}
      <section className="mx-auto -mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="hive-card grid grid-cols-2 gap-6 p-8 text-center md:grid-cols-4">
          {[
            { label: 'Active Listings', value: activeCount },
            { label: 'Verified Advisors', value: agentCount },
            { label: 'Prime Cities', value: '5' },
            { label: 'Curated Volume', value: '$4.2B+' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-serif text-3xl font-bold text-navy-900 dark:text-gold-300">{stat.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-navy-500 dark:text-beige-200/70">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
              Our Philosophy
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
              Technology designed to make extraordinary real estate effortless.
            </h2>
            <p className="mt-4 leading-relaxed text-navy-600 dark:text-beige-200/80">
              Traditional property portals overwhelm buyers with cluttered duplicates and unverified listings. HIVE brings magazine-quality presentation together with rigorous verification, real neighborhood distance context, financing transparency, and direct advisor collaboration.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: 'Strict Verification', desc: 'Reviewed listings & transparent status tracking.' },
                { icon: Globe2, title: 'Location Intelligence', desc: 'Interactive maps with schools, hospitals & transit.' },
                { icon: Building2, title: 'All Asset Classes', desc: 'Villas, penthouses, houses, plots & offices.' },
                { icon: Award, title: 'Role-Based Portals', desc: 'Purpose-built Buyer, Seller, Agent & Admin hubs.' },
              ].map((p) => {
                const Icon = p.icon;
                return (
                  <div key={p.title} className="rounded-2xl border border-beige-200 p-4 dark:border-white/10">
                    <Icon className="h-5 w-5 text-gold-500" />
                    <h3 className="mt-2 text-sm font-bold text-navy-900 dark:text-white">{p.title}</h3>
                    <p className="mt-1 text-xs text-navy-500 dark:text-beige-200/70">{p.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="/images/interior-kitchen.jpg"
              alt="Luxury marble kitchen"
              className="aspect-[4/5] w-full rounded-2xl object-cover shadow-luxury"
            />
            <img
              src="/images/pool-garden.jpg"
              alt="Private pool terrace"
              className="mt-8 aspect-[4/5] w-full rounded-2xl object-cover shadow-luxury"
            />
          </div>
        </div>
      </section>

      {/* Leadership Advisors */}
      <section className="bg-beige-100/70 py-20 dark:bg-navy-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-3xl font-bold text-navy-900 dark:text-white">
            Advisory Leadership
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {agents.map((a) => (
              <div key={a.id} className="hive-card p-6">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 font-serif text-lg font-bold text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                    {a.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 font-serif text-lg font-semibold text-navy-900 dark:text-white">
                      {a.full_name}
                      {a.verified === 1 && <BadgeCheck className="h-4 w-4 text-emerald-500" />}
                    </p>
                    <p className="text-xs font-medium text-gold-600 dark:text-gold-300">{a.agency_name}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-navy-600 dark:text-beige-200/75">{a.bio}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/contact" className="hive-btn-primary px-7 py-3">
              Speak With Our Team
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
