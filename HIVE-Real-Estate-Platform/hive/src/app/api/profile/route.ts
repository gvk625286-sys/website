import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser, getUserById } from '@/lib/auth';
import { profileUpdateSchema } from '@/lib/validators';

export async function PATCH(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const body = await req.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid profile data' }, { status: 400 });
  }

  const d = parsed.data;
  const db = getDb();
  db.prepare(
    `UPDATE profiles
     SET full_name = ?, phone = ?, whatsapp = ?, bio = ?, city = ?, company = ?,
         avatar_url = ?, notification_email = ?, notification_sms = ?, theme = ?,
         updated_at = datetime('now')
     WHERE user_id = ?`
  ).run(
    d.full_name,
    d.phone,
    d.whatsapp,
    d.bio,
    d.city,
    d.company,
    d.avatar_url,
    d.notification_email === undefined ? user.notification_email : d.notification_email ? 1 : 0,
    d.notification_sms === undefined ? user.notification_sms : d.notification_sms ? 1 : 0,
    d.theme || user.theme || 'system',
    user.id
  );

  return NextResponse.json({ user: getUserById(user.id), message: 'Profile updated.' });
}
