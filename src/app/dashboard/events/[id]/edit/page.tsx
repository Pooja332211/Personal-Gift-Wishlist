'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Calendar, MapPin, ArrowLeft, Loader2, Coins } from 'lucide-react';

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

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
  { code: 'CAD', symbol: '$' },
  { code: 'AUD', symbol: '$' },
  { code: 'JPY', symbol: '¥' },
  { code: 'SGD', symbol: '$' },
  { code: 'AED', symbol: 'AED' },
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
  const [error, setError] = useState('');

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PUT',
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
        setError(data.error || 'Failed to update event');
      } else {
        router.push(`/dashboard/events/${eventId}/wishlist`);
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setSaving(false);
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
            Registry Settings
          </span>
          <h1 className="font-serif text-3xl font-bold text-ink-950">Edit Event</h1>
          <p className="text-sm text-taupe-600">Update event details and guest welcome note.</p>
        </div>

        {error && (
          <div className="p-3 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-soft space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Event Name</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Celebration Date</label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Location</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">Cover Banner Image URL</label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">Welcome Note for Guests</label>
            <textarea
              rows={3}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-cream-200">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-5 py-2.5 rounded-full border border-cream-300 text-taupe-700 text-xs font-semibold hover:bg-cream-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
