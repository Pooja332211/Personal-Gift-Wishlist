import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const db = getDb();

  const existing = db.prepare('SELECT id, user_id FROM wishlist_items WHERE id = ?').get(id) as any;
  if (!existing || existing.user_id !== user.id) {
    return NextResponse.json({ error: 'Item not found or unauthorized' }, { status: 404 });
  }

  try {
    const data = await req.json();
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE wishlist_items
      SET title = COALESCE(?, title),
          image_url = ?,
          product_url = ?,
          brand = ?,
          description = ?,
          price = ?,
          currency = COALESCE(?, currency),
          min_budget = ?,
          max_budget = ?,
          category = COALESCE(?, category),
          color_preference = ?,
          size_preference = ?,
          model_spec = ?,
          scent_or_flavor = ?,
          personal_notes = ?,
          priority = COALESCE(?, priority),
          quantity_desired = COALESCE(?, quantity_desired),
          deadline = ?,
          updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      data.title ? data.title.trim() : null,
      data.image_url || null,
      data.product_url || null,
      data.brand?.trim() || null,
      data.description?.trim() || null,
      data.price !== undefined && data.price !== '' ? parseFloat(data.price) : null,
      data.currency || 'USD',
      data.min_budget !== undefined && data.min_budget !== '' ? parseFloat(data.min_budget) : null,
      data.max_budget !== undefined && data.max_budget !== '' ? parseFloat(data.max_budget) : null,
      data.category || null,
      data.color_preference?.trim() || null,
      data.size_preference?.trim() || null,
      data.model_spec?.trim() || null,
      data.scent_or_flavor?.trim() || null,
      data.personal_notes?.trim() || null,
      data.priority || null,
      data.quantity_desired ? parseInt(data.quantity_desired, 10) : null,
      data.deadline || null,
      now,
      id,
      user.id
    );

    const updated = db.prepare('SELECT * FROM wishlist_items WHERE id = ?').get(id);
    return NextResponse.json({ success: true, item: updated });
  } catch (error: any) {
    console.error('Update wishlist item error:', error);
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const db = getDb();

  const existing = db.prepare('SELECT id, user_id FROM wishlist_items WHERE id = ?').get(id) as any;
  if (!existing || existing.user_id !== user.id) {
    return NextResponse.json({ error: 'Item not found or unauthorized' }, { status: 404 });
  }

  db.prepare('DELETE FROM wishlist_items WHERE id = ? AND user_id = ?').run(id, user.id);
  return NextResponse.json({ success: true, message: 'Item deleted' });
}
