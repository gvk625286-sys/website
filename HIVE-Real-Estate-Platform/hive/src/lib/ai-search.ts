import type { PropertyFilterParams } from './properties';

export interface ParsedNaturalSearch {
  filters: PropertyFilterParams;
  explanation: string;
  mode: 'ai_provider' | 'smart_local_engine';
}

const KNOWN_CITIES = [
  'beverly hills',
  'los angeles',
  'manhattan',
  'new york',
  'miami beach',
  'miami',
  'austin',
  'san francisco',
];

const TYPE_PATTERNS: Array<{ type: string; keywords: string[] }> = [
  { type: 'villa', keywords: ['villa', 'villas', 'estate', 'mansion'] },
  { type: 'apartment', keywords: ['apartment', 'apartments', 'penthouse', 'condo', 'loft', 'flat'] },
  { type: 'house', keywords: ['house', 'houses', 'home', 'duplex', 'townhouse', 'bungalow'] },
  { type: 'plot', keywords: ['plot', 'land', 'lot', 'acre'] },
  { type: 'office', keywords: ['office', 'workspace', 'executive suite'] },
  { type: 'shop', keywords: ['shop', 'retail', 'storefront', 'boutique'] },
  { type: 'commercial', keywords: ['commercial', 'tower', 'building'] },
];

export function parseNaturalQueryLocally(rawQuery: string): ParsedNaturalSearch {
  const q = rawQuery.toLowerCase().trim();
  const filters: PropertyFilterParams = {};
  const matchedNotes: string[] = [];

  // Buy vs Rent
  if (/\b(rent|rental|lease|leasing|monthly|\/mo)\b/.test(q)) {
    filters.listing_type = 'rent';
    matchedNotes.push('For Rent');
  } else if (/\b(buy|purchase|own|for sale|sale)\b/.test(q)) {
    filters.listing_type = 'buy';
    matchedNotes.push('For Sale');
  }

  // Property type
  for (const entry of TYPE_PATTERNS) {
    if (entry.keywords.some((kw) => new RegExp(`\\b${kw}\\b`).test(q))) {
      filters.property_type = entry.type;
      matchedNotes.push(entry.type.charAt(0).toUpperCase() + entry.type.slice(1));
      break;
    }
  }

  // City match
  for (const city of KNOWN_CITIES) {
    if (q.includes(city)) {
      filters.city = city
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      matchedNotes.push(filters.city);
      break;
    }
  }

  // Bedrooms
  const bedMatch = q.match(/(\d+)\s*\+?\s*(bed|beds|bedroom|bedrooms|bhk|br)\b/);
  if (bedMatch) {
    filters.bedrooms = parseInt(bedMatch[1], 10);
    matchedNotes.push(`${filters.bedrooms}+ Beds`);
  }

  // Price parsing (under $2m, below 500k, under 12000, max 3.5 million)
  const pricePattern = /(?:under|below|max|less than|up to|budget)\s*\$?\s*(\d+(?:\.\d+)?)\s*(m|million|k|thousand)?\b/;
  const pMatch = q.match(pricePattern);
  if (pMatch) {
    let value = parseFloat(pMatch[1]);
    const unit = pMatch[2] || '';
    if (unit === 'm' || unit === 'million') value *= 1_000_000;
    else if (unit === 'k' || unit === 'thousand') value *= 1_000;
    else if (value < 50 && filters.listing_type !== 'rent') value *= 1_000_000;
    filters.max_price = Math.round(value);
    matchedNotes.push(`Under $${filters.max_price.toLocaleString('en-US')}`);
  }

  const minPriceMatch = q.match(/(?:over|above|min|from|more than)\s*\$?\s*(\d+(?:\.\d+)?)\s*(m|million|k|thousand)?\b/);
  if (minPriceMatch) {
    let value = parseFloat(minPriceMatch[1]);
    const unit = minPriceMatch[2] || '';
    if (unit === 'm' || unit === 'million') value *= 1_000_000;
    else if (unit === 'k' || unit === 'thousand') value *= 1_000;
    filters.min_price = Math.round(value);
    matchedNotes.push(`Over $${filters.min_price.toLocaleString('en-US')}`);
  }

  if (/\bfurnished\b/.test(q) && !/\bunfurnished\b/.test(q)) {
    filters.furnishing = 'furnished';
    matchedNotes.push('Furnished');
  } else if (/\bunfurnished\b/.test(q)) {
    filters.furnishing = 'unfurnished';
    matchedNotes.push('Unfurnished');
  }

  if (/\bverified\b/.test(q)) {
    filters.verified = true;
    matchedNotes.push('Verified Only');
  }

  // Fallback keyword only if very little structured filter extracted
  if (matchedNotes.length === 0) {
    filters.q = rawQuery.trim();
    matchedNotes.push(`Keyword: "${rawQuery.trim()}"`);
  }

  return {
    filters,
    explanation: `Smart Search parsed: ${matchedNotes.join(' · ')}`,
    mode: 'smart_local_engine',
  };
}

export async function parseNaturalLanguageSearch(rawQuery: string): Promise<ParsedNaturalSearch> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Convert a real estate search query into JSON with optional keys: listing_type ("buy"|"rent"), property_type ("apartment"|"villa"|"house"|"plot"|"commercial"|"office"|"shop"), city (string), min_price (number), max_price (number), bedrooms (number), furnishing ("furnished"|"semi-furnished"|"unfurnished"), verified (boolean), q (string), explanation (short summary).',
            },
            { role: 'user', content: rawQuery },
          ],
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          const parsed = JSON.parse(content) as Record<string, unknown>;
          return {
            filters: {
              listing_type: typeof parsed.listing_type === 'string' ? parsed.listing_type : undefined,
              property_type: typeof parsed.property_type === 'string' ? parsed.property_type : undefined,
              city: typeof parsed.city === 'string' ? parsed.city : undefined,
              min_price: typeof parsed.min_price === 'number' ? parsed.min_price : undefined,
              max_price: typeof parsed.max_price === 'number' ? parsed.max_price : undefined,
              bedrooms: typeof parsed.bedrooms === 'number' ? parsed.bedrooms : undefined,
              furnishing: typeof parsed.furnishing === 'string' ? parsed.furnishing : undefined,
              verified: Boolean(parsed.verified),
              q: typeof parsed.q === 'string' ? parsed.q : undefined,
            },
            explanation:
              typeof parsed.explanation === 'string'
                ? parsed.explanation
                : 'Parsed using AI Search',
            mode: 'ai_provider',
          };
        }
      }
    } catch {
      // Gracefully fall back to deterministic smart parser
    }
  }
  return parseNaturalQueryLocally(rawQuery);
}
