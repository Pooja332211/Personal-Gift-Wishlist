'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getEventTheme, EVENT_THEMES } from '@/lib/eventThemes';
import { FlowerIcon, BotanicalSprig } from '@/components/FloralDecorations';
import { Calendar, MapPin, ArrowLeft, Loader2, Coins, Sparkles, Image as ImageIcon, Trash2 } from 'lucide-react';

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

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id as string;

  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Birthday');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [deleting, setDeleting] = useState(false);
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

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to permanently delete "${title}" and all its wishlist items?`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/events/${eventId}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/dashboard/events');
      } else {
        setError('Failed to delete celebration registry');
      }
    } catch {
      setError('Error deleting event');
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    if (!eventId) return;
    fetch(`/api/events/${eventId}`)
      .then((res) => {
        if (!res.ok) {
          window.location.href = '/dashboard/events';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.event) {
          setTitle(data.event.title || '');
          setEventType(data.event.event_type || 'Birthday');
          setEventDate(data.event.event_date || '');
          setLocation(data.event.location || '');
          setDescription(data.event.description || '');
          setCoverImage(data.event.cover_image || '');
          setWelcomeMessage(data.event.welcome_message || '');
          setCurrency(data.event.currency || 'USD');
          setIsPublic(data.event.is_public === 1);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [eventId]);

  const currentTheme = getEventTheme(eventType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PUT',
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
        setError(data.error || 'Failed to update event');
      } else {
        router.push(`/dashboard/events/${eventId}/wishlist`);
      }
    } catch (err) {
      setError('An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-floral-ivory flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-floral-berry" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-floral-ivory flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <a
          href="/dashboard/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-floral-text/75 hover:text-floral-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to celebrations</span>
        </a>

        <div className="space-y-1">
          <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
            <BotanicalSprig className="w-4 h-4 text-floral-botanical" />
            <span>Registry Settings ✿</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
            Edit Celebration Registry
          </h1>
          <p className="text-sm text-floral-text/75 italic font-serif">
            &ldquo;Little wishes. Beautiful moments.&rdquo; Update your event date, theme, and greeting message.
          </p>
        </div>

        {error && (
          <div className="p-3.5 text-xs bg-red-50 border border-red-200 text-red-800 rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 1. Theme & Event Type */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-floral-rose/30 shadow-delicate space-y-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-floral-dusty block">
              Celebration Type
            </label>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPES.map((t) => {
                const isSelected = eventType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setEventType(t);
                      const th = getEventTheme(t);
                      if (th.covers[0]) setCoverImage(th.covers[0].url);
                    }}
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
          </div>

          {/* 2. Core Event Fields */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-floral-rose/30 shadow-delicate space-y-6">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-floral-text">
                Celebration Name <span className="text-floral-berry">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text"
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
                <label className="text-xs font-semibold text-floral-text">Currency</label>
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
                <label className="text-xs font-semibold text-floral-text">Location</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-floral-dusty absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text"
                  />
                </div>
              </div>
            </div>

            {/* Cover image preview & selector */}
            <div className="space-y-2 pt-2 border-t border-floral-rose/20">
              <label className="text-xs font-semibold text-floral-text">Cover Banner</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {currentTheme.covers.map((cov, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCoverImage(cov.url)}
                    className={`h-24 rounded-2xl overflow-hidden relative border-2 transition-all ${
                      coverImage === cov.url
                        ? 'border-floral-berry shadow-delicate ring-2 ring-floral-rose/50'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={cov.url} alt={cov.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1.5 left-1.5 right-1.5 text-[10px] font-semibold text-white bg-black/60 px-1.5 py-0.5 rounded truncate">
                      {cov.name}
                    </span>
                  </button>
                ))}
              </div>
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Custom image link (https://...)"
                  className="w-full sm:flex-1 px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose focus:bg-white outline-none text-floral-text"
                />
                <label className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-floral-petal/30 hover:bg-floral-petal text-floral-text border border-floral-rose/30 text-xs font-semibold cursor-pointer shadow-delicate flex items-center justify-center gap-1.5 transition-colors shrink-0">
                  {uploadingCover ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-floral-berry" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-floral-dusty" />
                  )}
                  <span>{uploadingCover ? 'Uploading...' : 'Upload Cover'}</span>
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

          {/* 3. Welcome Message */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-floral-rose/30 shadow-delicate space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-floral-text">
                Personal Welcome Note for Guests
              </label>
              <textarea
                rows={3}
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-xs sm:text-sm focus:border-floral-rose focus:bg-white outline-none leading-relaxed text-floral-text"
              />
            </div>
          </div>

          {/* Save & Danger Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-floral-rose/25">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || saving}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>Delete Celebration Registry</span>
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <a
                href={`/dashboard/events/${eventId}/wishlist`}
                className="px-6 py-3 rounded-full border border-floral-rose/30 text-floral-text/75 text-xs font-semibold hover:bg-floral-petal/30 transition-colors"
              >
                Cancel
              </a>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Changes ♡</span>
              </button>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
