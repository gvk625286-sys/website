import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { getPropertyBySlugOrId, getSimilarProperties } from '@/lib/properties';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureSeeded();
  const { id } = await context.params;
  const user = await getCurrentUser();
  const property = getPropertyBySlugOrId(id, user?.id || null);

  if (!property) {
    return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
  }

  // Record view
  try {
    const db = getDb();
    db.prepare(`UPDATE properties SET views_count = views_count + 1 WHERE id = ?`).run(property.id);
    db.prepare(
      `INSERT INTO property_views (id, property_id, user_id, session_key) VALUES (?, ?, ?, ?)`
    ).run(crypto.randomUUID(), property.id, user?.id || null, user?.id || 'guest');
  } catch {}

  const similar = getSimilarProperties(property, user?.id || null, 3);
  return NextResponse.json({ property, similar });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const prop = db
    .prepare('SELECT id, owner_id FROM properties WHERE id = ? OR slug = ?')
    .get(id, id) as { id: string; owner_id: string } | undefined;

  if (!prop) return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  if (prop.owner_id !== user.id && user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const allowedFields = [
    'title',
    'description',
    'price',
    'status',
    'listing_type',
    'property_type',
    'bedrooms',
    'bathrooms',
    'area_sqft',
    'furnishing',
    'city',
    'address',
    'locality',
  ];

  const updates: string[] = [];
  const args: Array<string | number | null> = [];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      if (field === 'status' && body[field] === 'active' && user.role !== 'admin') {
        continue; // Non-admin cannot self-approve to active
      }
      updates.push(`${field} = ?`);
      const val = body[field];
      args.push(val === null ? null : typeof val === 'number' ? val : String(val));
    }
  }

  if (user.role === 'admin') {
    if (body.verified !== undefined) {
      updates.push('verified = ?');
      args.push(body.verified ? 1 : 0);
    }
    if (body.featured !== undefined) {
      updates.push('featured = ?');
      args.push(body.featured ? 1 : 0);
    }
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: 'No valid updates provided' }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')");
  args.push(prop.id);
  db.prepare(`UPDATE properties SET ${updates.join(', ')} WHERE id = ?`).run(...args);

  return NextResponse.json({
    property: getPropertyBySlugOrId(prop.id, user.id),
    message: 'Listing updated.',
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const prop = db
    .prepare('SELECT id, owner_id FROM properties WHERE id = ? OR slug = ?')
    .get(id, id) as { id: string; owner_id: string } | undefined;

  if (!prop) return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  if (prop.owner_id !== user.id && user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  db.prepare('DELETE FROM properties WHERE id = ?').run(prop.id);
  return NextResponse.json({ message: 'Listing deleted.' });
}
