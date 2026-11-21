import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();

  // 1. User events
  const events = db.prepare(`
    SELECT 
      e.*,
      COUNT(w.id) as total_items,
      SUM(CASE WHEN w.quantity_reserved >= w.quantity_desired THEN 1 ELSE 0 END) as fully_reserved_items,
      SUM(w.quantity_reserved) as total_reserved_count,
      SUM(w.quantity_desired) as total_desired_count
    FROM events e
    LEFT JOIN wishlist_items w ON w.event_id = e.id
    WHERE e.user_id = ?
    GROUP BY e.id
    ORDER BY e.event_date ASC
  `).all(user.id);

  // 2. Recent wishes across all user's events
  const recentWishes = db.prepare(`
    SELECT 
      w.*,
      e.title as event_title,
      e.slug as event_slug,
      e.event_type as event_type
    FROM wishlist_items w
    JOIN events e ON w.event_id = e.id
    WHERE e.user_id = ?
    ORDER BY w.created_at DESC
    LIMIT 8
  `).all(user.id);

  // 3. Bucket list preview
  const bucketList = db.prepare(`
    SELECT * FROM bucket_list_items
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 4
  `).all(user.id);

  const bucketTotal = db.prepare(`
    SELECT COUNT(*) as count FROM bucket_list_items WHERE user_id = ?
  `).get(user.id) as { count: number };

  return NextResponse.json({
    user,
    events,
    recentWishes,
    bucketList,
    bucketTotal: bucketTotal?.count || 0,
  });
}
