import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAlbumAccess, groupMemoriesTimeline } from '@/lib/memories';

export async function GET(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const access = getAlbumAccess(params.token, null, params.token, params.token);

    if (!access || !access.canView) {
      return NextResponse.json({ error: 'Album not found, expired, or private.' }, { status: 404 });
    }

    const db = getDb();
    const memories = db.prepare(`
      SELECT 
        m.id, m.album_id, m.contributor_name, m.file_url, m.file_type, m.mime_type,
        m.caption, m.taken_at, m.time_of_day, m.is_favorite, m.created_at
      FROM memories m
      WHERE m.album_id = ?
      ORDER BY m.taken_at DESC, m.created_at DESC
    `).all(access.album.id) as any[];

    const timeline = groupMemoriesTimeline(memories);

    const totalPhotos = memories.filter((m) => m.file_type === 'photo').length;
    const totalVideos = memories.filter((m) => m.file_type === 'video').length;

    return NextResponse.json({
      album: {
        id: access.album.id,
        title: access.album.title,
        description: access.album.description,
        cover_image: access.album.cover_image,
        album_type: access.album.album_type,
        album_date: access.album.album_date,
        share_token: access.album.share_token,
        allow_guest_uploads: access.album.allow_guest_uploads,
        allow_downloads: access.album.allow_downloads,
        event_title: access.album.event_title,
        event_slug: access.album.event_slug,
        owner_name: access.album.owner_name,
        total_memories: memories.length,
        total_photos: totalPhotos,
        total_videos: totalVideos,
      },
      canUpload: access.canUpload,
      timeline,
      memories,
    });
  } catch (error: any) {
    console.error('Error fetching public memory album:', error);
    return NextResponse.json({ error: 'Failed to load album' }, { status: 500 });
  }
}
