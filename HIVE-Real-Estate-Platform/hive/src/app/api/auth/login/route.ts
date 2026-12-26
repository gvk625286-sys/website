import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import {
  checkRateLimit,
  getClientIp,
  getUserById,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import type { UserRole } from '@/lib/types';

export async function POST(req: Request) {
  ensureSeeded();
  const ip = getClientIp(req);
  if (!checkRateLimit(`login:${ip}`, 25, 60_000)) {
    return NextResponse.json({ error: 'Too many login attempts. Please wait a minute.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter a valid email and password.' }, { status: 400 });
    }

    const db = getDb();
    const row = db
      .prepare('SELECT id, email, password_hash, role, is_active FROM users WHERE LOWER(email) = LOWER(?)')
      .get(parsed.data.email) as
      | { id: string; email: string; password_hash: string; role: UserRole; is_active: number }
      | undefined;

    if (!row || !row.is_active || !verifyPassword(parsed.data.password, row.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = signSessionToken(row.id, row.role);
    const user = getUserById(row.id);
    const res = NextResponse.json({ user, message: 'Signed in successfully.' });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
