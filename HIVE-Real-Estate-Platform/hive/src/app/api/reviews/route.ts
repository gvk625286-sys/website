import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { reviewSchema } from '@/lib/validators';

export async function GET(req: Request) {
  ensureSeeded();
  const { searchParams } = new URL(req.url);
  const propId = searchParams.get('property_id');
  if (!propId) return NextResponse.json({ items: [] });

  const db = getDb();
  const items = db
    .prepare(
      `SELECT r.*, COALESCE(p.full_name, 'HIVE Member') AS user_name, COALESCE(p.avatar_url, '') AS user_avatar
       FROM reviews r
       LEFT JOIN profiles p ON p.user_id = r.user_id
       WHERE r.property_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(propId);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to post a review.' }, { status: 401 });

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid review' }, { status: 400 });
  }

  const db = getDb();
  const prop = db.prepare('SELECT id, agent_id FROM properties WHERE id = ?').get(parsed.data.property_id) as
    | { id: string; agent_id: string | null }
    | undefined;
  if (!prop) return NextResponse.json({ error: 'Property not found' }, { status: 404 });

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO reviews (id, property_id, agent_id, user_id, rating, title, comment)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, prop.id, prop.agent_id, user.id, parsed.data.rating, parsed.data.title, parsed.data.comment);

  return NextResponse.json({ id, message: 'Thank you for your review!' }, { status: 201 });
}
