'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Calendar, Image as ImageIcon, MapPin, ArrowLeft, Loader2, Sparkles, Coins } from 'lucide-react';

const EVENT_TYPES = [
  'Birthday',
  'Engagement',
  'Wedding',
  'Anniversary',
  'Baby shower',
  'Graduation',
  'Housewarming',
  'Festival',
  'Other',
];

const PRESET_COVERS = [
  {
    name: 'Celebration Confetti',
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Floral Romance',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Warm Dinner & Candles',
    url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Botanical & Books',
    url: 'https://images.unsplash.com/photo-1507842229458-7c4a1795c477?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function NewEventPage() {
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Birthday');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [coverImage, setCoverImage] = useState(PRESET_COVERS[0].url);
  const [welcomeMessage, setWelcomeMessage] = useState(
    "Thank you for celebrating with me! If you're thinking of getting me a gift, I've made a little wishlist of things I would genuinely love. Please choose whatever feels comfortable within your budget ♡"
  );
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) {
      setError('Event title and date are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          event_type: eventType,
          event_date: eventDate,
          location,
          description,
          cover_image: coverImage,
          welcome_message: welcomeMessage,
          currency,
          is_public: isPublic,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create event');
      } else {
        window.location.href = `/dashboard/events/${data.event.id}/wishlist`;
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <a
          href="/dashboard/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-taupe-600 hover:text-ink-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to events</span>
        </a>

        <div className="space-y-1">
          <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
            Celebrate In Style
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
            Create an Event Registry
          </h1>
          <p className="text-sm text-taupe-600">
            Create a dedicated wishlist for your upcoming celebration and get a unique link to share with guests.
          </p>
        </div>

        {error && (
          <div className="p-3 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-soft space-y-6">
          {/* Title & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">
                Event Name <span className="text-coral-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Summer Garden Party, 30th Birthday, Wedding Registry"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date, Location, Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">
                Celebration Date <span className="text-coral-500">*</span>
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Event Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
                <option value="CAD">CAD ($)</option>
                <option value="AUD">AUD ($)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="SGD">SGD ($)</option>
                <option value="AED">AED (د.إ)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Location (Optional)</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Terrace Garden"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-ink-900">Cover Banner Image</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
              {PRESET_COVERS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCoverImage(preset.url)}
                  className={`h-20 rounded-xl overflow-hidden relative border-2 transition-all ${
                    coverImage === preset.url ? 'border-coral-500 shadow-delicate ring-2 ring-coral-200' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 right-1 text-[9px] font-semibold text-white bg-black/50 px-1 py-0.5 rounded truncate">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
            <input
              type="url"
              placeholder="Or paste custom image web link (https://...)"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
            />
          </div>

          {/* Welcome Message for Guests */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">
              Personal Welcome Note for Guests
            </label>
            <textarea
              rows={3}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
            />
            <p className="text-[11px] text-taupe-500">
              Guests will read this message at the top of your public wishlist page.
            </p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">Optional Event Description</label>
            <textarea
              rows={2}
              placeholder="Additional details about your gathering or dress code..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
            />
          </div>

          {/* Submit buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-cream-200">
            <a
              href="/dashboard/events"
              className="px-5 py-2.5 rounded-full border border-cream-300 text-taupe-700 text-xs font-semibold hover:bg-cream-100 transition-colors"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save & Continue to Wishlist ♡</span>
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
