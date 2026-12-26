import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { createNotification, getCurrentUser } from '@/lib/auth';
import { queryProperties } from '@/lib/properties';
import { propertySchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';

export async function GET(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);

  const numParam = (k: string) => {
    const v = searchParams.get(k);
    if (!v) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  const q = searchParams.get('q') || undefined;
  const result = queryProperties({
    q,
    listing_type: searchParams.get('listing_type') || undefined,
    property_type: searchParams.get('property_type') || undefined,
    city: searchParams.get('city') || undefined,
    min_price: numParam('min_price'),
    max_price: numParam('max_price'),
    bedrooms: numParam('bedrooms'),
    bathrooms: numParam('bathrooms'),
    min_area: numParam('min_area'),
    max_area: numParam('max_area'),
    furnishing: searchParams.get('furnishing') || undefined,
    verified: searchParams.get('verified') === '1' || searchParams.get('verified') === 'true',
    featured: searchParams.get('featured') === '1' || searchParams.get('featured') === 'true',
    sort: searchParams.get('sort') || 'newest',
    page: numParam('page') || 1,
    limit: numParam('limit') || 12,
    userId: user?.id || null,
  });

  // Record search history for signed-in users
  if (user && (q || searchParams.get('city'))) {
    try {
      const db = getDb();
      db.prepare(
        `INSERT INTO search_history (id, user_id, query, filters_json, result_count)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        user.id,
        q || searchParams.get('city') || '',
        JSON.stringify(Object.fromEntries(searchParams.entries())),
        result.total
      );
    } catch {}
  }

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required to list a property.' }, { status: 401 });
  }
  if (!['seller', 'landlord', 'agent', 'admin'].includes(user.role)) {
    return NextResponse.json(
      { error: 'Upgrade to a Seller, Landlord, or Agent account to publish listings.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid property details' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const id = `prop-${crypto.randomUUID().slice(0, 8)}`;
    const baseSlug = slugify(`${d.title}-${d.city}`) || id;
    const slugCheck = db.prepare('SELECT id FROM properties WHERE slug = ?').get(baseSlug);
    const slug = slugCheck ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}` : baseSlug;

    const status = user.role === 'admin' ? 'active' : 'pending';
    const verified = user.role === 'admin' ? 1 : 0;
    const agentId = user.agent_id || 'ag-1';
    const priceUnit = d.listing_type === 'rent' ? 'month' : d.price_unit || 'total';

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(
        `INSERT INTO properties (
          id, slug, owner_id, agent_id, title, description, listing_type, property_type,
          status, verified, featured, price, price_unit, currency, address, locality,
          city, state, country, postal_code, latitude, longitude, bedrooms, bathrooms,
          area_sqft, lot_size_sqft, year_built, parking_spaces, floors, floor_number,
          furnishing, facing, floor_plan_url, nearby_places_json
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, 0, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?
        )`
      ).run(
        id, slug, user.id, agentId, d.title, d.description, d.listing_type, d.property_type,
        status, verified, d.price, priceUnit, d.currency, d.address, d.locality,
        d.city, d.state, d.country, d.postal_code, d.latitude, d.longitude, d.bedrooms, d.bathrooms,
        d.area_sqft, d.lot_size_sqft, d.year_built, d.parking_spaces, d.floors, d.floor_number,
        d.furnishing, d.facing, d.floor_plan_url, JSON.stringify(d.nearby_places || [])
      );

      const imgs =
        d.images && d.images.length > 0 ? d.images : ['/images/villa-emerald.jpg'];
      const insertImg = db.prepare(
        `INSERT INTO property_images (id, property_id, url, caption, is_primary, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      imgs.forEach((url, idx) => {
        insertImg.run(crypto.randomUUID(), id, url, d.title, idx === 0 ? 1 : 0, idx);
      });

      if (d.amenities && d.amenities.length > 0) {
        const insertAm = db.prepare(
          `INSERT INTO property_amenities (id, property_id, name, category)
           VALUES (?, ?, ?, 'Feature')`
        );
        for (const am of d.amenities) {
          insertAm.run(crypto.randomUUID(), id, am);
        }
      }

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    // Notify admin if pending
    if (status === 'pending') {
      const admins = db.prepare(`SELECT id FROM users WHERE role = 'admin'`).all();
      for (const a of admins) {
        createNotification(
          String(a.id),
          'New Listing Awaiting Approval',
          `"${d.title}" in ${d.city} was submitted by ${user.full_name}.`,
          'approval',
          '/dashboard/admin'
        );
      }
    }

    return NextResponse.json(
      {
        id,
        slug,
        status,
        message:
          status === 'active'
            ? 'Property published live!'
            : 'Property submitted for admin verification.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Create property error:', err);
    return NextResponse.json({ error: 'Unable to create property listing.' }, { status: 500 });
  }
}
