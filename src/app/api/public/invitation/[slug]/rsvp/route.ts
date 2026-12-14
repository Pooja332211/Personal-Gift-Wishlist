import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const db = getDb();
    const event = db.prepare('SELECT id, title FROM events WHERE slug = ? AND is_archived = 0').get(params.slug) as any;
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const body = await req.json();
    const {
      guest_name,
      guest_email,
      status = 'attending',
      guest_count = 1,
      dietary_notes,
      message,
    } = body;

    if (!guest_name || typeof guest_name !== 'string' || !guest_name.trim()) {
      return NextResponse.json({ error: 'Please enter your name for the RSVP.' }, { status: 400 });
    }

    const count = Math.max(1, parseInt(guest_count) || 1);
    const rsvpId = 'rsvp_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO event_rsvps (
        id, event_id, guest_name, guest_email, status, guest_count, dietary_notes, message, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      rsvpId,
      event.id,
      guest_name.trim(),
      guest_email ? guest_email.trim() : null,
      status === 'declined' ? 'declined' : 'attending',
      status === 'declined' ? 0 : count,
      dietary_notes ? dietary_notes.trim() : null,
      message ? message.trim() : null,
      now
    );

    const isAttending = status !== 'declined';
    return NextResponse.json({
      success: true,
      message: isAttending
        ? `Thank you, ${guest_name.trim()}! We're so excited to celebrate together! ♡`
        : `Thank you for letting us know, ${guest_name.trim()}! You will be missed ♡`,
    });
  } catch (error: any) {
    console.error('Error saving RSVP:', error);
    return NextResponse.json({ error: 'Failed to submit RSVP' }, { status: 500 });
  }
}
