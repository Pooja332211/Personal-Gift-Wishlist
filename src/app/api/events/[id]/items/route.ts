import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: eventId } = params;
  const db = getDb();

  const event = db.prepare('SELECT id, user_id, currency FROM events WHERE id = ?').get(eventId) as any;
  if (!event || event.user_id !== user.id) {
    return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
  }

  // Notice: Owner privacy rule strictly followed here:
  // We return items and reservation count, but NO guest names, emails, or guest surprise messages!
  const items = db.prepare(`
    SELECT 
      id, event_id, user_id, title, image_url, product_url, brand, description,
      price, currency, min_budget, max_budget, category, color_preference,
      size_preference, model_spec, scent_or_flavor, personal_notes, priority,
      quantity_desired, quantity_reserved, deadline, sort_order, is_demo,
      created_at, updated_at
    FROM wishlist_items
    WHERE event_id = ?
    ORDER BY sort_order ASC, created_at DESC
  `).all(eventId);

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: eventId } = params;
  const db = getDb();

  const event = db.prepare('SELECT id, user_id, currency FROM events WHERE id = ?').get(eventId) as any;
  if (!event || event.user_id !== user.id) {
    return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
  }

  try {
    const data = await req.json();
    const {
      title,
      image_url,
      product_url,
      brand,
      description,
      price,
      currency,
      min_budget,
      max_budget,
      category,
      color_preference,
      size_preference,
      model_spec,
      scent_or_flavor,
      personal_notes,
      priority,
      quantity_desired,
      deadline,
    } = data;

    if (!title) {
      return NextResponse.json({ error: 'Gift name is required' }, { status: 400 });
    }

    const id = 'gift_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const now = new Date().toISOString();

    // Get max sort_order
    const maxOrderRow = db.prepare('SELECT MAX(sort_order) as m FROM wishlist_items WHERE event_id = ?').get(eventId) as any;
    const nextOrder = (maxOrderRow?.m ?? 0) + 1;

    db.prepare(`
      INSERT INTO wishlist_items (
        id, event_id, user_id, title, image_url, product_url, brand, description,
        price, currency, min_budget, max_budget, category, color_preference,
        size_preference, model_spec, scent_or_flavor, personal_notes, priority,
        quantity_desired, quantity_reserved, deadline, sort_order, is_demo,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, ?, ?
      )
    `).run(
      id,
      eventId,
      user.id,
      title.trim(),
      image_url || null,
      product_url || null,
      brand?.trim() || null,
      description?.trim() || null,
      price ? parseFloat(price) : null,
      currency || event.currency || user.currency || 'USD',
      min_budget ? parseFloat(min_budget) : null,
      max_budget ? parseFloat(max_budget) : null,
      category || 'Other',
      color_preference?.trim() || null,
      size_preference?.trim() || null,
      model_spec?.trim() || null,
      scent_or_flavor?.trim() || null,
      personal_notes?.trim() || null,
      priority || 'Would love',
      quantity_desired ? parseInt(quantity_desired, 10) : 1,
      deadline || null,
      nextOrder,
      now,
      now
    );

    const newItem = db.prepare('SELECT * FROM wishlist_items WHERE id = ?').get(id);
    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: any) {
    console.error('Create gift item error:', error);
    return NextResponse.json({ error: 'Failed to add gift item' }, { status: 500 });
  }
}
