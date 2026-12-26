import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { createNotification, getCurrentUser } from '@/lib/auth';
import { reportSchema } from '@/lib/validators';

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  const body = await req.json();
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please provide a reason for reporting.' }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO reports (id, property_id, reporter_id, reason, details, status)
     VALUES (?, ?, ?, ?, ?, 'open')`
  ).run(crypto.randomUUID(), parsed.data.property_id, user?.id || null, parsed.data.reason, parsed.data.details);

  const admins = db.prepare(`SELECT id FROM users WHERE role = 'admin'`).all();
  for (const a of admins) {
    createNotification(
      String(a.id),
      'Listing Report Submitted',
      `Reason: ${parsed.data.reason}`,
      'warning',
      '/dashboard/admin'
    );
  }

  return NextResponse.json({ message: 'Report submitted to HIVE moderation team.' }, { status: 201 });
}
