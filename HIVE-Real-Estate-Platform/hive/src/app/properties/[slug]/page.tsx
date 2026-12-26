import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { getPropertyBySlugOrId, getSimilarProperties } from '@/lib/properties';
import { PropertyDetailClient } from '@/components/PropertyDetailClient';
import { formatPrice } from '@/lib/utils';
import type { ReviewItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  ensureSeeded();
  const { slug } = await props.params;
  const property = getPropertyBySlugOrId(slug, null);
  if (!property) return { title: 'Property Not Found' };

  return {
    title: `${property.title} — ${property.city}`,
    description: `${formatPrice(property.price, property.currency, property.price_unit)} · ${property.bedrooms} bed, ${property.bathrooms} bath ${property.property_type} in ${property.city}. ${property.description.slice(0, 140)}`,
    openGraph: {
      title: property.title,
      description: property.description.slice(0, 160),
      images: property.images?.[0]?.url ? [property.images[0].url] : [],
    },
  };
}

export default async function PropertyDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  ensureSeeded();
  const { slug } = await props.params;
  const user = await getCurrentUser();
  const property = getPropertyBySlugOrId(slug, user?.id || null);

  if (!property) notFound();

  const db = getDb();
  const reviews = (db
    .prepare(
      `SELECT r.*, COALESCE(p.full_name, 'HIVE Member') AS user_name, COALESCE(p.avatar_url, '') AS user_avatar
       FROM reviews r
       LEFT JOIN profiles p ON p.user_id = r.user_id
       WHERE r.property_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(property.id) as unknown as ReviewItem[]).map((r) => ({ ...r }));

  const similar = getSimilarProperties(property, user?.id || null, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.address,
      addressLocality: property.city,
      addressRegion: property.state,
      postalCode: property.postal_code,
      addressCountry: property.country,
    },
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: property.currency,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PropertyDetailClient property={property} similar={similar} initialReviews={reviews} />
    </>
  );
}
