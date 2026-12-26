import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { hashPassword } from '@/lib/auth';

const schema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export async function POST(req: Request) {
  ensureSeeded();
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT token, user_id, expires_at, used FROM auth_tokens
       WHERE token = ? AND type = 'reset_password'`
    )
    .get(parsed.data.token) as
    | { token: string; user_id: string; expires_at: string; used: number }
    | undefined;

  if (!row || row.used || new Date(row.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: 'Reset token is invalid or expired.' }, { status: 400 });
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(
      hashPassword(parsed.data.password),
      row.user_id
    );
    db.prepare(`UPDATE auth_tokens SET used = 1 WHERE token = ?`).run(row.token);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return NextResponse.json({ message: 'Password updated! You can now sign in.' });
}
