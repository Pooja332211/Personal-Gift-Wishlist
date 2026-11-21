import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .slice(0, 50);
}

export async function GET(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const events = db.prepare(`
    SELECT 
      e.*,
      COUNT(w.id) as total_items,
      SUM(CASE WHEN w.quantity_reserved >= w.quantity_desired THEN 1 ELSE 0 END) as fully_reserved_items,
      SUM(w.quantity_reserved) as total_reserved_count,
      SUM(w.quantity_desired) as total_desired_count
    FROM events e
    LEFT JOIN wishlist_items w ON w.event_id = e.id
    WHERE e.user_id = ?
    GROUP BY e.id
    ORDER BY e.event_date ASC
  `).all(user.id);

  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    const { title, event_type, event_date, location, description, cover_image, welcome_message, currency, is_public } = data;

    if (!title || !event_type || !event_date) {
      return NextResponse.json({ error: 'Title, event type, and date are required' }, { status: 400 });
    }

    const db = getDb();
    let baseSlug = slugify(title);
    if (!baseSlug) baseSlug = 'event';

    // Ensure unique slug
    let slug = baseSlug;
    let counter = 1;
    while (db.prepare('SELECT id FROM events WHERE slug = ?').get(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const id = 'evt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const now = new Date().toISOString();

    const defaultCover = cover_image || 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80';
    const defaultWelcome = welcome_message || `Thank you for celebrating with me! If you're thinking of getting me a gift, I've made a little wishlist of things I would genuinely love. Please choose whatever feels comfortable within your budget ♡`;
    const eventCurrency = currency || user.currency || 'USD';

    db.prepare(`
      INSERT INTO events (id, user_id, title, slug, event_type, event_date, location, description, cover_image, welcome_message, currency, is_public, is_archived, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      id,
      user.id,
      title.trim(),
      slug,
      event_type,
      event_date,
      location?.trim() || null,
      description?.trim() || null,
      defaultCover,
      defaultWelcome,
      eventCurrency,
      is_public !== undefined ? (is_public ? 1 : 0) : 1,
      now,
      now
    );

    const newEvent = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    return NextResponse.json({ success: true, event: newEvent }, { status: 201 });
  } catch (error: any) {
    console.error('Create event error:', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}
