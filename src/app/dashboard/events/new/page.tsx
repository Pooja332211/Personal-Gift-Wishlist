'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getEventTheme, EVENT_THEMES } from '@/lib/eventThemes';
import { FlowerIcon, BotanicalSprig } from '@/components/FloralDecorations';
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
  'Retirement',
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
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError('');
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: data });
      const resJson = await res.json();
      if (res.ok && resJson.url) {
        setCoverImage(resJson.url);
      } else {
        setError(resJson.error || 'Failed to upload cover image');
      }
    } catch {
      setError('Error uploading cover photo');
    } finally {
      setUploadingCover(false);
    }
  };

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
    <div className="min-h-screen bg-floral-ivory flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <a
          href="/dashboard/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-floral-text/75 hover:text-floral-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all celebrations</span>
        </a>

        <div className="space-y-1">
          <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
            <BotanicalSprig className="w-4 h-4 text-floral-botanical" />
            <span>Celebrate Life Milestones ✿</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
            Create an Event Registry
          </h1>
          <p className="text-sm text-floral-text/75 italic font-serif">
            &ldquo;Every celebration deserves a little magic.&rdquo; Set up your celebration, pick a theme, and invite your guests.
          </p>
        </div>

        {error && (
          <div className="p-3.5 text-xs bg-red-50 border border-red-200 text-red-800 rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Card: Celebration Type Selector */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-floral-rose/30 shadow-delicate space-y-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-floral-dusty block">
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
                        ? 'bg-gradient-to-r from-floral-berry to-floral-dusty text-white shadow-delicate ring-2 ring-floral-rose/50'
                        : 'bg-floral-petal/30 hover:bg-floral-petal text-floral-text border border-floral-rose/30'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-floral-text/70 italic font-serif">
              Theme: {currentTheme.tagline}
            </p>
          </div>

          {/* Card: Event Core Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-floral-rose/30 shadow-delicate space-y-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-floral-dusty block">
              2. Event Details
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-floral-text">
                Celebration Name <span className="text-floral-berry">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Maya's 28th Birthday, Summer Housewarming, Our Wedding Registry"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none transition-all text-floral-text"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-floral-text">
                  Event Date <span className="text-floral-berry">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-floral-text">Registry Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text"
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
                <label className="text-xs font-semibold text-floral-text">Location (Optional)</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-floral-dusty absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="e.g. Garden Rooftop, Brooklyn"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text"
                  />
                </div>
              </div>
            </div>

            {/* Curated Cover Image Presets for this Theme */}
            <div className="space-y-2 pt-2 border-t border-floral-rose/20">
              <label className="text-xs font-semibold text-floral-text">
                Cover Photo (Curated for {eventType})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {currentTheme.covers.map((cov, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCoverImage(cov.url)}
                    className={`h-28 sm:h-32 rounded-2xl overflow-hidden relative border-2 transition-all group ${
                      coverImage === cov.url
                        ? 'border-floral-berry shadow-soft ring-2 ring-floral-rose/50'
                        : 'border-floral-rose/25 opacity-80 hover:opacity-100 hover:border-floral-rose/50'
                    }`}
                  >
                    <img src={cov.url} alt={cov.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2 right-2 text-[11px] font-semibold text-white truncate text-left">
                      {cov.name}
                    </span>
                    {coverImage === cov.url && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-floral-berry text-white flex items-center justify-center shadow-delicate">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="url"
                  placeholder="Or paste any custom image link (https://...)"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full sm:flex-1 px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose focus:bg-white outline-none text-floral-text"
                />
                <label className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-floral-petal/30 hover:bg-floral-petal text-floral-text border border-floral-rose/30 text-xs font-semibold cursor-pointer shadow-delicate flex items-center justify-center gap-1.5 transition-colors shrink-0">
                  {uploadingCover ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-floral-berry" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-floral-dusty" />
                  )}
                  <span>{uploadingCover ? 'Uploading...' : 'Upload Cover Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    disabled={uploadingCover}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Card: Welcome Message for Guests */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-floral-rose/30 shadow-delicate space-y-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-floral-dusty block">
              3. Guest Experience Note
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-floral-text">
                Warm Welcome Message for Guests
              </label>
              <textarea
                rows={3}
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-xs sm:text-sm focus:border-floral-rose focus:bg-white outline-none leading-relaxed text-floral-text"
              />
              <p className="text-[11px] text-floral-text/70 italic font-serif">
                This heartfelt note greets guests right at the top of your public wishlist page.
              </p>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <a
              href="/dashboard/events"
              className="px-6 py-3 rounded-full border border-floral-rose/30 text-floral-text/75 text-xs font-semibold hover:bg-floral-petal/30 transition-colors"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2 disabled:opacity-50"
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
