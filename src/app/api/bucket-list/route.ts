import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const items = db.prepare(`
    SELECT * FROM bucket_list_items
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).all(user.id);

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    const { title, image_url, description, link, category, estimated_cost, currency, status } = data;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const db = getDb();
    const id = 'bucket_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO bucket_list_items (
        id, user_id, title, image_url, description, link, category, estimated_cost, currency, status, is_shared, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      id,
      user.id,
      title.trim(),
      image_url || null,
      description?.trim() || null,
      link?.trim() || null,
      category || 'Experiences',
      estimated_cost ? parseFloat(estimated_cost) : null,
      currency || 'USD',
      status || 'Dreaming about it',
      now,
      now
    );

    const newItem = db.prepare('SELECT * FROM bucket_list_items WHERE id = ?').get(id);
    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: any) {
    console.error('Create bucket list item error:', error);
    return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
  }
}
