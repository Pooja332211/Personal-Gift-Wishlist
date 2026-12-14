import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const { slug } = params;
  const db = getDb();

  // Find event by slug
  const event = db.prepare(`
    SELECT 
      e.id, e.title, e.slug, e.event_type, e.event_date, e.location,
      e.description, e.cover_image, e.welcome_message, e.currency as event_currency, e.is_public,
      u.name as owner_name, u.avatar_url as owner_avatar, u.currency as owner_currency
    FROM events e
    JOIN users u ON u.id = e.user_id
    WHERE e.slug = ? AND e.is_archived = 0
  `).get(slug) as any;

  if (!event) {
    return NextResponse.json({ error: 'Wishlist not found' }, { status: 404 });
  }

  // Fetch wishlist items
  // Strict Owner and Guest privacy: no guest names, emails, or personal surprise messages returned!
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

  const defaultCurrency = event.event_currency || event.owner_currency || 'USD';

  const sanitizedItems = items.map(item => ({
    ...item,
    currency: item.currency || defaultCurrency,
    is_reserved: (item.quantity_reserved || 0) >= (item.quantity_desired || 1),
    remaining: Math.max(0, (item.quantity_desired || 1) - (item.quantity_reserved || 0)),
  }));

  const memoryAlbum = db.prepare(`
    SELECT id, title, cover_image, share_token, allow_guest_uploads,
      (SELECT COUNT(*) FROM memories WHERE album_id = memory_albums.id) as total_memories
    FROM memory_albums
    WHERE event_id = ? AND privacy != 'private'
    LIMIT 1
  `).get(event.id);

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
      currency: defaultCurrency,
      owner_name: event.owner_name,
      owner_avatar: event.owner_avatar,
    },
    items: sanitizedItems,
    memoryAlbum: memoryAlbum || null,
  });
}
