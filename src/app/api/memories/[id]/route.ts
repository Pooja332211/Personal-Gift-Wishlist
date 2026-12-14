import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getDb } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    const db = getDb();

    // Fetch memory and its parent album
    const memory = db.prepare(`
      SELECT m.*, a.user_id as album_owner_id
      FROM memories m
      JOIN memory_albums a ON m.album_id = a.id
      WHERE m.id = ?
    `).get(params.id) as any;

    if (!memory) {
      return NextResponse.json({ error: 'Memory not found' }, { status: 404 });
    }

    const isAlbumOwner = user && user.id === memory.album_owner_id;
    const isUploader = user && memory.user_id && user.id === memory.user_id;

    // Allow toggling favorite by any viewer/contributor, but editing caption/date requires uploader or owner
    const body = await req.json();
    const { caption, is_favorite, taken_at, time_of_day } = body;

    const now = new Date().toISOString();

    if (caption !== undefined || taken_at !== undefined || time_of_day !== undefined) {
      if (!isAlbumOwner && !isUploader) {
        return NextResponse.json(
          { error: 'You can only edit details for memories you uploaded.' },
          { status: 403 }
        );
      }
    }

    db.prepare(`
      UPDATE memories
      SET 
        caption = COALESCE(?, caption),
        is_favorite = COALESCE(?, is_favorite),
        taken_at = COALESCE(?, taken_at),
        time_of_day = COALESCE(?, time_of_day),
        updated_at = ?
      WHERE id = ?
    `).run(
      caption !== undefined ? (caption ? caption.trim() : null) : null,
      is_favorite !== undefined ? (is_favorite ? 1 : 0) : null,
      taken_at || null,
      time_of_day || null,
      now,
      memory.id
    );

    const updated = db.prepare('SELECT * FROM memories WHERE id = ?').get(memory.id);
    return NextResponse.json({ memory: updated });
  } catch (error: any) {
    console.error('Error updating memory:', error);
    return NextResponse.json({ error: 'Failed to update memory' }, { status: 500 });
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

    const db = getDb();

    // Fetch memory and its parent album
    const memory = db.prepare(`
      SELECT m.*, a.user_id as album_owner_id
      FROM memories m
      JOIN memory_albums a ON m.album_id = a.id
      WHERE m.id = ?
    `).get(params.id) as any;

    if (!memory) {
      return NextResponse.json({ error: 'Memory not found' }, { status: 404 });
    }

    const isAlbumOwner = user.id === memory.album_owner_id;
    const isUploader = memory.user_id && user.id === memory.user_id;

    if (!isAlbumOwner && !isUploader) {
      return NextResponse.json(
        { error: 'Only the album owner or the person who uploaded this photo can delete it.' },
        { status: 403 }
      );
    }

    // Attempt to delete file from disk if local upload
    if (memory.file_url && memory.file_url.startsWith('/uploads/memories/')) {
      const diskPath = path.join(process.cwd(), 'public', memory.file_url);
      if (fs.existsSync(diskPath)) {
        try {
          fs.unlinkSync(diskPath);
        } catch (e) {
          console.warn('Could not delete disk file:', e);
        }
      }
    }

    db.prepare('DELETE FROM memories WHERE id = ?').run(memory.id);

    return NextResponse.json({ success: true, message: 'Memory deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting memory:', error);
    return NextResponse.json({ error: 'Failed to delete memory' }, { status: 500 });
  }
}
