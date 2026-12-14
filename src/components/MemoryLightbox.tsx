'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, Download, Trash2, Play, Pause, User, Calendar, Clock } from 'lucide-react';

export interface LightboxMemory {
  id: string;
  album_id: string;
  file_url: string;
  file_type: string;
  mime_type: string;
  caption?: string | null;
  contributor_name: string;
  taken_at: string;
  time_of_day?: string;
  is_favorite?: number;
  user_id?: string | null;
}

interface MemoryLightboxProps {
  memories: LightboxMemory[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
  onToggleFavorite?: (memoryId: string, currentFav: boolean) => void;
  onDeleteMemory?: (memoryId: string) => void;
  canDeleteCurrent?: boolean;
}

export default function MemoryLightbox({
  memories,
  currentIndex,
  isOpen,
  onClose,
  onNavigate,
  onToggleFavorite,
  onDeleteMemory,
  canDeleteCurrent = false,
}: MemoryLightboxProps) {
  const [isPlayingSlideshow, setIsPlayingSlideshow] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const current = memories[currentIndex] || null;

  // Key navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) onNavigate(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        if (currentIndex < memories.length - 1) onNavigate(currentIndex + 1);
      }
    },
    [isOpen, currentIndex, memories.length, onClose, onNavigate]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Slideshow timer
  useEffect(() => {
    let timer: any;
    if (isPlayingSlideshow && isOpen && memories.length > 1) {
      timer = setInterval(() => {
        onNavigate((currentIndex + 1) % memories.length);
      }, 4000);
    }
    return () => clearInterval(timer);
  }, [isPlayingSlideshow, isOpen, currentIndex, memories.length, onNavigate]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;
    if (diff > 50 && currentIndex > 0) {
      onNavigate(currentIndex - 1);
    } else if (diff < -50 && currentIndex < memories.length - 1) {
      onNavigate(currentIndex + 1);
    }
    touchStartX.current = null;
  };

  if (!isOpen || !current) return null;

  const dateObj = new Date(current.taken_at);
  const formattedDate = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  const timeLabel = current.time_of_day ? current.time_of_day.toUpperCase() : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-950/95 backdrop-blur-md flex flex-col justify-between text-white select-none animate-fade-in"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 py-4 bg-gradient-to-b from-ink-950/80 to-transparent z-20">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white/80 bg-white/10 px-3 py-1 rounded-full">
            {currentIndex + 1} of {memories.length}
          </span>
          <button
            onClick={() => setIsPlayingSlideshow(!isPlayingSlideshow)}
            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              isPlayingSlideshow
                ? 'bg-floral-berry text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
            title="Auto-advance slideshow"
          >
            {isPlayingSlideshow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingSlideshow ? 'Pause Slideshow' : 'Play Slideshow'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Favorite button */}
          {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(current.id, Boolean(current.is_favorite))}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Favorite"
              aria-label="Favorite"
            >
              <Heart
                className={`w-5 h-5 ${
                  current.is_favorite ? 'text-floral-rose fill-floral-rose' : 'text-white'
                }`}
              />
            </button>
          )}

          {/* Download button */}
          <a
            href={`/api/memories/download?memory_id=${current.id}`}
            download
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Download full quality"
            aria-label="Download"
          >
            <Download className="w-5 h-5" />
          </a>

          {/* Delete button (if permitted) */}
          {canDeleteCurrent && onDeleteMemory && (
            <button
              onClick={() => setIsConfirmingDelete(true)}
              className="p-2.5 rounded-full bg-white/10 hover:bg-red-600/80 text-white transition-colors"
              title="Delete memory"
              aria-label="Delete memory"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}

          {/* Close button with large target */}
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors ml-2"
            title="Close"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Media Container */}
      <div className="relative flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden">
        {/* Left Arrow Button */}
        {currentIndex > 0 && (
          <button
            onClick={() => onNavigate(currentIndex - 1)}
            className="absolute left-4 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-all hover:scale-105"
            aria-label="Previous memory"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
        )}

        {/* Media (Image or Video) */}
        <div className="max-w-5xl max-h-full flex items-center justify-center">
          {current.file_type === 'video' ? (
            <video
              src={current.file_url}
              controls
              autoPlay
              className="max-h-[75vh] max-w-full rounded-2xl shadow-2xl object-contain"
            />
          ) : (
            <img
              src={current.file_url}
              alt={current.caption || 'Celebration Memory'}
              className="max-h-[75vh] max-w-full rounded-2xl shadow-2xl object-contain"
            />
          )}
        </div>

        {/* Right Arrow Button */}
        {currentIndex < memories.length - 1 && (
          <button
            onClick={() => onNavigate(currentIndex + 1)}
            className="absolute right-4 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-all hover:scale-105"
            aria-label="Next memory"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="px-6 py-4 bg-gradient-to-t from-ink-950/90 via-ink-950/70 to-transparent z-20">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-1">
            {current.caption && (
              <p className="font-serif text-lg text-white font-medium drop-shadow-sm">
                "{current.caption}"
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-white/70">
              <span className="flex items-center gap-1.5 font-semibold text-floral-petal">
                <User className="w-3.5 h-3.5 text-floral-rose" />
                Shared by {current.contributor_name}
              </span>

              {formattedDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-white/50" />
                  {formattedDate}
                </span>
              )}

              {timeLabel && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 text-floral-butter">
                  <Clock className="w-3 h-3" />
                  {timeLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {isConfirmingDelete && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-floral-ivory text-floral-text rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-floral-petal">
            <h3 className="font-serif text-xl font-bold text-floral-text">
              Delete this memory?
            </h3>
            <p className="text-sm text-floral-text/80">
              Are you sure you want to remove this photo from the shared album? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsConfirmingDelete(false)}
                className="px-4 py-2 rounded-full text-sm font-semibold text-floral-text/70 hover:bg-floral-petal"
              >
                Keep Memory
              </button>
              <button
                onClick={() => {
                  setIsConfirmingDelete(false);
                  onDeleteMemory?.(current.id);
                }}
                className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
