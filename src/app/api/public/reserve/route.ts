import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { item_id, guest_name, guest_email, personal_message } = await req.json();

    if (!item_id) {
      return NextResponse.json({ error: 'Gift item ID is required' }, { status: 400 });
    }

    const db = getDb();
    const cancellationToken = crypto.randomUUID();
    const reservationId = 'res_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const now = new Date().toISOString();

    let giftTitle = '';

    // Atomic transaction to guarantee no race conditions or duplicate reservations
    db.exec('BEGIN IMMEDIATE');
    try {
      // Re-fetch item with fresh lock
      const item = db.prepare(`
        SELECT id, event_id, title, quantity_desired, quantity_reserved 
        FROM wishlist_items 
        WHERE id = ?
      `).get(item_id) as any;

      if (!item) {
        db.exec('ROLLBACK');
        return NextResponse.json({ error: 'Gift item not found' }, { status: 404 });
      }

      const desired = item.quantity_desired || 1;
      const current = item.quantity_reserved || 0;

      // Strict duplicate prevention check
      if (current >= desired) {
        db.exec('ROLLBACK');
        return NextResponse.json(
          { error: 'This gift was just reserved by another guest. Please choose another wonderful gift!' },
          { status: 409 }
        );
      }

      giftTitle = item.title;

      // 1. Insert reservation record
      db.prepare(`
        INSERT INTO gift_reservations (
          id, item_id, event_id, guest_name, guest_email, personal_message,
          cancellation_token, status, reserved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'reserved', ?)
      `).run(
        reservationId,
        item.id,
        item.event_id,
        guest_name?.trim() || null,
        guest_email?.trim() || null,
        personal_message?.trim() || null,
        cancellationToken,
        now
      );

      // 2. Increment reserved count atomically
      db.prepare(`
        UPDATE wishlist_items 
        SET quantity_reserved = quantity_reserved + 1, updated_at = ?
        WHERE id = ?
      `).run(now, item.id);

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      console.error('Reservation transaction error:', err);
      return NextResponse.json({ error: 'Failed to complete reservation. Please try again.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you! This gift is now reserved by you. Other guests will no longer see it as available.',
      cancellation_token: cancellationToken,
      gift_title: giftTitle,
      reserved_at: now,
    });
  } catch (error: any) {
    console.error('Reserve API error:', error);
    return NextResponse.json({ error: 'Invalid reservation request' }, { status: 400 });
  }
}
