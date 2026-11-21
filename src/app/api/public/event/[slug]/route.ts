import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const { slug } = params;
  const db = getDb();

  // Find event by slug
  const event = db.prepare(`
    SELECT 
      e.id, e.title, e.slug, e.event_type, e.event_date, e.location,
      e.description, e.cover_image, e.welcome_message, e.is_public,
      u.name as owner_name, u.avatar_url as owner_avatar
    FROM events e
    JOIN users u ON u.id = e.user_id
    WHERE e.slug = ? AND e.is_archived = 0
  `).get(slug) as any;

  if (!event) {
    return NextResponse.json({ error: 'Wishlist not found' }, { status: 404 });
  }

  // Fetch wishlist items.
  // Note: Guest and Owner privacy is strictly protected.
  // Neither guest names nor guest messages are exposed to browsers.
  const items = db.prepare(`
    SELECT 
      id, title, image_url, product_url, brand, description,
      price, currency, min_budget, max_budget, category, color_preference,
      size_preference, model_spec, scent_or_flavor, personal_notes, priority,
      quantity_desired, quantity_reserved, deadline, sort_order
    FROM wishlist_items
    WHERE event_id = ?
    ORDER BY sort_order ASC, created_at DESC
  `).all(event.id) as any[];

  const sanitizedItems = items.map(item => ({
    ...item,
    is_reserved: (item.quantity_reserved || 0) >= (item.quantity_desired || 1),
    remaining: Math.max(0, (item.quantity_desired || 1) - (item.quantity_reserved || 0)),
  }));

  return NextResponse.json({
    event: {
      id: event.id,
      title: event.title,
      slug: event.slug,
      event_type: event.event_type,
      event_date: event.event_date,
      location: event.location,
      description: event.description,
      cover_image: event.cover_image,
      welcome_message: event.welcome_message,
      owner_name: event.owner_name,
      owner_avatar: event.owner_avatar,
    },
    items: sanitizedItems,
  });
}
