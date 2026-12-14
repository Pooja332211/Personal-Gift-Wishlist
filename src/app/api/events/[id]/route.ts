import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const db = getDb();
  const event = db.prepare('SELECT * FROM events WHERE id = ? AND user_id = ?').get(id, user.id);

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  const memoryAlbum = db.prepare(`
    SELECT id, title, cover_image, share_token,
      (SELECT COUNT(*) FROM memories WHERE album_id = memory_albums.id) as total_memories
    FROM memory_albums
    WHERE event_id = ?
    LIMIT 1
  `).get(id);

  return NextResponse.json({ event, memoryAlbum: memoryAlbum || null });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM events WHERE id = ? AND user_id = ?').get(id, user.id) as any;

  if (!existing) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  try {
    const data = await req.json();
    const { title, event_type, event_date, location, description, cover_image, welcome_message, currency, is_public, is_archived } = data;

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE events
      SET title = COALESCE(?, title),
          event_type = COALESCE(?, event_type),
          event_date = COALESCE(?, event_date),
          location = ?,
          description = ?,
          cover_image = COALESCE(?, cover_image),
          welcome_message = COALESCE(?, welcome_message),
          currency = COALESCE(?, currency),
          is_public = COALESCE(?, is_public),
          is_archived = COALESCE(?, is_archived),
          updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      title ? title.trim() : null,
      event_type || null,
      event_date || null,
      location !== undefined ? location?.trim() : existing.location,
      description !== undefined ? description?.trim() : existing.description,
      cover_image || null,
      welcome_message || null,
      currency || null,
      is_public !== undefined ? (is_public ? 1 : 0) : null,
      is_archived !== undefined ? (is_archived ? 1 : 0) : null,
      now,
      id,
      user.id
    );

    const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    return NextResponse.json({ success: true, event: updated });
  } catch (error: any) {
    console.error('Update event error:', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const db = getDb();

  const existing = db.prepare('SELECT id FROM events WHERE id = ? AND user_id = ?').get(id, user.id);
  if (!existing) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  db.prepare('DELETE FROM events WHERE id = ? AND user_id = ?').run(id, user.id);
  return NextResponse.json({ success: true, message: 'Event deleted' });
}
