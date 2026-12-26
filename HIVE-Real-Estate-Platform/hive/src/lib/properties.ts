import { getDb } from './db';
import { parseNearbyPlaces } from './utils';
import type { AgentSummary, PropertyAmenity, PropertyImage, PropertyItem } from './types';

export interface PropertyFilterParams {
  q?: string;
  listing_type?: string;
  property_type?: string;
  city?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  bathrooms?: number;
  min_area?: number;
  max_area?: number;
  furnishing?: string;
  verified?: boolean;
  featured?: boolean;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
  userId?: string | null;
}

function toPlain<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function hydrateProperties(
  rows: Record<string, unknown>[],
  userId?: string | null
): PropertyItem[] {
  if (rows.length === 0) return [];
  const db = getDb();
  const ids = rows.map((r) => String(r.id));
  const placeholders = ids.map(() => '?').join(',');

  const images = (db
    .prepare(
      `SELECT id, property_id, url, caption, is_primary, sort_order
       FROM property_images
       WHERE property_id IN (${placeholders})
       ORDER BY is_primary DESC, sort_order ASC`
    )
    .all(...ids) as unknown as PropertyImage[]).map((r) => ({ ...r }));

  const amenities = (db
    .prepare(
      `SELECT id, property_id, name, category
       FROM property_amenities
       WHERE property_id IN (${placeholders})
       ORDER BY category ASC, name ASC`
    )
    .all(...ids) as unknown as PropertyAmenity[]).map((r) => ({ ...r }));

  const agentIds = Array.from(
    new Set(rows.map((r) => r.agent_id).filter(Boolean).map(String))
  );
  const agentMap = new Map<string, AgentSummary>();
  if (agentIds.length > 0) {
    const aPlace = agentIds.map(() => '?').join(',');
    const agents = (db
      .prepare(
        `SELECT a.id, a.user_id, a.agency_name, a.license_number, a.specialization,
                a.experience_years, a.rating, a.reviews_count, a.total_sales,
                a.languages, a.verified, a.featured,
                p.full_name, u.email, p.phone, p.whatsapp, p.avatar_url, p.bio
         FROM agents a
         JOIN users u ON u.id = a.user_id
         LEFT JOIN profiles p ON p.user_id = a.user_id
         WHERE a.id IN (${aPlace})`
      )
      .all(...agentIds) as unknown as AgentSummary[]).map((r) => ({ ...r }));
    for (const a of agents) agentMap.set(a.id, a);
  }

  const favSet = new Set<string>();
  if (userId) {
    const favs = db
      .prepare(
        `SELECT property_id FROM favorites
         WHERE user_id = ? AND property_id IN (${placeholders})`
      )
      .all(userId, ...ids);
    for (const f of favs) favSet.add(String(f.property_id));
  }

  const imgMap = new Map<string, PropertyImage[]>();
  for (const img of images) {
    const list = imgMap.get(img.property_id) || [];
    list.push(img);
    imgMap.set(img.property_id, list);
  }

  const amMap = new Map<string, PropertyAmenity[]>();
  for (const am of amenities) {
    const list = amMap.get(am.property_id) || [];
    list.push(am);
    amMap.set(am.property_id, list);
  }

  return rows.map((row) => {
    const id = String(row.id);
    const agentId = row.agent_id ? String(row.agent_id) : null;
    const raw = { ...row } as unknown as PropertyItem;
    return toPlain({
      ...raw,
      images: imgMap.get(id) || [],
      amenities: amMap.get(id) || [],
      agent: agentId ? agentMap.get(agentId) || null : null,
      nearby_places: parseNearbyPlaces(String(row.nearby_places_json || '[]')),
      is_favorited: userId ? favSet.has(id) : false,
    });
  });
}

export function queryProperties(params: PropertyFilterParams) {
  const db = getDb();
  const where: string[] = [];
  const args: Array<string | number | null> = [];

  if (params.status) {
    if (params.status !== 'all') {
      where.push('p.status = ?');
      args.push(params.status);
    }
  } else {
    where.push("p.status = 'active'");
  }

  if (params.listing_type && (params.listing_type === 'buy' || params.listing_type === 'rent')) {
    where.push('p.listing_type = ?');
    args.push(params.listing_type);
  }

  if (params.property_type && params.property_type !== 'all') {
    where.push('p.property_type = ?');
    args.push(params.property_type);
  }

  if (params.city && params.city.trim()) {
    where.push('(LOWER(p.city) LIKE ? OR LOWER(p.locality) LIKE ? OR LOWER(p.state) LIKE ?)');
    const like = `%${params.city.trim().toLowerCase()}%`;
    args.push(like, like, like);
  }

  if (params.q && params.q.trim()) {
    const tokens = params.q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 1)
      .slice(0, 6);
    for (const token of tokens) {
      const like = `%${token}%`;
      where.push(
        '(LOWER(p.title) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(p.city) LIKE ? OR LOWER(p.locality) LIKE ? OR LOWER(p.address) LIKE ? OR LOWER(p.property_type) LIKE ?)'
      );
      args.push(like, like, like, like, like, like);
    }
  }

  if (typeof params.min_price === 'number' && !Number.isNaN(params.min_price) && params.min_price > 0) {
    where.push('p.price >= ?');
    args.push(params.min_price);
  }

  if (typeof params.max_price === 'number' && !Number.isNaN(params.max_price) && params.max_price > 0) {
    where.push('p.price <= ?');
    args.push(params.max_price);
  }

  if (typeof params.bedrooms === 'number' && !Number.isNaN(params.bedrooms) && params.bedrooms > 0) {
    where.push('p.bedrooms >= ?');
    args.push(params.bedrooms);
  }

  if (typeof params.bathrooms === 'number' && !Number.isNaN(params.bathrooms) && params.bathrooms > 0) {
    where.push('p.bathrooms >= ?');
    args.push(params.bathrooms);
  }

  if (typeof params.min_area === 'number' && !Number.isNaN(params.min_area) && params.min_area > 0) {
    where.push('p.area_sqft >= ?');
    args.push(params.min_area);
  }

  if (typeof params.max_area === 'number' && !Number.isNaN(params.max_area) && params.max_area > 0) {
    where.push('p.area_sqft <= ?');
    args.push(params.max_area);
  }

  if (params.furnishing && params.furnishing !== 'all') {
    where.push('p.furnishing = ?');
    args.push(params.furnishing);
  }

  if (params.verified) {
    where.push('p.verified = 1');
  }

  if (params.featured) {
    where.push('p.featured = 1');
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

  let orderBy = 'p.created_at DESC';
  switch (params.sort) {
    case 'price_asc':
      orderBy = 'p.price ASC';
      break;
    case 'price_desc':
      orderBy = 'p.price DESC';
      break;
    case 'area_desc':
      orderBy = 'p.area_sqft DESC';
      break;
    case 'views_desc':
      orderBy = 'p.views_count DESC';
      break;
    case 'featured':
      orderBy = 'p.featured DESC, p.verified DESC, p.created_at DESC';
      break;
    case 'newest':
    default:
      orderBy = 'p.created_at DESC';
      break;
  }

  const limit = Math.min(Math.max(params.limit || 12, 1), 60);
  const page = Math.max(params.page || 1, 1);
  const offset = (page - 1) * limit;

  const countRow = db
    .prepare(`SELECT COUNT(*) AS total FROM properties p ${whereSql}`)
    .get(...args);
  const total = Number(countRow?.total || 0);

  const rows = db
    .prepare(`SELECT p.* FROM properties p ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...args, limit, offset);

  return {
    items: hydrateProperties(rows, params.userId),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function getPropertyBySlugOrId(identifier: string, userId?: string | null): PropertyItem | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM properties WHERE slug = ? OR id = ? LIMIT 1')
    .get(identifier, identifier);
  if (!row) return null;
  const hydrated = hydrateProperties([row], userId);
  return hydrated[0] || null;
}

export function getSimilarProperties(property: PropertyItem, userId?: string | null, limit = 3): PropertyItem[] {
  const db = getDb();
  const minP = property.price * 0.55;
  const maxP = property.price * 1.65;
  const rows = db
    .prepare(
      `SELECT *,
        (CASE WHEN city = ? THEN 3 ELSE 0 END) +
        (CASE WHEN property_type = ? THEN 3 ELSE 0 END) +
        (CASE WHEN listing_type = ? THEN 2 ELSE 0 END) +
        (CASE WHEN price BETWEEN ? AND ? THEN 2 ELSE 0 END) AS sim_score
       FROM properties
       WHERE id != ? AND status = 'active'
       ORDER BY sim_score DESC, featured DESC, views_count DESC
       LIMIT ?`
    )
    .all(
      property.city,
      property.property_type,
      property.listing_type,
      minP,
      maxP,
      property.id,
      limit
    );
  return hydrateProperties(rows, userId);
}

export function getPropertiesByIds(ids: string[], userId?: string | null): PropertyItem[] {
  if (ids.length === 0) return [];
  const db = getDb();
  const placeholders = ids.map(() => '?').join(',');
  const rows = db
    .prepare(`SELECT * FROM properties WHERE id IN (${placeholders})`)
    .all(...ids);
  const items = hydrateProperties(rows, userId);
  const order = new Map(ids.map((id, i) => [id, i]));
  return items.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
}

export function getPopularLocations() {
  const db = getDb();
  return (db
    .prepare(
      `SELECT p.city, p.state, COUNT(*) AS count, ROUND(AVG(p.price)) AS avg_price,
              (SELECT pi.url FROM property_images pi
               JOIN properties p2 ON p2.id = pi.property_id
               WHERE p2.city = p.city AND p2.status = 'active'
               ORDER BY p2.featured DESC, pi.is_primary DESC
               LIMIT 1) AS image_url
       FROM properties p
       WHERE p.status = 'active'
       GROUP BY p.city, p.state
       ORDER BY count DESC, avg_price DESC
       LIMIT 6`
    )
    .all() as unknown as Array<{
    city: string;
    state: string;
    count: number;
    avg_price: number;
    image_url: string;
  }>).map((r) => ({ ...r }));
}

export function getFeaturedAgents(limit = 4): AgentSummary[] {
  const db = getDb();
  return (db
    .prepare(
      `SELECT a.id, a.user_id, a.agency_name, a.license_number, a.specialization,
              a.experience_years, a.rating, a.reviews_count, a.total_sales,
              a.languages, a.verified, a.featured,
              p.full_name, u.email, p.phone, p.whatsapp, p.avatar_url, p.bio
       FROM agents a
       JOIN users u ON u.id = a.user_id
       LEFT JOIN profiles p ON p.user_id = a.user_id
       WHERE u.is_active = 1
       ORDER BY a.featured DESC, a.rating DESC, a.total_sales DESC
       LIMIT ?`
    )
    .all(limit) as unknown as AgentSummary[]).map((r) => ({ ...r }));
}

export function getAiRecommendations(options: {
  userId?: string | null;
  budget?: number;
  listing_type?: string;
  city?: string;
  bedrooms?: number;
  limit?: number;
}): PropertyItem[] {
  const db = getDb();
  let preferredCities: string[] = [];
  let preferredTypes: string[] = [];
  let avgPrice = options.budget || 0;

  if (options.userId) {
    const history = db
      .prepare(
        `SELECT p.city, p.property_type, p.price
         FROM property_views v
         JOIN properties p ON p.id = v.property_id
         WHERE v.user_id = ?
         ORDER BY v.viewed_at DESC
         LIMIT 10`
      )
      .all(options.userId) as unknown as Array<{
      city: string;
      property_type: string;
      price: number;
    }>;
    const favs = db
      .prepare(
        `SELECT p.city, p.property_type, p.price
         FROM favorites f
         JOIN properties p ON p.id = f.property_id
         WHERE f.user_id = ?`
      )
      .all(options.userId) as unknown as Array<{
      city: string;
      property_type: string;
      price: number;
    }>;
    const combined = [...favs, ...history];
    if (combined.length > 0) {
      preferredCities = Array.from(new Set(combined.map((c) => c.city)));
      preferredTypes = Array.from(new Set(combined.map((c) => c.property_type)));
      if (!avgPrice) {
        avgPrice = combined.reduce((sum, item) => sum + Number(item.price), 0) / combined.length;
      }
    }
  }

  if (options.city) preferredCities = [options.city, ...preferredCities];

  const rows = db.prepare(`SELECT * FROM properties WHERE status = 'active'`).all();
  const hydrated = hydrateProperties(rows, options.userId);

  const scored = hydrated.map((item) => {
    let score = 62;
    if (item.verified) score += 8;
    if (item.featured) score += 6;
    if (options.listing_type && item.listing_type === options.listing_type) score += 8;
    if (preferredCities.some((c) => item.city.toLowerCase().includes(c.toLowerCase()))) score += 10;
    if (preferredTypes.includes(item.property_type)) score += 7;
    if (options.bedrooms && item.bedrooms >= options.bedrooms) score += 6;
    if (avgPrice > 0) {
      const ratio = Math.abs(item.price - avgPrice) / avgPrice;
      if (ratio <= 0.2) score += 12;
      else if (ratio <= 0.45) score += 6;
      else if (ratio > 0.9) score -= 12;
    }
    return {
      ...item,
      match_score: Math.min(99, Math.max(55, Math.round(score))),
    };
  });

  scored.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
  return scored.slice(0, options.limit || 6);
}
