import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { item_ids } = await req.json();
    if (!Array.isArray(item_ids)) {
      return NextResponse.json({ error: 'item_ids must be an array' }, { status: 400 });
    }

    const db = getDb();
    const updateStmt = db.prepare('UPDATE wishlist_items SET sort_order = ? WHERE id = ? AND user_id = ?');

    db.exec('BEGIN IMMEDIATE');
    try {
      item_ids.forEach((id: string, index: number) => {
        updateStmt.run(index + 1, id, user.id);
      });
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }

    return NextResponse.json({ success: true, message: 'Reordered successfully' });
  } catch (error: any) {
    console.error('Reorder error:', error);
    return NextResponse.json({ error: 'Failed to reorder items' }, { status: 500 });
  }
}
