import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { createNotification, getCurrentUser } from '@/lib/auth';

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const db = getDb();
  const stats = {
    totalUsers: Number(db.prepare('SELECT COUNT(*) AS c FROM users').get()?.c || 0),
    totalProperties: Number(db.prepare('SELECT COUNT(*) AS c FROM properties').get()?.c || 0),
    activeListings: Number(db.prepare("SELECT COUNT(*) AS c FROM properties WHERE status = 'active'").get()?.c || 0),
    pendingApprovals: Number(db.prepare("SELECT COUNT(*) AS c FROM properties WHERE status = 'pending'").get()?.c || 0),
    totalInquiries: Number(db.prepare('SELECT COUNT(*) AS c FROM inquiries').get()?.c || 0),
    totalAgents: Number(db.prepare('SELECT COUNT(*) AS c FROM agents').get()?.c || 0),
    openReports: Number(db.prepare("SELECT COUNT(*) AS c FROM reports WHERE status = 'open'").get()?.c || 0),
    newsletterCount: Number(db.prepare('SELECT COUNT(*) AS c FROM newsletter_subscribers').get()?.c || 0),
  };

  const properties = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.city, p.listing_type, p.property_type, p.price, p.currency,
              p.status, p.verified, p.featured, p.views_count, p.created_at,
              COALESCE(pr.full_name, 'Owner') AS owner_name
       FROM properties p
       LEFT JOIN profiles pr ON pr.user_id = p.owner_id
       ORDER BY CASE WHEN p.status = 'pending' THEN 0 ELSE 1 END, p.created_at DESC`
    )
    .all();

  const users = db
    .prepare(
      `SELECT u.id, u.email, u.role, u.is_active, u.email_verified, u.created_at,
              COALESCE(p.full_name, u.email) AS full_name, COALESCE(p.city, '') AS city
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       ORDER BY u.created_at DESC`
    )
    .all();

  const reports = db
    .prepare(
      `SELECT r.*, p.title AS property_title, p.slug AS property_slug,
              COALESCE(pr.full_name, 'Guest') AS reporter_name
       FROM reports r
       JOIN properties p ON p.id = r.property_id
       LEFT JOIN profiles pr ON pr.user_id = r.reporter_id
       ORDER BY r.created_at DESC`
    )
    .all();

  const byType = db
    .prepare('SELECT property_type AS name, COUNT(*) AS count FROM properties GROUP BY property_type')
    .all();

  const byCity = db
    .prepare('SELECT city AS name, COUNT(*) AS count, ROUND(AVG(price)) AS avgPrice FROM properties GROUP BY city')
    .all();

  const settingsRows = db.prepare('SELECT key, value FROM platform_settings').all() as Array<{
    key: string;
    value: string;
  }>;
  const settings: Record<string, string> = {};
  for (const row of settingsRows) settings[row.key] = row.value;

  return NextResponse.json({ stats, properties, users, reports, byType, byCity, settings });
}

export async function PATCH(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const db = getDb();
  const body = (await req.json()) as {
    action?: string;
    id?: string;
    value?: unknown;
    settings?: Record<string, string>;
  };

  if (body.action === 'property_status' && body.id && typeof body.value === 'string') {
    if (!['active', 'pending', 'rejected', 'sold', 'rented'].includes(body.value)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    const prop = db.prepare('SELECT owner_id, title FROM properties WHERE id = ?').get(body.id) as
      | { owner_id: string; title: string }
      | undefined;
    db.prepare(`UPDATE properties SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(
      body.value,
      body.id
    );
    if (prop) {
      createNotification(
        prop.owner_id,
        `Listing ${body.value.toUpperCase()}`,
        `Your listing "${prop.title}" status is now ${body.value}.`,
        body.value === 'active' ? 'success' : 'info',
        '/dashboard/seller'
      );
    }
    return NextResponse.json({ message: `Property marked as ${body.value}.` });
  }

  if (body.action === 'property_verify' && body.id) {
    db.prepare('UPDATE properties SET verified = ? WHERE id = ?').run(body.value ? 1 : 0, body.id);
    return NextResponse.json({ message: 'Verification badge updated.' });
  }

  if (body.action === 'property_feature' && body.id) {
    db.prepare('UPDATE properties SET featured = ? WHERE id = ?').run(body.value ? 1 : 0, body.id);
    return NextResponse.json({ message: 'Featured status updated.' });
  }

  if (body.action === 'user_role' && body.id && typeof body.value === 'string') {
    if (!['buyer', 'tenant', 'seller', 'landlord', 'agent', 'admin'].includes(body.value)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(body.value, body.id);
    return NextResponse.json({ message: 'User role updated.' });
  }

  if (body.action === 'user_active' && body.id) {
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(body.value ? 1 : 0, body.id);
    return NextResponse.json({ message: 'User status updated.' });
  }

  if (body.action === 'report_status' && body.id && typeof body.value === 'string') {
    db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(body.value, body.id);
    return NextResponse.json({ message: 'Report updated.' });
  }

  if (body.action === 'settings' && body.settings) {
    const stmt = db.prepare(
      `INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))`
    );
    for (const [k, v] of Object.entries(body.settings)) {
      stmt.run(k, String(v));
    }
    return NextResponse.json({ message: 'Platform settings saved.' });
  }

  return NextResponse.json({ error: 'Unsupported admin action.' }, { status: 400 });
}
