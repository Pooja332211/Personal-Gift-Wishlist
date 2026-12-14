'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Camera, Share2, Download, Play, Plus, Users, Calendar, Image as ImageIcon, Video, Heart, Clock, Sparkles, Lock, Globe, Trash2, ArrowLeft, Filter, CheckCircle2 } from 'lucide-react';
import ElderBreadcrumb from '@/components/ElderBreadcrumb';
import { FlowerIcon, FloralDivider } from '@/components/FloralDecorations';
import MemoryUploadModal from '@/components/MemoryUploadModal';
import MemoryLightbox from '@/components/MemoryLightbox';
import ShareAlbumModal from '@/components/ShareAlbumModal';

export default function AlbumDetailPage() {
  const params = useParams();
  const router = useRouter();
  const albumId = params?.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'photo' | 'video' | 'favorite'>('all');
  const [selectedContributor, setSelectedContributor] = useState<string>('all');

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchAlbum = async () => {
    try {
      const res = await fetch(`/api/memories/albums/${albumId}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to load album');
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
    if (albumId) fetchAlbum();
  }, [albumId]);

  const handleToggleFavorite = async (memoryId: string, currentFav: boolean) => {
    try {
      // Optimistic update
      setData((prev: any) => {
        if (!prev) return prev;
        const updatedMemories = prev.memories.map((m: any) =>
          m.id === memoryId ? { ...m, is_favorite: currentFav ? 0 : 1 } : m
        );
        return { ...prev, memories: updatedMemories };
      });

      await fetch(`/api/memories/${memoryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_favorite: !currentFav }),
      });
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleDeleteMemory = async (memoryId: string) => {
    try {
      const res = await fetch(`/api/memories/${memoryId}`, { method: 'DELETE' });
      if (res.ok) {
        setLightboxIndex(null);
        fetchAlbum();
      }
    } catch (err) {
      console.error('Error deleting memory:', err);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!window.confirm('Are you sure you want to delete this album and all its memories? This cannot be undone.')) {
      return;
    }
    try {
      const res = await fetch(`/api/memories/albums/${albumId}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/dashboard/memories');
      }
    } catch (err) {
      console.error('Error deleting album:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <FlowerIcon className="w-8 h-8 text-floral-dusty animate-spin" />
          <p className="font-serif text-lg font-bold">Opening family memories album...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text p-6">
        <div className="max-w-xl mx-auto py-16 text-center space-y-4">
          <p className="font-serif text-2xl font-bold text-red-700">Notice</p>
          <p className="text-floral-text/80">{error || 'Album not found.'}</p>
          <Link
            href="/dashboard/memories"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-floral-berry text-white font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Memories</span>
          </Link>
        </div>
      </div>
    );
  }

  const { album, role, canUpload, canEdit, canDelete, memories, contributors } = data;

  // Filter memories
  const filteredMemories = memories.filter((m: any) => {
    if (filterType === 'photo' && m.file_type !== 'photo') return false;
    if (filterType === 'video' && m.file_type !== 'video') return false;
    if (filterType === 'favorite' && !m.is_favorite) return false;
    if (selectedContributor !== 'all' && m.contributor_name !== selectedContributor) return false;
    return true;
  });

  // Extract unique contributors
  const contributorNames: string[] = Array.from(new Set(memories.map((m: any) => m.contributor_name as string)));

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Elder-Friendly Breadcrumbs */}
        <ElderBreadcrumb
          items={[
            { label: 'Memories', href: '/dashboard/memories' },
            { label: album.title },
          ]}
          backHref="/dashboard/memories"
          backLabel="Back to Memories"
        />

        {/* Album Hero Banner */}
        <div className="rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate mb-8">
          <div className="relative aspect-[21/9] min-h-[220px] max-h-[380px] w-full overflow-hidden bg-taupe-100">
            <img
              src={album.cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
              alt={album.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/40 to-transparent" />

            {/* Badges on Banner */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-floral-ivory/95 backdrop-blur-md text-xs font-bold text-floral-berry shadow-delicate uppercase tracking-wider">
                {album.album_type.replace(/_/g, ' ')}
              </span>

              {album.event_title && (
                <Link
                  href={`/dashboard/events/${album.event_id}/wishlist`}
                  className="px-3.5 py-1.5 rounded-full bg-floral-petal/90 backdrop-blur-md text-xs font-bold text-floral-text hover:bg-floral-rose/30 transition-colors shadow-delicate flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-floral-berry" />
                  <span>Linked to {album.event_title}</span>
                </Link>
              )}
            </div>

            {/* Date badge */}
            <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-xs font-semibold text-white flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-floral-petal" />
              <span>{album.album_date || 'Ongoing Celebration'}</span>
            </div>

            {/* Title & Description at Bottom */}
            <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold drop-shadow-md">
                {album.title}
              </h1>
              {album.description && (
                <p className="text-sm sm:text-base text-white/90 max-w-2xl drop-shadow line-clamp-2">
                  {album.description}
                </p>
              )}
            </div>
          </div>

          {/* Action Bar & Stats Strip */}
          <div className="p-4 sm:p-6 bg-floral-ivory/80 flex flex-wrap items-center justify-between gap-4 border-t border-floral-petal/80">
            {/* Stats */}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-bold text-floral-dusty">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-floral-rose/30 text-floral-text shadow-delicate">
                <ImageIcon className="w-4 h-4 text-floral-berry" />
                {album.total_photos || 0} Photos
              </span>
              {album.total_videos > 0 && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-floral-rose/30 text-floral-text shadow-delicate">
                  <Video className="w-4 h-4 text-floral-berry" />
                  {album.total_videos} Videos
                </span>
              )}
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-floral-rose/30 text-floral-text shadow-delicate">
                <Users className="w-4 h-4 text-floral-dusty" />
                {album.total_contributors || 1} Family Contributor{album.total_contributors === 1 ? '' : 's'}
              </span>
            </div>

            {/* Action Buttons (Elder-Friendly Unmissable Buttons) */}
            <div className="flex flex-wrap items-center gap-3">
              {canUpload && (
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(true)}
                  className="px-6 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white text-base font-bold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                >
                  <Camera className="w-5 h-5 text-white" />
                  <span>Add your photos & videos 📸</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsShareOpen(true)}
                className="px-5 py-3 rounded-full bg-white text-floral-text border-2 border-floral-rose/40 font-bold text-sm shadow-delicate hover:bg-floral-petal transition-all flex items-center gap-2"
              >
                <Share2 className="w-4 h-4 text-floral-dusty" />
                <span>Share with Family</span>
              </button>

              {memories.length > 0 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  className="px-4 py-3 rounded-full bg-floral-petal text-floral-berry border border-floral-rose/30 font-bold text-sm shadow-delicate hover:bg-floral-rose/30 transition-all flex items-center gap-1.5"
                  title="Watch fullscreen slideshow"
                >
                  <Play className="w-4 h-4" />
                  <span>Slideshow</span>
                </button>
              )}

              {canDelete && (
                <button
                  type="button"
                  onClick={handleDeleteAlbum}
                  className="p-3 rounded-full bg-white text-floral-text/40 hover:text-red-600 hover:bg-red-50 border border-floral-rose/30 transition-colors"
                  title="Delete Album"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-3 rounded-2xl bg-white border border-floral-rose/20 shadow-delicate">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                filterType === 'all'
                  ? 'bg-floral-berry text-white'
                  : 'bg-floral-petal/40 text-floral-text hover:bg-floral-petal'
              }`}
            >
              All Memories ({memories.length})
            </button>
            <button
              onClick={() => setFilterType('photo')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                filterType === 'photo'
                  ? 'bg-floral-berry text-white'
                  : 'bg-floral-petal/40 text-floral-text hover:bg-floral-petal'
              }`}
            >
              Photos Only ({album.total_photos || 0})
            </button>
            {album.total_videos > 0 && (
              <button
                onClick={() => setFilterType('video')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterType === 'video'
                    ? 'bg-floral-berry text-white'
                    : 'bg-floral-petal/40 text-floral-text hover:bg-floral-petal'
                }`}
              >
                Videos Only ({album.total_videos})
              </button>
            )}
            <button
              onClick={() => setFilterType('favorite')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                filterType === 'favorite'
                  ? 'bg-floral-berry text-white'
                  : 'bg-floral-petal/40 text-floral-text hover:bg-floral-petal'
              }`}
            >
              Favorites ♡
            </button>
          </div>

          {/* Contributor filter */}
          {contributorNames.length > 1 && (
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-floral-dusty">Contributor:</span>
              <select
                value={selectedContributor}
                onChange={(e) => setSelectedContributor(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-xs font-bold focus:outline-none focus:ring-1 focus:ring-floral-berry"
              >
                <option value="all">Everyone ({memories.length})</option>
                {contributorNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Scrapbook Memories Masonry Timeline */}
        {filteredMemories.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white/70 rounded-3xl border border-dashed border-floral-rose/40 max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto shadow-delicate">
              <Camera className="w-8 h-8 text-floral-dusty" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-floral-text">
              No Memories in This View
            </h3>
            <p className="text-sm text-floral-text/80">
              {memories.length === 0
                ? 'Be the first to add photos or videos to this family album!'
                : 'No memories match your active filter. Try viewing all memories.'}
            </p>
            {canUpload && memories.length === 0 && (
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-floral-berry text-white font-bold text-sm shadow-soft hover:bg-floral-dusty transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>Add First Photo 📸</span>
              </button>
            )}
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredMemories.map((m: any, idx: number) => {
              const memoryGlobalIdx = memories.findIndex((item: any) => item.id === m.id);

              return (
                <div
                  key={m.id}
                  className="break-inside-avoid rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate hover:shadow-soft-lg transition-all group relative cursor-pointer"
                  onClick={() => setLightboxIndex(memoryGlobalIdx >= 0 ? memoryGlobalIdx : 0)}
                >
                  {/* Media (Photo or Video preview) */}
                  <div className="relative overflow-hidden bg-taupe-100">
                    {m.file_type === 'video' ? (
                      <div className="relative aspect-[4/3] bg-ink-950 flex items-center justify-center">
                        <video src={m.file_url} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-ink-950/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <div className="w-12 h-12 rounded-full bg-floral-berry/90 text-white flex items-center justify-center shadow-lg">
                            <Play className="w-5 h-5 ml-0.5 fill-white" />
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

                    {/* Favorite Heart Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(m.id, Boolean(m.is_favorite));
                      }}
                      className="absolute top-3 right-3 p-2 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white transition-all transform active:scale-90"
                      title="Favorite"
                      aria-label="Favorite"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          m.is_favorite ? 'text-floral-rose fill-floral-rose' : 'text-white'
                        }`}
                      />
                    </button>

                    {/* Time of Day badge */}
                    {m.time_of_day && (
                      <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-[10px] font-semibold text-floral-butter uppercase">
                        {m.time_of_day}
                      </div>
                    )}
                  </div>

                  {/* Caption & Contributor Info */}
                  <div className="p-4 space-y-2 bg-white">
                    {m.caption && (
                      <p className="font-serif text-sm font-semibold text-floral-text line-clamp-2">
                        "{m.caption}"
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs text-floral-dusty pt-1">
                      <span className="font-bold text-floral-text flex items-center gap-1 truncate max-w-[150px]">
                        <span className="w-2 h-2 rounded-full bg-floral-botanical" />
                        {m.contributor_name}
                      </span>

                      <span className="text-[11px]">
                        {new Date(m.taken_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Upload Memories */}
        <MemoryUploadModal
          albumId={album.id}
          albumTitle={album.title}
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onUploadSuccess={() => {
            fetchAlbum();
            setIsUploadOpen(false);
          }}
        />

        {/* Modal: Share Album / WhatsApp / QR */}
        <ShareAlbumModal
          albumId={album.id}
          albumTitle={album.title}
          shareToken={album.share_token}
          privacy={album.privacy}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          contributors={contributors}
          isOwner={role === 'owner'}
          onRefreshContributors={fetchAlbum}
        />

        {/* Lightbox / Fullscreen Slideshow */}
        {lightboxIndex !== null && (
          <MemoryLightbox
            memories={memories}
            currentIndex={lightboxIndex}
            isOpen={lightboxIndex !== null}
            onClose={() => setLightboxIndex(null)}
            onNavigate={(newIdx) => setLightboxIndex(newIdx)}
            onToggleFavorite={handleToggleFavorite}
            onDeleteMemory={handleDeleteMemory}
            canDeleteCurrent={role === 'owner'}
          />
        )}
      </div>
    </div>
  );
}
