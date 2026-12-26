import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { checkRateLimit, getClientIp } from '@/lib/auth';

const schema = z.object({ email: z.string().trim().email() });

export async function POST(req: Request) {
  ensureSeeded();
  if (!checkRateLimit(`forgot:${getClientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  const db = getDb();
  const user = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    .get(parsed.data.email) as { id: string } | undefined;

  // Always return success to prevent account enumeration.
  // In local demo mode (no SMTP configured), return resetToken preview when found.
  let demoResetUrl: string | undefined;
  if (user) {
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    db.prepare(
      `INSERT INTO auth_tokens (token, user_id, type, expires_at) VALUES (?, ?, 'reset_password', ?)`
    ).run(token, user.id, expiresAt);
    demoResetUrl = `/auth/reset-password?token=${token}`;
  }

  return NextResponse.json({
    message: 'If an account matches that email, a password reset link has been generated.',
    demoResetUrl: process.env.SMTP_HOST ? undefined : demoResetUrl,
  });
}
