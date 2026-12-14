import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getAlbumAccess } from '@/lib/memories';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; contribId: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const access = getAlbumAccess(params.id, user);
    if (!access || access.role !== 'owner') {
      return NextResponse.json({ error: 'Only the album owner can remove contributors.' }, { status: 403 });
    }

    const db = getDb();
    db.prepare('DELETE FROM album_contributors WHERE id = ? AND album_id = ?').run(
      params.contribId,
      access.album.id
    );

    return NextResponse.json({ success: true, message: 'Contributor removed' });
  } catch (error: any) {
    console.error('Error removing contributor:', error);
    return NextResponse.json({ error: 'Failed to remove contributor' }, { status: 500 });
  }
}
