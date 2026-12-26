import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';
import { createNotification } from '@/lib/auth';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email'),
  phone: z.string().trim().max(30).optional().default(''),
  subject: z.string().trim().min(2).max(160).optional().default('General Inquiry'),
  message: z.string().trim().min(10, 'Please enter at least 10 characters').max(2500),
});

export async function POST(req: Request) {
  ensureSeeded();
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid contact form data' },
        { status: 400 }
      );
    }

    const db = getDb();
    db.exec(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT DEFAULT '',
        subject TEXT DEFAULT '',
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    const id = `msg-${crypto.randomUUID().slice(0, 8)}`;
    const d = parsed.data;
    db.prepare(
      `INSERT INTO contact_messages (id, name, email, phone, subject, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, d.name, d.email, d.phone, d.subject, d.message);

    const admins = db.prepare(`SELECT id FROM users WHERE role = 'admin'`).all();
    for (const a of admins) {
      createNotification(
        String(a.id),
        `Contact Form: ${d.subject}`,
        `${d.name} (${d.email}): ${d.message.slice(0, 90)}`,
        'info',
        '/dashboard/admin'
      );
    }

    return NextResponse.json(
      { id, message: 'Message received! Our advisory team will respond within 1 business day.' },
      { status: 201 }
    );
  } catch (err) {
    console.error('Contact error:', err);
    return NextResponse.json({ error: 'Unable to send message right now.' }, { status: 500 });
  }
}
