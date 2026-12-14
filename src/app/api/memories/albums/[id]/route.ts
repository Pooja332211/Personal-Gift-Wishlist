import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getAlbumAccess, groupMemoriesTimeline } from '@/lib/memories';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    const searchParams = req.nextUrl.searchParams;
    const inviteToken = searchParams.get('invite_token') || searchParams.get('token');
    const shareToken = searchParams.get('share_token');

    const access = getAlbumAccess(params.id, user, inviteToken, shareToken);

    if (!access || !access.canView) {
      if (access && access.album && access.album.privacy === 'private') {
        return NextResponse.json({ error: 'This album is private to the owner.' }, { status: 403 });
      }
      return NextResponse.json({ error: 'Album not found or access denied.' }, { status: 404 });
    }

    const db = getDb();

    // Fetch memories
    const memories = db.prepare(`
      SELECT 
        m.*,
        u.avatar_url as contributor_avatar
      FROM memories m
      LEFT JOIN users u ON m.user_id = u.id
      WHERE m.album_id = ?
      ORDER BY m.taken_at DESC, m.created_at DESC
    `).all(access.album.id) as any[];

    // Fetch contributors
    const contributors = db.prepare(`
      SELECT 
        ac.id, ac.album_id, ac.user_id, ac.name, ac.email, ac.role, ac.status, ac.created_at,
        u.avatar_url
      FROM album_contributors ac
      LEFT JOIN users u ON ac.user_id = u.id
      WHERE ac.album_id = ?
      ORDER BY ac.created_at ASC
    `).all(access.album.id) as any[];

    const timeline = groupMemoriesTimeline(memories);

    // Compute stats
    const totalPhotos = memories.filter((m) => m.file_type === 'photo').length;
    const totalVideos = memories.filter((m) => m.file_type === 'video').length;

    return NextResponse.json({
      album: {
        ...access.album,
        total_memories: memories.length,
        total_photos: totalPhotos,
        total_videos: totalVideos,
        total_contributors: contributors.length,
      },
      role: access.role,
      canUpload: access.canUpload,
      canEdit: access.canEdit,
      canDelete: access.canDelete,
      isGuest: access.isGuest,
      memories,
      timeline,
      contributors,
    });
  } catch (error: any) {
    console.error('Error fetching album detail:', error);
    return NextResponse.json({ error: 'Failed to fetch album' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const access = getAlbumAccess(params.id, user);
    if (!access || access.role !== 'owner') {
      return NextResponse.json({ error: 'Only the album owner can edit this album.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      description,
      album_type,
      album_date,
      cover_image,
      privacy,
      allow_guest_uploads,
      allow_downloads,
      event_id,
    } = body;

    const db = getDb();
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE memory_albums
      SET 
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        album_type = COALESCE(?, album_type),
        album_date = COALESCE(?, album_date),
        cover_image = COALESCE(?, cover_image),
        privacy = COALESCE(?, privacy),
        allow_guest_uploads = COALESCE(?, allow_guest_uploads),
        allow_downloads = COALESCE(?, allow_downloads),
        event_id = CASE WHEN ? IS NOT NULL THEN ? ELSE event_id END,
        updated_at = ?
      WHERE id = ?
    `).run(
      title ? title.trim() : null,
      description !== undefined ? description : null,
      album_type || null,
      album_date || null,
      cover_image || null,
      privacy || null,
      allow_guest_uploads !== undefined ? (allow_guest_uploads ? 1 : 0) : null,
      allow_downloads !== undefined ? (allow_downloads ? 1 : 0) : null,
      event_id !== undefined ? (event_id || null) : null,
      event_id !== undefined ? (event_id || null) : null,
      now,
      access.album.id
    );

    const updated = db.prepare('SELECT * FROM memory_albums WHERE id = ?').get(access.album.id);
    return NextResponse.json({ album: updated });
  } catch (error: any) {
    console.error('Error updating album:', error);
    return NextResponse.json({ error: 'Failed to update album' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const access = getAlbumAccess(params.id, user);
    if (!access || access.role !== 'owner') {
      return NextResponse.json({ error: 'Only the album owner can delete this album.' }, { status: 403 });
    }

    const db = getDb();
    db.prepare('DELETE FROM memory_albums WHERE id = ?').run(access.album.id);

    return NextResponse.json({ success: true, message: 'Album deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting album:', error);
    return NextResponse.json({ error: 'Failed to delete album' }, { status: 500 });
  }
}
