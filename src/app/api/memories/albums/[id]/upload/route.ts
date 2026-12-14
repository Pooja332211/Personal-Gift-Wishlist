import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { getDb, getTimeOfDay } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getAlbumAccess } from '@/lib/memories';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

const MAX_PHOTO_SIZE = 15 * 1024 * 1024; // 15MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    const searchParams = req.nextUrl.searchParams;
    const inviteToken = searchParams.get('token') || searchParams.get('invite_token');
    const shareToken = searchParams.get('share_token');

    const access = getAlbumAccess(params.id, user, inviteToken, shareToken);
    if (!access || !access.canUpload) {
      return NextResponse.json(
        { error: 'You do not have permission to upload to this album.' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const singleFile = formData.get('file') as File | null;
    const allFiles = files.length > 0 ? files : singleFile ? [singleFile] : [];

    if (allFiles.length === 0) {
      return NextResponse.json({ error: 'No files provided for upload.' }, { status: 400 });
    }

    const contributorName =
      (formData.get('contributor_name') as string) ||
      (user ? user.name : 'Family Contributor');
    const contributorEmail =
      (formData.get('contributor_email') as string) ||
      (user ? user.email : null);
    const captionsRaw = formData.get('captions') as string | null;
    let captionsMap: { [filenameOrIndex: string]: string } = {};
    if (captionsRaw) {
      try {
        captionsMap = JSON.parse(captionsRaw);
      } catch {
        // fallback
      }
    }
    const generalCaption = formData.get('caption') as string | null;

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'memories');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const db = getDb();
    const uploadedMemories: any[] = [];
    const errors: string[] = [];
    const now = new Date().toISOString();

    const insertStmt = db.prepare(`
      INSERT INTO memories (
        id, album_id, user_id, contributor_name, contributor_email,
        file_url, file_type, mime_type, file_size, caption,
        taken_at, time_of_day, is_favorite, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `);

    for (let i = 0; i < allFiles.length; i++) {
      const file = allFiles[i];

      // Validate file type
      const isVideo = file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov)$/i);
      const isPhoto = file.type.startsWith('image/') || file.name.match(/\.(jpg|jpeg|png|webp|gif|heic)$/i);

      if (!isPhoto && !isVideo) {
        errors.push(`File "${file.name}" is not a supported photo or video format.`);
        continue;
      }

      // Validate size
      const maxAllowed = isVideo ? MAX_VIDEO_SIZE : MAX_PHOTO_SIZE;
      if (file.size > maxAllowed) {
        errors.push(`File "${file.name}" exceeds the ${isVideo ? '50MB' : '15MB'} size limit.`);
        continue;
      }

      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const ext = path.extname(file.name) || (isVideo ? '.mp4' : '.jpg');
        const fileName = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}${ext}`;
        const filePath = path.join(uploadsDir, fileName);

        fs.writeFileSync(filePath, buffer);

        const fileUrl = `/uploads/memories/${fileName}`;
        const memoryId = 'mem_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
        const fileType = isVideo ? 'video' : 'photo';
        const mimeType = file.type || (isVideo ? 'video/mp4' : 'image/jpeg');

        const caption =
          captionsMap[file.name] ||
          captionsMap[String(i)] ||
          generalCaption ||
          null;

        const takenAt = now;
        const timeOfDay = getTimeOfDay(takenAt);

        insertStmt.run(
          memoryId,
          access.album.id,
          user ? user.id : null,
          contributorName.trim(),
          contributorEmail ? contributorEmail.trim() : null,
          fileUrl,
          fileType,
          mimeType,
          file.size,
          caption ? caption.trim() : null,
          takenAt,
          timeOfDay,
          now,
          now
        );

        uploadedMemories.push({
          id: memoryId,
          album_id: access.album.id,
          file_url: fileUrl,
          file_type: fileType,
          contributor_name: contributorName.trim(),
          caption,
          taken_at: takenAt,
          time_of_day: timeOfDay,
        });
      } catch (fileErr: any) {
        console.error(`Error saving file ${file.name}:`, fileErr);
        errors.push(`Failed to save "${file.name}": ${fileErr.message || 'Storage error'}`);
      }
    }

    // If album had no cover or default cover, update cover with the first uploaded photo
    if (uploadedMemories.length > 0) {
      const firstPhoto = uploadedMemories.find((m) => m.file_type === 'photo');
      if (firstPhoto && (!access.album.cover_image || access.album.cover_image.includes('unsplash'))) {
        db.prepare('UPDATE memory_albums SET cover_image = ?, updated_at = ? WHERE id = ?')
          .run(firstPhoto.file_url, now, access.album.id);
      }
    }

    return NextResponse.json({
      success: uploadedMemories.length > 0,
      uploadedCount: uploadedMemories.length,
      memories: uploadedMemories,
      errors: errors.length > 0 ? errors : undefined,
      message: uploadedMemories.length > 0
        ? `Your memories have been added! ♡ (${uploadedMemories.length} file${uploadedMemories.length > 1 ? 's' : ''})`
        : 'No files could be uploaded.',
    });
  } catch (error: any) {
    console.error('Memory upload error:', error);
    return NextResponse.json({ error: 'Failed to upload memories' }, { status: 500 });
  }
}
