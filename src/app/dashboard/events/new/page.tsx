'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getEventTheme, EVENT_THEMES } from '@/lib/eventThemes';
import {
  Calendar,
  Image as ImageIcon,
  MapPin,
  ArrowLeft,
  Loader2,
  Sparkles,
  Coins,
  Heart,
  Eye,
  CheckCircle2,
} from 'lucide-react';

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

export default function NewEventPage() {
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Birthday');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [coverImage, setCoverImage] = useState(
    EVENT_THEMES.Birthday.covers[0]?.url || 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80'
  );
  const [welcomeMessage, setWelcomeMessage] = useState(
    "Thank you so much for celebrating with me! If you're thinking of getting me a gift, I've curated a few ideas I would genuinely love. Please choose whatever feels comfortable within your budget — your presence is the greatest gift! ♡"
  );
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle changing event type - also update preset cover options
  const handleTypeChange = (newType: string) => {
    setEventType(newType);
    const theme = getEventTheme(newType);
    if (theme.covers.length > 0) {
      setCoverImage(theme.covers[0].url);
    }
  };

  const currentTheme = getEventTheme(eventType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) {
      setError('Event title and celebration date are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          event_type: eventType,
          event_date: eventDate,
          location: location.trim() || null,
          description: description.trim() || null,
          cover_image: coverImage,
          welcome_message: welcomeMessage.trim(),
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
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <a
          href="/dashboard/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-taupe-600 hover:text-ink-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all celebrations</span>
        </a>

        <div className="space-y-1">
          <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Celebrate Life Milestones</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
            Create an Event Registry
          </h1>
          <p className="text-sm text-taupe-600">
            Set up your celebration, pick a theme, and get a unique link to share with loved ones.
          </p>
        </div>

        {error && (
          <div className="p-3.5 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Card: Celebration Type Selector */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-delicate space-y-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-taupe-500 block">
              1. Choose Celebration Type
            </label>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPES.map((t) => {
                const isSelected = eventType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeChange(t)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-ink-900 text-white shadow-delicate ring-2 ring-coral-300'
                        : 'bg-cream-100 hover:bg-cream-200 text-taupe-700 border border-cream-300'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-taupe-500 italic">
              Theme: {currentTheme.tagline}
            </p>
          </div>

          {/* Card: Event Core Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-delicate space-y-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-taupe-500 block">
              2. Event Details
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">
                Celebration Name <span className="text-coral-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Maya's 28th Birthday, Summer Housewarming, Our Wedding Registry"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">
                  Event Date <span className="text-coral-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Registry Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="CAD">CAD (CA$)</option>
                  <option value="AUD">AUD (A$)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="SGD">SGD (S$)</option>
                  <option value="AED">AED (AED)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Location (Optional)</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="e.g. Garden Rooftop, Brooklyn"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Curated Cover Image Presets for this Theme */}
            <div className="space-y-2 pt-2 border-t border-cream-200">
              <label className="text-xs font-semibold text-ink-900">
                Cover Photo (Curated for {eventType})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {currentTheme.covers.map((cov, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCoverImage(cov.url)}
                    className={`h-24 rounded-2xl overflow-hidden relative border-2 transition-all ${
                      coverImage === cov.url
                        ? 'border-coral-500 shadow-delicate ring-2 ring-coral-200'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={cov.url} alt={cov.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1.5 left-1.5 right-1.5 text-[10px] font-semibold text-white bg-black/60 backdrop-blur-xs px-1.5 py-0.5 rounded-md truncate">
                      {cov.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <input
                  type="url"
                  placeholder="Or paste any custom image link (https://...)"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card: Welcome Message for Guests */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-delicate space-y-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-taupe-500 block">
              3. Guest Experience Note
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">
                Warm Welcome Message for Guests
              </label>
              <textarea
                rows={3}
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs sm:text-sm focus:border-coral-400 focus:bg-white outline-none leading-relaxed"
              />
              <p className="text-[11px] text-taupe-500">
                This heartfelt note greets guests right at the top of your public wishlist page.
              </p>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <a
              href="/dashboard/events"
              className="px-6 py-3 rounded-full border border-cream-300 text-taupe-700 text-xs font-semibold hover:bg-cream-100 transition-colors"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save & Add Gifts You Love ♡</span>
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
