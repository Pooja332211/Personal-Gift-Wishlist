import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb, seedInspirationGifts } from '@/lib/db';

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
    const currency = event.currency || user.currency || 'USD';
    seedInspirationGifts(db, event.id, user.id, currency);
    return NextResponse.json({ success: true, message: 'Inspiration gift templates added successfully' });
  } catch (err: any) {
    console.error('Seed templates error:', err);
    return NextResponse.json({ error: 'Failed to add gift templates' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: eventId } = params;
  const db = getDb();

  const event = db.prepare('SELECT id, user_id FROM events WHERE id = ?').get(eventId) as any;
  if (!event || event.user_id !== user.id) {
    return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
  }

  db.prepare('DELETE FROM wishlist_items WHERE event_id = ? AND user_id = ? AND is_demo = 1').run(eventId, user.id);
  return NextResponse.json({ success: true, message: 'Template gifts removed successfully' });
}
