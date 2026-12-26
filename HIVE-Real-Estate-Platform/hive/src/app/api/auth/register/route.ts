import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import {
  checkRateLimit,
  createNotification,
  getClientIp,
  getUserById,
  hashPassword,
  setSessionCookie,
  signSessionToken,
} from '@/lib/auth';
import { registerSchema } from '@/lib/validators';

export async function POST(req: Request) {
  ensureSeeded();
  const ip = getClientIp(req);
  if (!checkRateLimit(`reg:${ip}`, 15, 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Please try again shortly.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration data' },
        { status: 400 }
      );
    }

    const { fullName, email, password, role, phone, agencyName } = parsed.data;
    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const userId = `u-${crypto.randomUUID()}`;
    const passwordHash = hashPassword(password);

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(
        `INSERT INTO users (id, email, password_hash, role, email_verified, is_active)
         VALUES (?, ?, ?, ?, 0, 1)`
      ).run(userId, email.toLowerCase(), passwordHash, role);

      db.prepare(
        `INSERT INTO profiles (user_id, full_name, phone, whatsapp, company)
         VALUES (?, ?, ?, ?, ?)`
      ).run(userId, fullName, phone || '', phone || '', agencyName || '');

      if (role === 'agent') {
        db.prepare(
          `INSERT INTO agents (id, user_id, agency_name, license_number, verified, featured)
           VALUES (?, ?, ?, ?, 0, 0)`
        ).run(`ag-${crypto.randomUUID().slice(0, 8)}`, userId, agencyName || 'Independent Broker', 'PENDING-REVIEW');
      }

      const verifyToken = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
      db.prepare(
        `INSERT INTO auth_tokens (token, user_id, type, expires_at)
         VALUES (?, ?, 'verify_email', ?)`
      ).run(verifyToken, userId, expiresAt);

      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }

    createNotification(
      userId,
      'Welcome to HIVE',
      'Your account is active. Explore verified listings, save favorites, or schedule private tours.',
      'success',
      '/dashboard'
    );

    const token = signSessionToken(userId, role);
    const user = getUserById(userId);
    const res = NextResponse.json({ user, message: 'Account created successfully!' }, { status: 201 });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Unable to create account.' }, { status: 500 });
  }
}
