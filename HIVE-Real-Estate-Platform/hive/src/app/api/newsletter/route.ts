import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { newsletterSchema } from '@/lib/validators';

export async function POST(req: Request) {
  ensureSeeded();
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid email' }, { status: 400 });
    }
    const db = getDb();
    db.prepare(`INSERT OR IGNORE INTO newsletter_subscribers (id, email) VALUES (?, ?)`).run(
      crypto.randomUUID(),
      parsed.data.email.toLowerCase()
    );
    return NextResponse.json({ message: 'Subscribed to HIVE Private Dispatch!' });
  } catch {
    return NextResponse.json({ error: 'Unable to subscribe right now.' }, { status: 500 });
  }
}
