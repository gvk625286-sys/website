import { NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}
