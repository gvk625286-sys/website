import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { getPropertiesByIds } from '@/lib/properties';

const toggleSchema = z.object({ property_id: z.string().min(1) });

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare('SELECT property_id FROM favorites WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id);
  const ids = rows.map((r) => String(r.property_id));
  return NextResponse.json({ items: getPropertiesByIds(ids, user.id) });
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to save properties.' }, { status: 401 });

  const body = await req.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid property ID' }, { status: 400 });

  const db = getDb();
  const existing = db
    .prepare('SELECT id FROM favorites WHERE user_id = ? AND property_id = ?')
    .get(user.id, parsed.data.property_id) as { id: string } | undefined;

  if (existing) {
    db.prepare('DELETE FROM favorites WHERE id = ?').run(existing.id);
    return NextResponse.json({ favorited: false });
  }

  db.prepare('INSERT INTO favorites (id, user_id, property_id) VALUES (?, ?, ?)').run(
    crypto.randomUUID(),
    user.id,
    parsed.data.property_id
  );
  return NextResponse.json({ favorited: true });
}
