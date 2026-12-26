import type { MetadataRoute } from 'next';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';

export default function sitemap(): MetadataRoute.Sitemap {
  ensureSeeded();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const db = getDb();
  const props = db
    .prepare("SELECT slug, updated_at FROM properties WHERE status = 'active'")
    .all() as Array<{ slug: string; updated_at: string }>;

  const staticRoutes = ['', '/properties', '/sell', '/ai-match', '/compare', '/calculator', '/about', '/contact'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const propRoutes = props.map((p) => ({
    url: `${baseUrl}/properties/${p.slug}`,
    lastModified: new Date(p.updated_at || Date.now()),
  }));

  return [...staticRoutes, ...propRoutes];
}
