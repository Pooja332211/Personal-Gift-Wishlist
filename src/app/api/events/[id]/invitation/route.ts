import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb, getOrCreateInvitation } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const event = db.prepare('SELECT * FROM events WHERE id = ? AND user_id = ?').get(params.id, user.id) as any;
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const result = getOrCreateInvitation(db, params.id);
    if (!result) {
      return NextResponse.json({ error: 'Failed to load invitation' }, { status: 500 });
    }

    return NextResponse.json({
      event,
      ...result,
    });
  } catch (error: any) {
    console.error('Error fetching invitation:', error);
    return NextResponse.json({ error: 'Failed to fetch invitation' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const event = db.prepare('SELECT * FROM events WHERE id = ? AND user_id = ?').get(params.id, user.id) as any;
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const body = await req.json();
    const {
      template_id,
      celebrated_name,
      headline,
      invitation_message,
      cover_photo,
      cover_video_url,
      theme_palette,
      font_style,
      show_story,
      show_gallery,
      show_video,
      show_details,
      show_rsvp,
      show_wishlist,
      show_memories,
      video_title,
      video_url,
      venue_name,
      venue_address,
      venue_map_url,
      dress_code,
      schedule_json,
      parking_info,
      special_instructions,
      contact_info,
      rsvp_deadline,
      is_published,
      stories,
      photos,
    } = body;

    const now = new Date().toISOString();

    // Ensure invitation exists
    let inv = db.prepare('SELECT id FROM invitation_pages WHERE event_id = ?').get(params.id) as any;
    const invId = inv ? inv.id : 'inv_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    db.exec('BEGIN IMMEDIATE');
    try {
      if (inv) {
        db.prepare(`
          UPDATE invitation_pages
          SET
            template_id = COALESCE(?, template_id),
            celebrated_name = COALESCE(?, celebrated_name),
            headline = COALESCE(?, headline),
            invitation_message = COALESCE(?, invitation_message),
            cover_photo = COALESCE(?, cover_photo),
            cover_video_url = COALESCE(?, cover_video_url),
            theme_palette = COALESCE(?, theme_palette),
            font_style = COALESCE(?, font_style),
            show_story = COALESCE(?, show_story),
            show_gallery = COALESCE(?, show_gallery),
            show_video = COALESCE(?, show_video),
            show_details = COALESCE(?, show_details),
            show_rsvp = COALESCE(?, show_rsvp),
            show_wishlist = COALESCE(?, show_wishlist),
            show_memories = COALESCE(?, show_memories),
            video_title = COALESCE(?, video_title),
            video_url = COALESCE(?, video_url),
            venue_name = COALESCE(?, venue_name),
            venue_address = COALESCE(?, venue_address),
            venue_map_url = COALESCE(?, venue_map_url),
            dress_code = COALESCE(?, dress_code),
            schedule_json = COALESCE(?, schedule_json),
            parking_info = COALESCE(?, parking_info),
            special_instructions = COALESCE(?, special_instructions),
            contact_info = COALESCE(?, contact_info),
            rsvp_deadline = COALESCE(?, rsvp_deadline),
            is_published = COALESCE(?, is_published),
            updated_at = ?
          WHERE id = ?
        `).run(
          template_id || null,
          celebrated_name !== undefined ? celebrated_name : null,
          headline !== undefined ? headline : null,
          invitation_message !== undefined ? invitation_message : null,
          cover_photo || null,
          cover_video_url || null,
          theme_palette || null,
          font_style || null,
          show_story !== undefined ? (show_story ? 1 : 0) : null,
          show_gallery !== undefined ? (show_gallery ? 1 : 0) : null,
          show_video !== undefined ? (show_video ? 1 : 0) : null,
          show_details !== undefined ? (show_details ? 1 : 0) : null,
          show_rsvp !== undefined ? (show_rsvp ? 1 : 0) : null,
          show_wishlist !== undefined ? (show_wishlist ? 1 : 0) : null,
          show_memories !== undefined ? (show_memories ? 1 : 0) : null,
          video_title !== undefined ? video_title : null,
          video_url !== undefined ? video_url : null,
          venue_name !== undefined ? venue_name : null,
          venue_address !== undefined ? venue_address : null,
          venue_map_url !== undefined ? venue_map_url : null,
          dress_code !== undefined ? dress_code : null,
          schedule_json !== undefined ? schedule_json : null,
          parking_info !== undefined ? parking_info : null,
          special_instructions !== undefined ? special_instructions : null,
          contact_info !== undefined ? contact_info : null,
          rsvp_deadline !== undefined ? rsvp_deadline : null,
          is_published !== undefined ? (is_published ? 1 : 0) : null,
          now,
          invId
        );
      } else {
        db.prepare(`
          INSERT INTO invitation_pages (
            id, event_id, template_id, celebrated_name, headline, invitation_message,
            cover_photo, cover_video_url, theme_palette, font_style,
            show_story, show_gallery, show_video, show_details, show_rsvp, show_wishlist, show_memories,
            video_title, video_url, venue_name, venue_address, venue_map_url,
            dress_code, schedule_json, parking_info, special_instructions, contact_info,
            rsvp_deadline, is_published, created_at, updated_at
          ) VALUES (
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?,
            ?, ?, ?, ?
          )
        `).run(
          invId,
          params.id,
          template_id || 'floral_romantic',
          celebrated_name || event.title,
          headline || `You're invited to ${event.title}!`,
          invitation_message || event.description || '',
          cover_photo || event.cover_image,
          cover_video_url || null,
          theme_palette || 'floral_blush',
          font_style || 'serif_editorial',
          show_story !== undefined ? (show_story ? 1 : 0) : 1,
          show_gallery !== undefined ? (show_gallery ? 1 : 0) : 1,
          show_video !== undefined ? (show_video ? 1 : 0) : 0,
          show_details !== undefined ? (show_details ? 1 : 0) : 1,
          show_rsvp !== undefined ? (show_rsvp ? 1 : 0) : 1,
          show_wishlist !== undefined ? (show_wishlist ? 1 : 0) : 1,
          show_memories !== undefined ? (show_memories ? 1 : 0) : 1,
          video_title || null,
          video_url || null,
          venue_name || event.location,
          venue_address || event.location,
          venue_map_url || null,
          dress_code || 'Floral / Festive Casual',
          schedule_json || null,
          parking_info || null,
          special_instructions || null,
          contact_info || null,
          rsvp_deadline || null,
          is_published !== undefined ? (is_published ? 1 : 0) : 1,
          now,
          now
        );
      }

      // If stories array is provided, replace stories
      if (Array.isArray(stories)) {
        db.prepare('DELETE FROM invitation_stories WHERE invitation_id = ?').run(invId);
        const insertStory = db.prepare(`
          INSERT INTO invitation_stories (id, invitation_id, event_id, year_or_date, title, description, photo_url, sort_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stories.forEach((s, idx) => {
          if (s.title && s.title.trim()) {
            insertStory.run(
              s.id || 'story_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
              invId,
              params.id,
              s.year_or_date || s.yearOrDate || 'Milestone',
              s.title.trim(),
              s.description ? s.description.trim() : null,
              s.photo_url || s.photoUrl || null,
              idx + 1,
              now
            );
          }
        });
      }

      // If photos array is provided, replace photos
      if (Array.isArray(photos)) {
        db.prepare('DELETE FROM invitation_photos WHERE invitation_id = ?').run(invId);
        const insertPhoto = db.prepare(`
          INSERT INTO invitation_photos (id, invitation_id, event_id, photo_url, caption, sort_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        photos.forEach((p, idx) => {
          if (p.photo_url || p.photoUrl) {
            insertPhoto.run(
              p.id || 'inv_photo_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
              invId,
              params.id,
              p.photo_url || p.photoUrl,
              p.caption ? p.caption.trim() : null,
              idx + 1,
              now
            );
          }
        });
      }

      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    const updatedResult = getOrCreateInvitation(db, params.id);
    return NextResponse.json({ success: true, ...updatedResult });
  } catch (error: any) {
    console.error('Error updating invitation:', error);
    return NextResponse.json({ error: 'Failed to save invitation settings' }, { status: 500 });
  }
}
