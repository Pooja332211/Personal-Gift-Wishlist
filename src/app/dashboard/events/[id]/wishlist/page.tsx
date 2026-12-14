'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
import AddEditGiftModal from '@/components/AddEditGiftModal';
import { getEventTheme } from '@/lib/eventThemes';
import {
  FlowerIcon,
  BotanicalSprig,
  FloralCorner,
  FloralDivider,
} from '@/components/FloralDecorations';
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
  Filter,
  MapPin,
  Settings,
  Camera,
  Users,
  Mail,
  Eye,
} from 'lucide-react';

const ASPECT_STYLES = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[1/1]',
  'aspect-[2/3]',
  'aspect-[3/4]',
];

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
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [memoryAlbum, setMemoryAlbum] = useState<any>(null);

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
      setMemoryAlbum(eventData.memoryAlbum || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMemoryAlbum = async () => {
    if (!event) return;
    try {
      const res = await fetch('/api/memories/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${event.title} Memories`,
          event_id: event.id,
          album_type: event.event_type || 'everyday',
          album_date: event.event_date,
          cover_image: event.cover_image,
          privacy: 'shared_link',
          allow_guest_uploads: 1,
          seed_demo: true,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setMemoryAlbum(data.album);
      }
    } catch (err) {
      console.error('Error creating linked memory album:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const handleDeleteItem = async (itemId: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}" from your wishlist moodboard?`)) {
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
    if (!confirm('Are you sure you want to remove starter inspiration gifts from this event?')) return;
    try {
      const res = await fetch(`/api/events/${eventId}/seed-demo`, { method: 'DELETE' });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      alert('Failed to remove template gifts');
    }
  };

  // Extract categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((i) => i.category === selectedCategory);
  }, [items, selectedCategory]);

  const countdown = useMemo(() => {
    if (!event?.event_date) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(event.event_date);
    target.setHours(0, 0, 0, 0);
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today!';
    if (diff === 1) return 'Tomorrow';
    if (diff < 0) return 'Celebrated ♡';
    return `${diff} days away`;
  }, [event?.event_date]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
          <p className="text-xs text-taupe-500 font-medium">Loading your moodboard...</p>
        </div>
      </div>
    );
  }

  const hasDemoItems = items.some((i) => i.is_demo === 1);
  const totalReserved = items.filter((i) => (i.quantity_reserved || 0) >= (i.quantity_desired || 1)).length;
  const eventCurrency = event?.currency || 'USD';
  const theme = getEventTheme(event?.event_type);

  return (
    <div className="min-h-screen bg-floral-ivory flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Header Breadcrumbs */}
        <div className="flex items-center justify-between">
          <a
            href="/dashboard/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-floral-text/75 hover:text-floral-berry transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all celebrations</span>
          </a>

          <a
            href={`/w/${event?.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-floral-berry hover:text-plum-900 bg-white border border-floral-petal px-4 py-2 rounded-full shadow-delicate hover:shadow-soft transition-all"
          >
            <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
            <span>Preview Guest Moodboard</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Hero Moodboard Header Card */}
        <div className="bg-white rounded-3xl sm:rounded-4xl border border-floral-petal shadow-delicate overflow-hidden relative">
          {event?.cover_image && (
            <div className="h-56 sm:h-72 relative overflow-hidden bg-floral-petal/30 group">
              <img
                src={event.cover_image}
                alt={event.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${theme.gradientOverlay}`} />

              <FloralCorner className="absolute top-4 right-4 w-16 h-16 text-white/35 pointer-events-none" />

              {/* Badges on Cover */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className={`text-[11px] font-semibold tracking-wider uppercase px-3.5 py-1 rounded-full backdrop-blur-md shadow-delicate border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                  {event.event_type} Registry
                </span>

                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-floral-text shadow-delicate flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-floral-dusty" />
                  <span>{countdown}</span>
                </span>
              </div>

              {/* Title & Info on Cover */}
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <h1 className="font-serif text-3xl sm:text-5xl font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] leading-tight">
                  {event.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-xs text-white/90 font-medium mt-1.5 drop-shadow">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-floral-petal" />
                    <span>
                      {new Date(event.event_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </span>
                  {event.location && (
                    <span className="flex items-center gap-1">
                      <span>•</span>
                      <MapPin className="w-3.5 h-3.5 text-floral-petal" />
                      <span>{event.location}</span>
                    </span>
                  )}
                  <span>•</span>
                  <span>{eventCurrency} Currency</span>
                </div>
              </div>
            </div>
          )}

          {/* Action & Stats Bar below cover */}
          <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
            {!event?.cover_image && (
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                    {event?.event_type} Registry
                  </span>
                  <span className="text-xs text-floral-text/75 font-medium">{countdown}</span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text">
                  {event?.title}
                </h1>
              </div>
            )}

            <div className="flex items-center gap-2 sm:gap-3 text-xs text-floral-text/75 font-medium">
              <span className="px-3 py-1.5 rounded-full bg-floral-petal/50 border border-floral-petal text-floral-text font-semibold flex items-center gap-1">
                <FlowerIcon className="w-3 h-3 text-floral-dusty" />
                <span>{items.length} {items.length === 1 ? 'wish pinned' : 'wishes pinned'}</span>
              </span>
              <span className="px-3 py-1.5 rounded-full bg-floral-petal border border-floral-rose/30 text-floral-berry font-semibold">
                {totalReserved} reserved by loved ones ♡
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <button
                onClick={() => {
                  setEditingItem(null);
                  setAddGiftModalOpen(true);
                }}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add a Wish ♡</span>
              </button>

              <button
                onClick={() => setShareModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-petal text-xs sm:text-sm font-semibold shadow-delicate transition-all"
              >
                <Share2 className="w-4 h-4 text-floral-dusty" />
                <span>Share</span>
              </button>

              <a
                href={`/dashboard/events/${event?.id}/edit`}
                className="p-3 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text/70 border border-floral-petal transition-colors shadow-delicate"
                title="Edit Event Details"
              >
                <Settings className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Surprise Privacy Banner & Template Ideas */}
        <div className="bg-peach-50/70 border border-peach-200/80 rounded-2xl p-4 flex items-center justify-between flex-wrap gap-3 text-xs text-taupe-700">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-coral-500 shrink-0" />
            <span>
              <strong>Surprise preservation active:</strong> You can see which gifts are reserved, but guest identities, emails, and notes remain strictly secret until celebration day!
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
                Remove Starter Ideas
              </button>
            )}
          </div>
        </div>

        {/* Celebration Digital Invitation & Story Page Card */}
        <div className="rounded-2xl p-5 bg-gradient-to-r from-floral-butter/40 via-white to-floral-petal/30 border border-floral-rose/30 shadow-delicate flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center flex-shrink-0 shadow-delicate">
              <Mail className="w-5 h-5 text-floral-berry" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base text-floral-text">
                  Personalized Digital Invitation & Story Page 💌
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-floral-butter text-amber-900 font-bold text-[10px]">
                  Custom Website ✿
                </span>
              </div>
              <p className="text-xs text-floral-dusty mt-0.5">
                A personalized celebration page with your journey story, photo gallery, schedule, RSVP form & wishlist.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <a
              href={`/dashboard/events/${eventId}/invitation`}
              className="px-4 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Customize Invitation 💌</span>
            </a>

            {event?.slug && (
              <a
                href={`/i/${event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full bg-white hover:bg-floral-petal border border-floral-rose/30 text-floral-text text-xs font-bold shadow-delicate transition-all flex items-center gap-1"
                title="Preview Live Invitation"
              >
                <Eye className="w-3.5 h-3.5 text-floral-dusty" />
                <span>Preview</span>
              </a>
            )}

            <a
              href={`/dashboard/events/${eventId}/rsvps`}
              className="px-4 py-2.5 rounded-full bg-white hover:bg-floral-petal border border-floral-rose/30 text-floral-text text-xs font-bold shadow-delicate transition-all flex items-center gap-1"
            >
              <Users className="w-3.5 h-3.5 text-floral-dusty" />
              <span>RSVPs</span>
            </a>
          </div>
        </div>

        {/* Connected Shared Memories Album Card */}
        <div className="rounded-2xl p-5 bg-gradient-to-r from-floral-petal/50 via-white to-floral-petal/30 border border-floral-rose/30 shadow-delicate flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center flex-shrink-0 shadow-delicate">
              <Camera className="w-5 h-5 text-floral-dusty" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base text-floral-text">
                  Shared Celebration Memories 📸
                </h3>
                {memoryAlbum && (
                  <span className="px-2.5 py-0.5 rounded-full bg-floral-sage text-floral-botanical font-bold text-[10px]">
                    Album Active ✿
                  </span>
                )}
              </div>
              <p className="text-xs text-floral-dusty mt-0.5">
                {memoryAlbum
                  ? `Connected to "${memoryAlbum.title}" (${memoryAlbum.total_memories || 0} photos & videos shared by loved ones).`
                  : 'Collect all the photos and videos taken by family and friends during this celebration in one shared album!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {memoryAlbum ? (
              <a
                href={`/dashboard/memories/${memoryAlbum.id}`}
                className="px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Open Memory Album →</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleCreateMemoryAlbum}
                className="px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Shared Photo Album</span>
              </button>
            )}
          </div>
        </div>

        {/* Pinterest Category Filter Pills */}
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-4 py-2 rounded-full font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-ink-900 text-white shadow-soft ring-2 ring-coral-300'
                    : 'bg-white hover:bg-cream-100 text-taupe-700 border border-cream-300 shadow-delicate'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Pinterest Masonry Wishlist Feed */}
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-cream-300 text-center space-y-5 max-w-md mx-auto my-6 shadow-delicate">
            <div className="w-16 h-16 rounded-full bg-peach-100 text-coral-500 mx-auto flex items-center justify-center">
              <Gift className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-bold text-ink-900">Your moodboard is empty</h3>
              <p className="text-sm text-taupe-600">
                Start adding items you love, or load curated starter inspiration ideas.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setEditingItem(null);
                  setAddGiftModalOpen(true);
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-[#B03362] via-[#C2425A] to-[#8E224B] hover:from-[#8E224B] hover:to-[#B03362] text-white text-xs font-semibold shadow-soft"
              >
                Pin My First Wish ♡
              </button>
              <button
                onClick={handleSeedInspiration}
                disabled={seeding}
                className="w-full sm:w-auto px-5 py-3 rounded-full bg-cream-100 border border-cream-300 text-ink-900 text-xs font-semibold hover:bg-cream-200 transition-colors"
              >
                Load Starter Ideas
              </button>
            </div>
          </div>
        ) : (
          <div className="columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {/* First Pin: "Add a Wish" Interactive Pin */}
            <div
              onClick={() => {
                setEditingItem(null);
                setAddGiftModalOpen(true);
              }}
              className="break-inside-avoid group cursor-pointer rounded-3xl border-2 border-dashed border-peach-300 hover:border-coral-500 bg-peach-50/40 hover:bg-peach-50/80 p-5 sm:p-8 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[260px] sm:min-h-[290px] shadow-delicate hover:shadow-soft"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border border-peach-200 text-coral-500 flex items-center justify-center shadow-delicate group-hover:scale-110 transition-transform mb-3">
                <Plus className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h3 className="font-serif font-bold text-ink-900 text-sm sm:text-base">Pin a New Wish</h3>
              <p className="text-[11px] sm:text-xs text-taupe-500 mt-1 max-w-[180px]">
                Add something you truly desire for this celebration ♡
              </p>
            </div>

            {/* Visual Wish Pins */}
            {filteredItems.map((item, index) => {
              const isReserved = (item.quantity_reserved || 0) >= (item.quantity_desired || 1);
              const aspectClass = ASPECT_STYLES[index % ASPECT_STYLES.length];

              return (
                <div
                  key={item.id}
                  className="break-inside-avoid group relative bg-white rounded-3xl overflow-hidden border border-cream-300 shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col"
                >
                  {/* Photo Pin Container */}
                  <div className={`relative w-full ${aspectClass} overflow-hidden bg-cream-100`}>
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                          isReserved ? 'grayscale-[20%] opacity-85' : ''
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-taupe-400 p-4 text-center">
                        <Gift className="w-10 h-10 mb-1 text-taupe-300" />
                        <span className="text-xs font-serif font-medium">{item.title}</span>
                      </div>
                    )}

                    {/* Gradient Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate backdrop-blur-md ${
                          item.priority === 'Must have'
                            ? 'bg-coral-500 text-white'
                            : item.priority === 'Would love'
                            ? 'bg-peach-100/95 text-coral-700 border border-peach-200'
                            : 'bg-white/90 text-taupe-700 border border-cream-300'
                        }`}
                      >
                        {item.priority === 'Must have' && '♡ '}
                        {item.priority}
                      </span>

                      {item.is_demo === 1 && (
                        <span className="text-[9px] font-semibold uppercase px-2 py-0.5 rounded-md bg-taupe-800 text-white shadow-delicate">
                          Idea
                        </span>
                      )}
                    </div>

                    {/* Floating Hover Controls (Edit, Delete, Move) */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      <button
                        onClick={() => handleMove(index, 'up')}
                        disabled={index === 0}
                        className="p-2 rounded-full bg-white/90 text-ink-900 hover:bg-white shadow-delicate disabled:opacity-30 transition-all"
                        title="Move Pin Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMove(index, 'down')}
                        disabled={index === items.length - 1}
                        className="p-2 rounded-full bg-white/90 text-ink-900 hover:bg-white shadow-delicate disabled:opacity-30 transition-all"
                        title="Move Pin Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setAddGiftModalOpen(true);
                        }}
                        className="p-2 rounded-full bg-white/90 text-ink-900 hover:bg-white shadow-delicate transition-all"
                        title="Edit Wish"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-coral-500" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id, item.title)}
                        className="p-2 rounded-full bg-white/90 text-taupe-600 hover:text-coral-600 hover:bg-white shadow-delicate transition-all"
                        title="Delete Wish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Reserved Overlay Badge */}
                    {isReserved && (
                      <div className="absolute inset-0 bg-ink-950/35 backdrop-blur-[1px] flex items-center justify-center p-4 z-20">
                        <div className="bg-white/95 px-4 py-2 rounded-2xl shadow-soft border border-cream-300 text-center max-w-[90%]">
                          <span className="text-xs font-bold text-coral-600 flex items-center gap-1.5 justify-center">
                            <CheckCircle2 className="w-4 h-4 text-coral-500" />
                            <span>Reserved by guest ♡</span>
                          </span>
                          <span className="text-[10px] text-taupe-500 block mt-0.5">
                            Surprise kept secret!
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pin Description / Typography */}
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        {item.brand && (
                          <span className="text-[10px] uppercase font-bold tracking-wider text-coral-500 truncate">
                            {item.brand}
                          </span>
                        )}
                        <span className="text-[10px] font-medium text-taupe-500 px-2 py-0.5 rounded-md bg-cream-100 border border-cream-200">
                          {item.category}
                        </span>
                      </div>

                      <h3 className="font-serif text-base sm:text-lg font-bold text-ink-950 line-clamp-2 leading-snug">
                        {item.title}
                      </h3>

                      {item.price && (
                        <p className="text-xs font-semibold text-taupe-700">
                          Est. {item.currency || eventCurrency} {Number(item.price).toLocaleString()}
                        </p>
                      )}
                    </div>

                    {/* Preferences pills */}
                    {(item.color_preference || item.size_preference || item.scent_or_flavor) && (
                      <div className="flex flex-wrap gap-1 text-[10px] pt-1">
                        {item.color_preference && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md text-taupe-700">
                            Color: {item.color_preference}
                          </span>
                        )}
                        {item.size_preference && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md text-taupe-700">
                            Size: {item.size_preference}
                          </span>
                        )}
                        {item.scent_or_flavor && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md text-taupe-700">
                            Scent: {item.scent_or_flavor}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Personal Note */}
                    {item.personal_notes && (
                      <div className="p-2.5 bg-peach-50/70 rounded-xl border border-peach-200/70 text-[11px] italic text-taupe-700 leading-relaxed">
                        &ldquo;{item.personal_notes}&rdquo;
                      </div>
                    )}

                    {/* Mobile visible action footer */}
                    <div className="pt-2 sm:hidden flex items-center justify-end gap-2 border-t border-cream-200">
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setAddGiftModalOpen(true);
                        }}
                        className="p-2 rounded-xl border border-cream-300 text-xs font-semibold text-ink-900 flex items-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id, item.title)}
                        className="p-2 rounded-xl border border-cream-300 text-xs font-semibold text-coral-600 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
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
