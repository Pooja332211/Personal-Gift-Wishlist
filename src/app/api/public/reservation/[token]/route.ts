import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  const { token } = params;
  const db = getDb();

  const reservation = db.prepare(`
    SELECT 
      r.id, r.item_id, r.event_id, r.guest_name, r.guest_email,
      r.personal_message, r.status, r.reserved_at,
      w.title as item_title, w.image_url as item_image, w.price, w.currency,
      e.title as event_title, e.slug as event_slug
    FROM gift_reservations r
    JOIN wishlist_items w ON w.id = r.item_id
    JOIN events e ON e.id = r.event_id
    WHERE r.cancellation_token = ?
  `).get(token) as any;

  if (!reservation) {
    return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
  }

  return NextResponse.json({ reservation });
}

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  const { token } = params;
  const db = getDb();

  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action || 'cancel'; // 'cancel' or 'purchased'

    const reservation = db.prepare(`
      SELECT id, item_id, status FROM gift_reservations WHERE cancellation_token = ?
    `).get(token) as any;

    if (!reservation) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
    }

    const now = new Date().toISOString();

    if (action === 'cancel') {
      if (reservation.status === 'cancelled') {
        return NextResponse.json({ message: 'Reservation is already cancelled' });
      }

      db.exec('BEGIN IMMEDIATE');
      try {
        db.prepare(`
          UPDATE gift_reservations 
          SET status = 'cancelled', cancelled_at = ?
          WHERE id = ?
        `).run(now, reservation.id);

        db.prepare(`
          UPDATE wishlist_items 
          SET quantity_reserved = MAX(0, quantity_reserved - 1), updated_at = ?
          WHERE id = ?
        `).run(now, reservation.item_id);

        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      return NextResponse.json({
        success: true,
        message: 'Your reservation has been cancelled. The gift is now available for other guests ♡',
      });
    }

    if (action === 'purchased') {
      db.prepare(`
        UPDATE gift_reservations 
        SET status = 'purchased'
        WHERE id = ?
      `).run(reservation.id);

      return NextResponse.json({
        success: true,
        message: 'Thank you! Marked as purchased.',
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Reservation action error:', error);
    return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { token: string } }) {
  const { token } = params;
  const db = getDb();

  try {
    const reservation = db.prepare(`
      SELECT id, item_id, status FROM gift_reservations WHERE cancellation_token = ?
    `).get(token) as any;

    if (!reservation) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
    }

    if (reservation.status === 'cancelled') {
      return NextResponse.json({ success: true, message: 'Reservation is already cancelled' });
    }

    const now = new Date().toISOString();

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(`
        UPDATE gift_reservations 
        SET status = 'cancelled', cancelled_at = ?
        WHERE id = ?
      `).run(now, reservation.id);

      db.prepare(`
        UPDATE wishlist_items 
        SET quantity_reserved = MAX(0, quantity_reserved - 1), updated_at = ?
        WHERE id = ?
      `).run(now, reservation.item_id);

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return NextResponse.json({
      success: true,
      message: 'Your reservation has been cancelled. The gift is now available for other guests ♡',
    });
  } catch (error: any) {
    console.error('Reservation DELETE error:', error);
    return NextResponse.json({ error: 'Failed to cancel reservation' }, { status: 500 });
  }
}
