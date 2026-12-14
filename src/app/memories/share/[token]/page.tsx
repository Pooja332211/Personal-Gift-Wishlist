'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Camera, Calendar, Image as ImageIcon, Video, Heart, Play, ArrowLeft, CheckCircle2, Sparkles, Share2 } from 'lucide-react';
import { FlowerIcon, FloralDivider } from '@/components/FloralDecorations';
import MemoryUploadModal from '@/components/MemoryUploadModal';
import MemoryLightbox from '@/components/MemoryLightbox';

export default function PublicMemorySharePage() {
  const params = useParams();
  const token = params?.token as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchPublicAlbum = async () => {
    try {
      const res = await fetch(`/api/public/memories/${token}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Album not found or private.');
      }
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || 'Could not load album.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchPublicAlbum();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <FlowerIcon className="w-8 h-8 text-floral-dusty animate-spin" />
          <p className="font-serif text-lg font-bold">Opening family celebration album...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text p-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-floral-rose/30 text-center space-y-4 shadow-delicate">
          <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto">
            <FlowerIcon className="w-6 h-6 text-floral-dusty" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-floral-text">
            Album Not Available
          </h2>
          <p className="text-sm text-floral-text/80">
            {error || 'This album may have expired, or its sharing link was updated by the family.'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-floral-berry text-white font-bold text-sm shadow-delicate"
          >
            <span>Return to Giftwish Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const { album, canUpload, memories } = data;

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-20">
      {/* Top Brand Banner */}
      <header className="sticky top-0 z-40 bg-floral-ivory/95 backdrop-blur-md border-b border-floral-petal/80 shadow-delicate">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-floral-petal border border-floral-rose/30 flex items-center justify-center text-floral-berry shadow-delicate">
              <FlowerIcon className="w-5 h-5 text-floral-dusty" />
            </div>
            <span className="font-serif text-xl font-bold text-floral-text">Giftwish</span>
          </div>

          <div className="text-xs font-bold text-floral-dusty flex items-center gap-1.5">
            <span>Shared Family Album</span>
            <span className="text-floral-rose">✿</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        {/* Welcome Notice for Family */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-floral-petal/70 via-floral-ivory to-floral-peach/40 border border-floral-rose/30 shadow-delicate mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-serif text-lg font-bold text-floral-text">
              Welcome to {album.owner_name ? `${album.owner_name}'s` : 'the family'} celebration album! 🌸
            </p>
            <p className="text-xs text-floral-text/80">
              Did you take photos or videos during this special day? Tap the button below to add them directly from your phone!
            </p>
          </div>

          {canUpload && (
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="px-6 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white font-bold text-base shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2 flex-shrink-0"
            >
              <Camera className="w-5 h-5" />
              <span>Add your photos 📸</span>
            </button>
          )}
        </div>

        {/* Album Header Banner */}
        <div className="rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate mb-8">
          <div className="relative aspect-[21/9] min-h-[200px] max-h-[340px] w-full overflow-hidden bg-taupe-100">
            <img
              src={album.cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
              alt={album.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/40 to-transparent" />

            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-floral-ivory/95 backdrop-blur-md text-xs font-bold text-floral-berry uppercase">
              {album.album_type.replace(/_/g, ' ')}
            </div>

            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-semibold text-white flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-floral-petal" />
              <span>{album.album_date || 'Celebration Memories'}</span>
            </div>

            <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold drop-shadow-md">
                {album.title}
              </h1>
              {album.description && (
                <p className="text-sm sm:text-base text-white/90 drop-shadow line-clamp-2">
                  {album.description}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 bg-floral-ivory flex items-center justify-between border-t border-floral-petal text-xs font-bold text-floral-dusty">
            <div className="flex items-center gap-3">
              <span>{album.total_photos || 0} Photos</span>
              {album.total_videos > 0 && <span>• {album.total_videos} Videos</span>}
            </div>

            {canUpload && (
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="text-floral-berry font-bold hover:underline flex items-center gap-1"
              >
                <Camera className="w-4 h-4" />
                <span>Upload more photos</span>
              </button>
            )}
          </div>
        </div>

        {/* Memories Gallery */}
        {memories.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-floral-rose/40 max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto">
              <Camera className="w-7 h-7 text-floral-dusty" />
            </div>
            <h3 className="font-serif text-xl font-bold text-floral-text">
              Be the first to add photos!
            </h3>
            <p className="text-xs text-floral-text/70">
              Tap the button below to upload pictures from your phone gallery or camera.
            </p>
            {canUpload && (
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="px-6 py-3 rounded-full bg-floral-berry text-white font-bold text-sm shadow-soft"
              >
                Add Your Photos 📸
              </button>
            )}
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {memories.map((m: any, idx: number) => (
              <div
                key={m.id}
                className="break-inside-avoid rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate hover:shadow-soft transition-all group relative cursor-pointer"
                onClick={() => setLightboxIndex(idx)}
              >
                <div className="relative overflow-hidden bg-taupe-100">
                  {m.file_type === 'video' ? (
                    <div className="relative aspect-[4/3] bg-ink-950 flex items-center justify-center">
                      <video src={m.file_url} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-ink-950/30 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-floral-berry/90 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-4 h-4 ml-0.5 fill-white" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={m.file_url}
                      alt={m.caption || 'Celebration Memory'}
                      className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="p-3.5 space-y-1 bg-white">
                  {m.caption && (
                    <p className="font-serif text-xs font-semibold text-floral-text line-clamp-2">
                      "{m.caption}"
                    </p>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-floral-dusty pt-0.5 font-medium">
                    <span className="font-bold text-floral-text truncate max-w-[140px]">
                      {m.contributor_name}
                    </span>
                    <span>
                      {new Date(m.taken_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal: Upload Memories */}
        <MemoryUploadModal
          albumId={album.id}
          albumTitle={album.title}
          shareToken={album.share_token}
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onUploadSuccess={() => {
            fetchPublicAlbum();
            setIsUploadOpen(false);
          }}
        />

        {/* Lightbox */}
        {lightboxIndex !== null && (
          <MemoryLightbox
            memories={memories}
            currentIndex={lightboxIndex}
            isOpen={lightboxIndex !== null}
            onClose={() => setLightboxIndex(null)}
            onNavigate={(newIdx) => setLightboxIndex(newIdx)}
          />
        )}
      </div>
    </div>
  );
}
