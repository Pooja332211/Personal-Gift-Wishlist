'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
import { getEventTheme } from '@/lib/eventThemes';
import { FlowerIcon, BotanicalSprig, FloralCorner } from '@/components/FloralDecorations';
import {
  Plus,
  Calendar,
  Gift,
  Share2,
  Edit2,
  Trash2,
  ExternalLink,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
  ShoppingBag,
  Mail,
} from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareEvent, setShareEvent] = useState<any>(null);

  const fetchEvents = () => {
    fetch('/api/events')
      .then((res) => {
        if (!res.ok) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.events) setEvents(data.events);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDeleteEvent = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}" and all its wishlist items?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setEvents((prev) => prev.filter((e) => e.id !== id));
      } else {
        alert('Failed to delete event');
      }
    } catch (err) {
      alert('Error deleting event');
    }
  };

  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today!';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return `${Math.abs(diffDays)}d ago`;
    return `${diffDays} days away`;
  };

  return (
    <div className="min-h-screen bg-floral-ivory flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-floral-rose/25">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
              <BotanicalSprig className="w-4 h-4 text-floral-botanical" />
              <span>Personal Registries ✿</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              My Celebrations & Registries
            </h1>
            <p className="text-sm text-floral-text/75 italic font-serif">
              &ldquo;Make room for wishes to bloom.&rdquo; Manage your events, wishlists, and shareable guest links.
            </p>
          </div>

          <a
            href="/dashboard/events/new"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <FlowerIcon className="w-4 h-4 text-white" />
            <span>Create New Celebration</span>
          </a>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-floral-berry" />
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-floral-rose/30 text-center space-y-5 max-w-md mx-auto shadow-delicate">
            <div className="w-16 h-16 rounded-full bg-floral-petal text-floral-berry mx-auto flex items-center justify-center">
              <FlowerIcon className="w-8 h-8 text-floral-berry" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-bold text-floral-text">No celebrations yet</h3>
              <p className="text-sm text-floral-text/75">
                Start by creating an event for your birthday, wedding, anniversary, or special milestone.
              </p>
            </div>
            <a
              href="/dashboard/events/new"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs font-semibold shadow-soft transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Celebration</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const theme = getEventTheme(event.event_type);
              return (
                <div
                  key={event.id}
                  className="bg-white rounded-3xl border border-floral-rose/30 overflow-hidden shadow-delicate hover:shadow-soft transition-all duration-300 flex flex-col group"
                >
                  <div className="h-48 relative bg-floral-petal/20 overflow-hidden">
                    {event.cover_image && (
                      <img
                        src={event.cover_image}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full backdrop-blur-md shadow-delicate border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                        <FlowerIcon className="w-3 h-3 inline mr-1 text-current" />
                        {event.event_type}
                      </span>

                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-floral-text shadow-delicate flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-floral-dusty" />
                        <span>{getDaysUntil(event.event_date)}</span>
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                      <h3 className="font-serif text-xl font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] truncate">
                        {event.title}
                      </h3>
                      <p className="text-xs text-white/95 drop-shadow flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-floral-peach" />
                        <span>{new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        {event.location && (
                          <>
                            <span className="mx-1">•</span>
                            <span className="truncate max-w-[120px]">{event.location}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2.5 bg-floral-ivory rounded-xl border border-floral-rose/25">
                        <span className="text-[10px] text-floral-dusty font-semibold uppercase tracking-wider block">
                          Wishes
                        </span>
                        <span className="font-serif text-xl font-bold text-floral-text">
                          {event.total_items || 0}
                        </span>
                      </div>
                      <div className="p-2.5 bg-floral-petal/40 rounded-xl border border-floral-rose/30">
                        <span className="text-[10px] text-floral-berry font-semibold uppercase tracking-wider block">
                          Reserved
                        </span>
                        <span className="font-serif text-xl font-bold text-floral-berry">
                          {event.total_reserved_count || 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-floral-rose/20">
                      <a
                        href={`/dashboard/events/${event.id}/wishlist`}
                        className="flex-1 py-2.5 px-3 rounded-full bg-gradient-to-r from-floral-berry to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs font-semibold text-center transition-colors shadow-delicate"
                      >
                        Manage Wishlist
                      </a>
                      <a
                        href={`/dashboard/events/${event.id}/invitation`}
                        className="py-2.5 px-3 rounded-full bg-floral-petal hover:bg-floral-rose/30 text-floral-berry text-xs font-bold transition-colors shadow-delicate flex items-center gap-1"
                        title="Personalized Invitation & Story Page"
                      >
                        <Mail className="w-3.5 h-3.5 text-floral-berry" />
                        <span>Invitation 💌</span>
                      </a>
                      <button
                        onClick={() => setShareEvent(event)}
                        className="p-2.5 rounded-full border border-floral-rose/30 hover:bg-floral-petal/30 text-floral-text transition-colors shadow-delicate"
                        title="Share Wishlist Link & QR Code"
                      >
                        <Share2 className="w-4 h-4 text-floral-dusty" />
                      </button>
                      <a
                        href={`/dashboard/events/${event.id}/edit`}
                        className="p-2.5 rounded-full border border-floral-rose/30 hover:bg-floral-petal/30 text-floral-text/75 hover:text-floral-text transition-colors shadow-delicate"
                        title="Edit event settings"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`/w/${event.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-full border border-floral-rose/30 hover:bg-floral-petal/30 text-floral-text/75 hover:text-floral-text transition-colors shadow-delicate"
                        title="Guest Preview"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => handleDeleteEvent(event.id, event.title)}
                        className="p-2.5 rounded-full border border-floral-rose/30 hover:bg-red-50 text-floral-text/60 hover:text-red-600 transition-colors shadow-delicate"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {shareEvent && (
        <ShareModal
          isOpen={!!shareEvent}
          onClose={() => setShareEvent(null)}
          event={shareEvent}
        />
      )}

      <Footer />
    </div>
  );
}
