'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Camera, Calendar, Lock, Globe, Users, ArrowLeft, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';
import ElderBreadcrumb from '@/components/ElderBreadcrumb';
import { FlowerIcon } from '@/components/FloralDecorations';

const PRESET_COVERS = [
  {
    label: 'Family Feast & Celebration',
    url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Birthday Party & Cakes',
    url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Home & Gathering',
    url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Travel & Vacation Adventures',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Garden & Botanical Celebration',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function NewMemoryAlbumPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [albumType, setAlbumType] = useState('family_gathering');
  const [albumDate, setAlbumDate] = useState(new Date().toISOString().split('T')[0]);
  const [privacy, setPrivacy] = useState<'private' | 'invited' | 'shared_link'>('shared_link');
  const [allowGuestUploads, setAllowGuestUploads] = useState(true);
  const [coverImage, setCoverImage] = useState(PRESET_COVERS[0].url);
  const [eventId, setEventId] = useState('');
  const [events, setEvents] = useState<any[]>([]);
  const [seedDemo, setSeedDemo] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Load existing events to allow easy linking
    fetch('/api/events')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.events) setEvents(data.events);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Please give your album a name (e.g. Grandma\'s 80th Birthday).');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/memories/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          album_type: albumType,
          album_date: albumDate,
          privacy,
          allow_guest_uploads: allowGuestUploads ? 1 : 0,
          cover_image: coverImage,
          event_id: eventId || undefined,
          seed_demo: seedDemo,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create memory album');
      }

      router.push(`/dashboard/memories/${data.album.id}`);
    } catch (err: any) {
      console.error('Error creating album:', err);
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
        <ElderBreadcrumb
          items={[
            { label: 'Memories', href: '/dashboard/memories' },
            { label: 'Create New Album' },
          ]}
          backHref="/dashboard/memories"
          backLabel="Back to Memories"
        />

        <div className="rounded-3xl bg-white border border-floral-rose/30 shadow-delicate overflow-hidden">
          {/* Header */}
          <div className="p-6 sm:p-8 bg-gradient-to-r from-floral-petal/70 via-floral-ivory to-floral-petal/40 border-b border-floral-petal">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center border border-floral-rose/30 shadow-delicate">
                <Camera className="w-6 h-6 text-floral-dusty" />
              </div>
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text">
                  Create a Shared Memory Album 🌸
                </h1>
                <p className="text-sm text-floral-dusty font-medium mt-0.5">
                  Set up a shared space for family and friends to upload photos & videos.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {errorMessage && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
                {errorMessage}
              </div>
            )}

            {/* Step 1: Album Name */}
            <div className="space-y-1.5">
              <label className="block text-base font-bold text-floral-text">
                Album Name <span className="text-floral-berry">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Grandma's 80th Birthday, Summer Trip 2026, Housewarming Party..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border border-floral-rose/40 bg-white text-floral-text text-base font-medium placeholder:text-floral-text/40 focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
              />
              <p className="text-xs text-floral-dusty">
                Choose a warm, recognizable title that everyone in the family will recognize.
              </p>
            </div>

            {/* Step 2: Album Type & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-floral-text">
                  Celebration Type
                </label>
                <select
                  value={albumType}
                  onChange={(e) => setAlbumType(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/40 bg-white text-floral-text text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                >
                  <option value="family_gathering">Family Gathering 🏡</option>
                  <option value="birthday">Birthday 🎂</option>
                  <option value="wedding">Wedding 💍</option>
                  <option value="anniversary">Anniversary 🥂</option>
                  <option value="trip">Family Trip / Holiday ✈️</option>
                  <option value="festival">Festival Celebration ✨</option>
                  <option value="graduation">Graduation Milestone 🎓</option>
                  <option value="baby_celebration">Baby Celebration 👶</option>
                  <option value="everyday">Everyday Memories 🌸</option>
                  <option value="other">Other Celebration ✿</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-floral-text">
                  Date of Event
                </label>
                <input
                  type="date"
                  value={albumDate}
                  onChange={(e) => setAlbumDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/40 bg-white text-floral-text text-sm font-medium focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                />
              </div>
            </div>

            {/* Optional: Connect to Celebration */}
            {events.length > 0 && (
              <div className="space-y-1.5 p-4 rounded-2xl bg-floral-petal/30 border border-floral-rose/30">
                <label className="block text-sm font-bold text-floral-text">
                  Connect to an Existing Celebration Wishlist (Optional)
                </label>
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/40 bg-white text-floral-text text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-floral-berry"
                >
                  <option value="">-- Standalone Album (Not linked to any registry) --</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.event_date})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-floral-dusty">
                  Connecting to a celebration adds a direct link between the gift registry and this photo album.
                </p>
              </div>
            )}

            {/* Step 3: Description */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-floral-text">
                Welcome Message & Description (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Share a warm note with the family, e.g., 'Please upload all the photos and videos you took during the celebration!'"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-floral-rose/40 bg-white text-floral-text text-sm placeholder:text-floral-text/40 focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
              />
            </div>

            {/* Step 4: Access & Privacy */}
            <div className="space-y-3">
              <label className="block text-base font-bold text-floral-text">
                Privacy & Sharing Setting
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPrivacy('shared_link')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    privacy === 'shared_link'
                      ? 'border-floral-berry bg-floral-petal/60 shadow-delicate'
                      : 'border-floral-rose/30 bg-white hover:bg-floral-petal/20'
                  }`}
                >
                  <Globe className="w-5 h-5 text-floral-berry mb-2" />
                  <p className="font-bold text-sm text-floral-text">Shared Link</p>
                  <p className="text-xs text-floral-dusty mt-1">
                    Anyone with the WhatsApp or family link can view and contribute.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPrivacy('invited')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    privacy === 'invited'
                      ? 'border-floral-berry bg-floral-petal/60 shadow-delicate'
                      : 'border-floral-rose/30 bg-white hover:bg-floral-petal/20'
                  }`}
                >
                  <Users className="w-5 h-5 text-floral-dusty mb-2" />
                  <p className="font-bold text-sm text-floral-text">Invited Only</p>
                  <p className="text-xs text-floral-dusty mt-1">
                    Only family members invited by email or personal invite code.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPrivacy('private')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    privacy === 'private'
                      ? 'border-floral-berry bg-floral-petal/60 shadow-delicate'
                      : 'border-floral-rose/30 bg-white hover:bg-floral-petal/20'
                  }`}
                >
                  <Lock className="w-5 h-5 text-floral-dusty mb-2" />
                  <p className="font-bold text-sm text-floral-text">Private (Only Me)</p>
                  <p className="text-xs text-floral-dusty mt-1">
                    Visible only to you until you choose to share it.
                  </p>
                </button>
              </div>

              {privacy === 'shared_link' && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-floral-rose/30">
                  <input
                    type="checkbox"
                    id="guest_uploads"
                    checked={allowGuestUploads}
                    onChange={(e) => setAllowGuestUploads(e.target.checked)}
                    className="w-5 h-5 rounded text-floral-berry focus:ring-floral-berry accent-floral-berry cursor-pointer"
                  />
                  <label htmlFor="guest_uploads" className="text-xs font-semibold text-floral-text cursor-pointer">
                    Allow family members to upload photos immediately without requiring an account (Elder-Friendly)
                  </label>
                </div>
              )}
            </div>

            {/* Step 5: Cover Photo Presets */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-floral-text">
                Choose Cover Photo
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {PRESET_COVERS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    className={`relative aspect-[4/3] rounded-2xl overflow-hidden border-2 transition-all ${
                      coverImage === preset.url
                        ? 'border-floral-berry ring-2 ring-floral-berry/40 scale-105 shadow-md'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Demo Memories Seed Checkbox */}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-floral-sage/40 border border-floral-botanical/30">
              <input
                type="checkbox"
                id="seed_memories"
                checked={seedDemo}
                onChange={(e) => setSeedDemo(e.target.checked)}
                className="w-5 h-5 rounded text-floral-botanical focus:ring-floral-botanical accent-floral-berry cursor-pointer"
              />
              <label htmlFor="seed_memories" className="text-xs font-semibold text-floral-text cursor-pointer">
                Include 5 starter celebration photos so the album is immediately full and ready to share!
              </label>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-floral-petal/80 flex items-center justify-end gap-3">
              <Link
                href="/dashboard/memories"
                className="px-6 py-3.5 rounded-full text-floral-text/70 hover:bg-floral-petal font-bold text-sm transition-colors"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white font-bold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Creating Album...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Create & Open Album ♡</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
