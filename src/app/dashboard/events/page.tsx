'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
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
    if (!confirm(`Are you sure you want to delete "${title}" and all its wishlist items?`)) {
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

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-cream-300">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink-950">My Events & Registries</h1>
            <p className="text-sm text-taupe-600">
              Manage all your personal celebrations, registries, and shareable wishlists.
            </p>
          </div>

          <a
            href="/dashboard/events/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Event</span>
          </a>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-cream-300 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-peach-100 text-coral-500 mx-auto flex items-center justify-center">
              <Calendar className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-ink-900">No events yet</h3>
            <p className="text-sm text-taupe-600">
              Start by creating an event for your birthday, wedding, or celebration.
            </p>
            <a
              href="/dashboard/events/new"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-coral-500 text-white text-xs font-semibold shadow-soft"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-3xl border border-cream-300 overflow-hidden shadow-delicate hover:shadow-soft transition-all flex flex-col group"
              >
                <div className="h-44 relative bg-cream-200 overflow-hidden">
                  {event.cover_image && (
                    <img
                      src={event.cover_image}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate">
                      {event.event_type}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-serif text-lg font-bold drop-shadow-sm truncate">
                      {event.title}
                    </h3>
                    <p className="text-xs text-white/90 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 shrink-0" />
                      <span>{new Date(event.event_date).toLocaleDateString()}</span>
                      {event.location && (
                        <>
                          <span className="mx-1">•</span>
                          <span className="truncate">{event.location}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2.5 bg-cream-50 rounded-xl border border-cream-200">
                      <span className="text-[10px] text-taupe-500 uppercase block">Gifts</span>
                      <span className="font-serif text-xl font-bold text-ink-900">
                        {event.total_items || 0}
                      </span>
                    </div>
                    <div className="p-2.5 bg-peach-50 rounded-xl border border-peach-200">
                      <span className="text-[10px] text-coral-600 uppercase block">Reserved</span>
                      <span className="font-serif text-xl font-bold text-coral-600">
                        {event.total_reserved_count || 0}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-cream-200">
                    <a
                      href={`/dashboard/events/${event.id}/wishlist`}
                      className="w-full py-2.5 px-4 rounded-xl bg-ink-900 hover:bg-ink-950 text-white text-xs font-semibold text-center block transition-colors"
                    >
                      Manage Wishlist
                    </a>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => setShareEvent(event)}
                        className="flex-1 py-2 px-3 rounded-xl border border-cream-300 hover:bg-cream-100 text-ink-900 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5 text-coral-500" />
                        <span>Share</span>
                      </button>

                      <a
                        href={`/dashboard/events/${event.id}/edit`}
                        className="p-2 rounded-xl border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors"
                        title="Edit event details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </a>

                      <a
                        href={`/w/${event.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors"
                        title="Open guest page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        onClick={() => handleDeleteEvent(event.id, event.title)}
                        className="p-2 rounded-xl border border-cream-300 hover:bg-coral-50 text-taupe-400 hover:text-coral-600 transition-colors"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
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
