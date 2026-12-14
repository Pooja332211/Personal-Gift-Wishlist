import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const event = db.prepare('SELECT id, title, slug, event_date FROM events WHERE id = ? AND user_id = ?').get(params.id, user.id) as any;
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const rsvps = db.prepare(`
      SELECT * FROM event_rsvps
      WHERE event_id = ?
      ORDER BY created_at DESC
    `).all(params.id) as any[];

    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_responses,
        SUM(CASE WHEN status = 'attending' THEN guest_count ELSE 0 END) as total_attending,
        SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) as total_declined
      FROM event_rsvps WHERE event_id = ?
    `).get(params.id) as any;

    return NextResponse.json({
      event,
      rsvps,
      stats: {
        totalResponses: stats?.total_responses || 0,
        totalAttending: stats?.total_attending || 0,
        totalDeclined: stats?.total_declined || 0,
      },
    });
  } catch (error: any) {
    console.error('Error fetching RSVPs:', error);
    return NextResponse.json({ error: 'Failed to fetch RSVPs' }, { status: 500 });
  }
}
