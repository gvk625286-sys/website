import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { createNotification, getCurrentUser } from '@/lib/auth';
import { inquirySchema } from '@/lib/validators';

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  const body = await req.json();
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid inquiry details' },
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

  const id = `inq-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO inquiries (id, property_id, user_id, agent_id, name, email, phone, message, inquiry_type, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
  ).run(
    id, prop.id, user?.id || null, prop.agent_id,
    d.name, d.email, d.phone, d.message, d.inquiry_type
  );

  createNotification(
    prop.owner_id,
    `New Inquiry: ${prop.title}`,
    `${d.name} (${d.email}) sent a ${d.inquiry_type} inquiry.`,
    'inquiry',
    '/dashboard/seller'
  );

  return NextResponse.json({ id, message: 'Inquiry sent! The listing advisor will contact you shortly.' }, { status: 201 });
}

export async function PATCH(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const body = (await req.json()) as { id?: string; status?: string };
  if (!body.id || !body.status || !['new', 'contacted', 'qualified', 'closed'].includes(body.status)) {
    return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
  }

  const db = getDb();
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(body.status, body.id);
  return NextResponse.json({ message: 'Inquiry status updated.' });
}
