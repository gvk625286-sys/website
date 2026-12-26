import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { createNotification, getCurrentUser } from '@/lib/auth';
import { appointmentSchema } from '@/lib/validators';

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  const body = await req.json();
  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid appointment request' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getDb();
  const prop = db
    .prepare('SELECT id, title, owner_id, agent_id FROM properties WHERE id = ? OR slug = ?')
    .get(d.property_id, d.property_id) as
    | { id: string; title: string; owner_id: string; agent_id: string | null }
    | undefined;

  if (!prop) return NextResponse.json({ error: 'Property not found.' }, { status: 404 });

  const id = `apt-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO appointments (
      id, property_id, user_id, agent_id, visitor_name, visitor_email, visitor_phone,
      visit_date, visit_time, visit_mode, notes, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
  ).run(
    id, prop.id, user?.id || null, prop.agent_id, d.visitor_name, d.visitor_email,
    d.visitor_phone, d.visit_date, d.visit_time, d.visit_mode, d.notes
  );

  createNotification(
    prop.owner_id,
    `Tour Requested: ${prop.title}`,
    `${d.visitor_name} requested a ${d.visit_mode === 'video' ? 'live video' : 'private in-person'} tour on ${d.visit_date} at ${d.visit_time}.`,
    'appointment',
    '/dashboard/seller'
  );

  return NextResponse.json(
    { id, message: `Visit scheduled for ${d.visit_date} at ${d.visit_time}!` },
    { status: 201 }
  );
}

export async function PATCH(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const body = (await req.json()) as { id?: string; status?: string };
  if (!body.id || !body.status || !['pending', 'confirmed', 'completed', 'cancelled'].includes(body.status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const db = getDb();
  const apt = db.prepare('SELECT user_id, property_id FROM appointments WHERE id = ?').get(body.id) as
    | { user_id: string | null; property_id: string }
    | undefined;
  db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(body.status, body.id);

  if (apt?.user_id) {
    createNotification(
      apt.user_id,
      `Appointment ${body.status.charAt(0).toUpperCase() + body.status.slice(1)}`,
      `Your property tour status was updated to ${body.status}.`,
      'appointment',
      '/dashboard'
    );
  }
  return NextResponse.json({ message: 'Appointment updated.' });
}
