import { NextRequest, NextResponse } from 'next/server';
import { getDb, getOrCreateInvitation } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const db = getDb();

    // Find event
    const event = db.prepare(`
      SELECT 
        e.*,
        u.name as owner_name, u.avatar_url as owner_avatar
      FROM events e
      JOIN users u ON u.id = e.user_id
      WHERE e.slug = ? AND e.is_archived = 0
    `).get(params.slug) as any;

    if (!event) {
      return NextResponse.json({ error: 'Celebration invitation not found' }, { status: 404 });
    }

    const invData = getOrCreateInvitation(db, event.id);
    if (!invData) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }

    // Wishlist items if enabled
    let wishlistItems: any[] = [];
    if (invData.invitation.show_wishlist) {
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

      const defaultCurrency = event.currency || 'USD';
      wishlistItems = items.map((item) => ({
        ...item,
        currency: item.currency || defaultCurrency,
        is_reserved: (item.quantity_reserved || 0) >= (item.quantity_desired || 1),
        remaining: Math.max(0, (item.quantity_desired || 1) - (item.quantity_reserved || 0)),
      }));
    }

    // Connected memory album if enabled
    let memoryAlbum: any = null;
    if (invData.invitation.show_memories) {
      memoryAlbum = db.prepare(`
        SELECT id, title, cover_image, share_token,
          (SELECT COUNT(*) FROM memories WHERE album_id = memory_albums.id) as total_memories
        FROM memory_albums
        WHERE event_id = ? AND privacy != 'private'
        LIMIT 1
      `).get(event.id);
    }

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
        currency: event.currency || 'USD',
        owner_name: event.owner_name,
        owner_avatar: event.owner_avatar,
      },
      invitation: invData.invitation,
      stories: invData.stories,
      photos: invData.photos,
      wishlistItems,
      memoryAlbum,
      rsvpStats: invData.rsvpStats,
    });
  } catch (error: any) {
    console.error('Error loading public invitation:', error);
    return NextResponse.json({ error: 'Failed to load invitation' }, { status: 500 });
  }
}
