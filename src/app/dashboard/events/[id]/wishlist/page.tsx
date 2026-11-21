'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
import AddEditGiftModal from '@/components/AddEditGiftModal';
import {
  Plus,
  Share2,
  ExternalLink,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Heart,
  Calendar,
  Lock,
  Gift,
  CheckCircle2,
  Clock,
  Loader2,
  ArrowLeft,
  Coins,
} from 'lucide-react';

export default function WishlistBuilderPage() {
  const params = useParams();
  const eventId = params?.id as string;

  const [event, setEvent] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [addGiftModalOpen, setAddGiftModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [seeding, setSeeding] = useState(false);

  const fetchData = async () => {
    if (!eventId) return;
    try {
      const [eventRes, itemsRes] = await Promise.all([
        fetch(`/api/events/${eventId}`),
        fetch(`/api/events/${eventId}/items`),
      ]);

      if (!eventRes.ok) {
        window.location.href = '/dashboard/events';
        return;
      }

      const eventData = await eventRes.json();
      const itemsData = await itemsRes.json();

      setEvent(eventData.event);
      setItems(itemsData.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const handleDeleteItem = async (itemId: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}" from your wishlist?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/items/${itemId}`, { method: 'DELETE' });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== itemId));
      } else {
        alert('Failed to delete gift');
      }
    } catch (err) {
      alert('Error deleting item');
    }
  };

  // Reordering items
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setItems(newItems);

    try {
      await fetch('/api/items/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_ids: newItems.map((i) => i.id) }),
      });
    } catch (err) {
      console.error('Failed to persist order', err);
    }
  };

  // Seed inspiration template items
  const handleSeedInspiration = async () => {
    setSeeding(true);
    try {
      const res = await fetch(`/api/events/${eventId}/seed-demo`, { method: 'POST' });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      alert('Failed to add inspiration gifts');
    } finally {
      setSeeding(false);
    }
  };

  // Delete all template items
  const handleDeleteTemplates = async () => {
    if (!confirm('Are you sure you want to remove starter template gifts from this event?')) return;
    try {
      const res = await fetch(`/api/events/${eventId}/seed-demo`, { method: 'DELETE' });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      alert('Failed to remove template gifts');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
        </div>
      </div>
    );
  }

  const hasDemoItems = items.some((i) => i.is_demo === 1);
  const totalReserved = items.filter((i) => (i.quantity_reserved || 0) >= (i.quantity_desired || 1)).length;
  const eventCurrency = event?.currency || 'USD';

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Back and Title header */}
        <div className="space-y-4">
          <a
            href="/dashboard/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-taupe-600 hover:text-ink-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all events</span>
          </a>

          {/* Banner Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-delicate flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex gap-5 items-center">
              {event?.cover_image && (
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-cream-300 shadow-delicate shrink-0"
                />
              )}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase tracking-widest text-coral-600 font-semibold">
                    {event?.event_type} Registry
                  </span>
                  <span className="text-xs text-taupe-400">•</span>
                  <span className="text-xs text-taupe-500 font-medium">
                    {new Date(event?.event_date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="text-xs text-taupe-400">•</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-butter-100 text-butter-700 border border-butter-200">
                    {eventCurrency}
                  </span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">
                  {event?.title}
                </h1>
                <p className="text-xs sm:text-sm text-taupe-600">
                  {items.length} gifts on list • {totalReserved} reserved
                </p>
              </div>
            </div>

            {/* Top action buttons */}
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <button
                onClick={() => {
                  setEditingItem(null);
                  setAddGiftModalOpen(true);
                }}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add a Gift ♡</span>
              </button>

              <button
                onClick={() => setShareModalOpen(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-cream-100 hover:bg-cream-200 text-ink-900 border border-cream-300 text-xs font-semibold shadow-delicate transition-all"
              >
                <Share2 className="w-4 h-4 text-coral-500" />
                <span>Share Link</span>
              </button>

              <a
                href={`/w/${event?.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-full bg-white hover:bg-cream-100 text-taupe-600 border border-cream-300 transition-colors"
                title="Preview guest view"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Surprise Privacy Banner & Template Ideas */}
        <div className="bg-peach-50/70 border border-peach-200/80 rounded-2xl p-4 flex items-center justify-between flex-wrap gap-3 text-xs text-taupe-700">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-coral-500 shrink-0" />
            <span>
              <strong>Surprise preservation active:</strong> You can see that an item is reserved, but guest identities, emails, and surprise messages will remain strictly hidden until your celebration!
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!hasDemoItems ? (
              <button
                onClick={handleSeedInspiration}
                disabled={seeding}
                className="text-[11px] font-semibold text-coral-600 hover:text-coral-700 bg-white border border-peach-200 px-3 py-1.5 rounded-full shadow-delicate transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-coral-500" />
                <span>{seeding ? 'Adding...' : 'Load Gift Inspiration Ideas'}</span>
              </button>
            ) : (
              <button
                onClick={handleDeleteTemplates}
                className="text-[11px] font-semibold text-taupe-600 hover:text-coral-600 bg-white border border-cream-300 px-3 py-1.5 rounded-full transition-colors"
              >
                Remove Template Gifts
              </button>
            )}
          </div>
        </div>

        {/* Wishlist Items Grid */}
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-cream-300 text-center space-y-4 max-w-md mx-auto my-6">
            <div className="w-16 h-16 rounded-full bg-peach-100 text-coral-500 mx-auto flex items-center justify-center">
              <Gift className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-bold text-ink-900">Your wishlist is empty</h3>
              <p className="text-sm text-taupe-600">
                Start adding items you love, or click below to load starter ideas.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setEditingItem(null);
                  setAddGiftModalOpen(true);
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-coral-500 text-white text-xs font-semibold shadow-soft"
              >
                Add My First Gift
              </button>
              <button
                onClick={handleSeedInspiration}
                disabled={seeding}
                className="w-full sm:w-auto px-5 py-3 rounded-full bg-cream-100 border border-cream-300 text-ink-900 text-xs font-semibold"
              >
                Load Starter Ideas
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, index) => {
              const isReserved = (item.quantity_reserved || 0) >= (item.quantity_desired || 1);

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl border border-cream-300 overflow-hidden shadow-delicate hover:shadow-soft transition-all flex flex-col justify-between ${
                    isReserved ? 'bg-cream-50/70 border-peach-200' : ''
                  }`}
                >
                  <div>
                    {/* Item Image */}
                    <div className="h-52 relative bg-cream-100 overflow-hidden">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-taupe-400">
                          <Gift className="w-10 h-10 mb-1" />
                          <span className="text-xs font-medium">No image</span>
                        </div>
                      )}

                      {/* Priority Tag */}
                      <div className="absolute top-3 left-3">
                        <span
                          className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate ${
                            item.priority === 'Must have'
                              ? 'bg-coral-500 text-white'
                              : item.priority === 'Would love'
                              ? 'bg-peach-100 text-coral-700 border border-peach-300'
                              : 'bg-white/90 backdrop-blur-sm text-taupe-700 border border-cream-300'
                          }`}
                        >
                          {item.priority}
                        </span>
                      </div>

                      {/* Template badge */}
                      {item.is_demo === 1 && (
                        <div className="absolute top-3 right-3">
                          <span className="text-[9px] font-semibold uppercase px-2 py-0.5 rounded-md bg-taupe-700 text-white shadow-delicate">
                            Inspiration Idea
                          </span>
                        </div>
                      )}

                      {/* Reserved Overlay Badge */}
                      {isReserved && (
                        <div className="absolute inset-0 bg-ink-950/25 backdrop-blur-[1px] flex items-center justify-center">
                          <div className="bg-white/95 px-4 py-2 rounded-2xl shadow-soft-lg border border-cream-300 text-center">
                            <span className="text-xs font-bold text-coral-600 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-coral-500" />
                              <span>Reserved by a guest ♡</span>
                            </span>
                            <span className="text-[10px] text-taupe-500 block mt-0.5">
                              Surprise kept secret!
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3">
                      <div>
                        {item.brand && (
                          <span className="text-[10px] uppercase font-bold tracking-wider text-coral-500 block truncate">
                            {item.brand}
                          </span>
                        )}
                        <h3 className="font-serif text-base font-bold text-ink-900 line-clamp-2 mt-0.5">
                          {item.title}
                        </h3>
                        {item.price && (
                          <p className="text-sm font-semibold text-taupe-600 mt-1">
                            Est. {item.currency || eventCurrency} {item.price}
                          </p>
                        )}
                      </div>

                      {/* Details & preferences pill tags */}
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-300 text-taupe-700">
                          {item.category}
                        </span>
                        {item.color_preference && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-300 text-taupe-700">
                            Color: {item.color_preference}
                          </span>
                        )}
                        {item.size_preference && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-300 text-taupe-700">
                            Size: {item.size_preference}
                          </span>
                        )}
                        {item.scent_or_flavor && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-300 text-taupe-700">
                            Scent: {item.scent_or_flavor}
                          </span>
                        )}
                      </div>

                      {/* Personal Note */}
                      {item.personal_notes && (
                        <p className="text-xs italic text-taupe-600 bg-cream-50 p-2.5 rounded-xl border border-cream-200">
                          &quot;{item.personal_notes}&quot;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions & Reordering */}
                  <div className="p-4 pt-2 border-t border-cream-200/80 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMove(index, 'up')}
                        disabled={index === 0}
                        className="p-1.5 rounded-lg border border-cream-300 hover:bg-cream-100 disabled:opacity-30 text-taupe-600 transition-colors"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMove(index, 'down')}
                        disabled={index === items.length - 1}
                        className="p-1.5 rounded-lg border border-cream-300 hover:bg-cream-100 disabled:opacity-30 text-taupe-600 transition-colors"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.product_url && (
                        <a
                          href={item.product_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors"
                          title="View Product Link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setAddGiftModalOpen(true);
                        }}
                        className="p-2 rounded-lg border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors"
                        title="Edit details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteItem(item.id, item.title)}
                        className="p-2 rounded-lg border border-cream-300 hover:bg-coral-50 text-taupe-400 hover:text-coral-600 transition-colors"
                        title="Delete gift"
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

      {/* Modals */}
      {shareModalOpen && event && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          event={event}
        />
      )}

      {addGiftModalOpen && (
        <AddEditGiftModal
          isOpen={addGiftModalOpen}
          onClose={() => setAddGiftModalOpen(false)}
          onSuccess={fetchData}
          eventId={eventId}
          initialData={editingItem}
        />
      )}

      <Footer />
    </div>
  );
}
