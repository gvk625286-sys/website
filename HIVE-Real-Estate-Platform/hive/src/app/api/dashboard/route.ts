import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { getPropertiesByIds } from '@/lib/properties';

export async function GET(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('mode') || 'user';
  const db = getDb();

  if (mode === 'seller') {
    const isAdmin = user.role === 'admin';
    const myPropRows = isAdmin
      ? db.prepare('SELECT id FROM properties ORDER BY created_at DESC').all()
      : db.prepare('SELECT id FROM properties WHERE owner_id = ? OR agent_id = ? ORDER BY created_at DESC').all(user.id, user.agent_id || '');
    const propIds = myPropRows.map((r) => String(r.id));
    const listings = getPropertiesByIds(propIds, user.id);

    const inquiries = isAdmin
      ? db.prepare(
          `SELECT i.*, p.title AS property_title, p.slug AS property_slug
           FROM inquiries i JOIN properties p ON p.id = i.property_id
           ORDER BY i.created_at DESC LIMIT 50`
        ).all()
      : db.prepare(
          `SELECT i.*, p.title AS property_title, p.slug AS property_slug
           FROM inquiries i JOIN properties p ON p.id = i.property_id
           WHERE p.owner_id = ? OR i.agent_id = ?
           ORDER BY i.created_at DESC LIMIT 50`
        ).all(user.id, user.agent_id || '');

    const appointments = isAdmin
      ? db.prepare(
          `SELECT a.*, p.title AS property_title, p.slug AS property_slug
           FROM appointments a JOIN properties p ON p.id = a.property_id
           ORDER BY a.visit_date ASC LIMIT 50`
        ).all()
      : db.prepare(
          `SELECT a.*, p.title AS property_title, p.slug AS property_slug
           FROM appointments a JOIN properties p ON p.id = a.property_id
           WHERE p.owner_id = ? OR a.agent_id = ?
           ORDER BY a.visit_date ASC LIMIT 50`
        ).all(user.id, user.agent_id || '');

    const totalViews = listings.reduce((sum, item) => sum + Number(item.views_count || 0), 0);
    const activeCount = listings.filter((l) => l.status === 'active').length;
    const pendingCount = listings.filter((l) => l.status === 'pending').length;

    return NextResponse.json({
      stats: {
        totalListings: listings.length,
        activeListings: activeCount,
        pendingListings: pendingCount,
        totalViews,
        totalInquiries: inquiries.length,
        totalAppointments: appointments.length,
      },
      listings,
      inquiries,
      appointments,
    });
  }

  // Standard User Dashboard
  const favRows = db
    .prepare('SELECT property_id FROM favorites WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id);
  const favorites = getPropertiesByIds(favRows.map((r) => String(r.property_id)), user.id);

  const viewedRows = db
    .prepare(
      `SELECT property_id, MAX(viewed_at) AS last_viewed
       FROM property_views WHERE user_id = ?
       GROUP BY property_id ORDER BY last_viewed DESC LIMIT 6`
    )
    .all(user.id);
  const recentlyViewed = getPropertiesByIds(viewedRows.map((r) => String(r.property_id)), user.id);

  const inquiries = db
    .prepare(
      `SELECT i.*, p.title AS property_title, p.slug AS property_slug
       FROM inquiries i JOIN properties p ON p.id = i.property_id
       WHERE i.user_id = ? OR LOWER(i.email) = LOWER(?)
       ORDER BY i.created_at DESC`
    )
    .all(user.id, user.email);

  const appointments = db
    .prepare(
      `SELECT a.*, p.title AS property_title, p.slug AS property_slug
       FROM appointments a JOIN properties p ON p.id = a.property_id
       WHERE a.user_id = ? OR LOWER(a.visitor_email) = LOWER(?)
       ORDER BY a.visit_date ASC`
    )
    .all(user.id, user.email);

  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(user.id);

  const searchHistory = db
    .prepare('SELECT * FROM search_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 12')
    .all(user.id);

  return NextResponse.json({
    favorites,
    recentlyViewed,
    inquiries,
    appointments,
    notifications,
    searchHistory,
  });
}

export async function PATCH() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(user.id);
  return NextResponse.json({ message: 'Notifications marked as read.' });
}
