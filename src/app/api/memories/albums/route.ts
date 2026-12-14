import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb, generateSecureToken, seedCelebrationMemories } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const db = getDb();

    // Query owned albums and albums where user is an active contributor
    const albums = db.prepare(`
      SELECT 
        a.*,
        e.title as event_title,
        e.slug as event_slug,
        u.name as owner_name,
        (SELECT COUNT(*) FROM memories m WHERE m.album_id = a.id) as total_memories,
        (SELECT COUNT(*) FROM memories m WHERE m.album_id = a.id AND m.file_type = 'photo') as total_photos,
        (SELECT COUNT(*) FROM memories m WHERE m.album_id = a.id AND m.file_type = 'video') as total_videos,
        (SELECT COUNT(*) FROM album_contributors ac WHERE ac.album_id = a.id) as total_contributors,
        CASE WHEN a.user_id = ? THEN 'owner' ELSE 'contributor' END as user_role
      FROM memory_albums a
      LEFT JOIN events e ON a.event_id = e.id
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.user_id = ? 
         OR a.id IN (SELECT album_id FROM album_contributors WHERE user_id = ? AND status = 'active')
      ORDER BY a.created_at DESC
    `).all(user.id, user.id, user.id) as any[];

    return NextResponse.json({ albums });
  } catch (error: any) {
    console.error('Error fetching memory albums:', error);
    return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      event_id,
      album_type = 'everyday',
      album_date,
      cover_image,
      privacy = 'private',
      allow_guest_uploads = 1,
      seed_demo = false,
    } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ error: 'Album name is required' }, { status: 400 });
    }

    const db = getDb();
    const albumId = 'album_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const shareToken = generateSecureToken('share');
    const now = new Date().toISOString();

    const finalCover = cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80';

    const insertAlbum = db.prepare(`
      INSERT INTO memory_albums (
        id, user_id, event_id, title, description, cover_image,
        album_type, album_date, privacy, share_token,
        allow_guest_uploads, allow_downloads, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    insertAlbum.run(
      albumId,
      user.id,
      event_id || null,
      title.trim(),
      description ? description.trim() : null,
      finalCover,
      album_type,
      album_date || now.split('T')[0],
      privacy,
      shareToken,
      allow_guest_uploads ? 1 : 0,
      now,
      now
    );

    // Add owner to contributors list
    const contribId = 'contrib_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    db.prepare(`
      INSERT INTO album_contributors (
        id, album_id, user_id, email, name, role, invite_token, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'owner', ?, 'active', ?, ?)
    `).run(
      contribId,
      albumId,
      user.id,
      user.email,
      user.name,
      generateSecureToken('inv'),
      now,
      now
    );

    // Optionally seed initial starter memories if requested
    if (seed_demo) {
      seedCelebrationMemories(db, albumId, user.id, title.trim());
    }

    const created = db.prepare(`
      SELECT a.*, e.title as event_title, e.slug as event_slug
      FROM memory_albums a
      LEFT JOIN events e ON a.event_id = e.id
      WHERE a.id = ?
    `).get(albumId);

    return NextResponse.json({ album: created }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating memory album:', error);
    return NextResponse.json({ error: 'Failed to create album' }, { status: 500 });
  }
}
