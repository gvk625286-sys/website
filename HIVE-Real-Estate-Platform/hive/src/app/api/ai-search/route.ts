import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureSeeded } from '@/lib/seed';
import { getCurrentUser } from '@/lib/auth';
import { parseNaturalLanguageSearch } from '@/lib/ai-search';
import { getAiRecommendations, queryProperties } from '@/lib/properties';

const schema = z.object({
  query: z.string().trim().max(300).optional().default(''),
  budget: z.coerce.number().optional(),
  city: z.string().trim().optional(),
  bedrooms: z.coerce.number().optional(),
  listing_type: z.enum(['buy', 'rent', '']).optional(),
});

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid search input' }, { status: 400 });
  }

  const { query, budget, city, bedrooms, listing_type } = parsed.data;

  if (query) {
    const aiParsed = await parseNaturalLanguageSearch(query);
    const result = queryProperties({
      ...aiParsed.filters,
      limit: 12,
      userId: user?.id || null,
    });
    return NextResponse.json({
      mode: aiParsed.mode,
      explanation: aiParsed.explanation,
      filters: aiParsed.filters,
      items: result.items,
      total: result.total,
    });
  }

  const recommendations = getAiRecommendations({
    userId: user?.id || null,
    budget,
    city,
    bedrooms,
    listing_type: listing_type || undefined,
    limit: 6,
  });

  return NextResponse.json({
    mode: process.env.OPENAI_API_KEY ? 'ai_provider' : 'smart_local_engine',
    explanation: user
      ? 'Personalized recommendations based on your preferences, saved homes, and viewing history.'
      : 'Intelligent match ranking based on your budget, city, and lifestyle inputs.',
    items: recommendations,
    total: recommendations.length,
  });
}
