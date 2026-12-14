'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Users, CheckCircle2, XCircle, Utensils, MessageSquare, Calendar, Copy, Check, ArrowLeft, Loader2, Sparkles, Mail } from 'lucide-react';
import ElderBreadcrumb from '@/components/ElderBreadcrumb';
import { FlowerIcon } from '@/components/FloralDecorations';

export default function EventRsvpsPage() {
  const params = useParams();
  const eventId = params?.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'attending' | 'declined'>('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    fetch(`/api/events/${eventId}/rsvps`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load RSVPs');
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message || 'Error loading responses.'))
      .finally(() => setLoading(false));
  }, [eventId]);

  const copyGuestList = () => {
    if (!data?.rsvps) return;
    const attending = data.rsvps.filter((r: any) => r.status === 'attending');
    const text = attending
      .map((r: any) => `${r.guest_name} (${r.guest_count} guest${r.guest_count > 1 ? 's' : ''})${r.dietary_notes ? ` - Dietary: ${r.dietary_notes}` : ''}`)
      .join('\n');
    navigator.clipboard.writeText(`Guest List for ${data.event?.title}:\n\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <FlowerIcon className="w-8 h-8 text-floral-dusty animate-spin" />
          <p className="font-serif text-lg font-bold">Loading guest RSVP responses...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text p-6">
        <div className="max-w-md mx-auto py-16 text-center space-y-4">
          <p className="font-serif text-2xl font-bold text-red-700">Notice</p>
          <p className="text-floral-text/80">{error || 'Could not load RSVPs.'}</p>
          <Link
            href={`/dashboard/events/${eventId}/wishlist`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-floral-berry text-white font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Celebration</span>
          </Link>
        </div>
      </div>
    );
  }

  const { event, rsvps = [], stats } = data;

  const filtered = rsvps.filter((r: any) => {
    if (filter === 'attending') return r.status === 'attending';
    if (filter === 'declined') return r.status === 'declined';
    return true;
  });

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        <ElderBreadcrumb
          items={[
            { label: 'Celebrations', href: '/dashboard/events' },
            { label: event.title, href: `/dashboard/events/${eventId}/wishlist` },
            { label: 'Guest RSVPs' },
          ]}
          backHref={`/dashboard/events/${eventId}/wishlist`}
          backLabel="Back to Celebration"
        />

        {/* Header */}
        <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 shadow-delicate mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-bold text-floral-text">
              Guest RSVPs & Headcount
            </h1>
            <p className="text-sm text-floral-dusty">
              Responses for <span className="font-bold text-floral-text">{event.title}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={copyGuestList}
              className="px-4 py-2.5 rounded-full bg-white hover:bg-floral-petal border border-floral-rose/30 text-floral-text text-xs font-bold shadow-delicate transition-all flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-floral-berry" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied to Clipboard! ♡' : 'Copy Attending List'}</span>
            </button>

            <Link
              href={`/dashboard/events/${eventId}/invitation`}
              className="px-4 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all"
            >
              Invitation Settings 💌
            </Link>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-2xl p-5 bg-white border border-floral-rose/30 shadow-delicate space-y-1">
            <p className="text-xs font-bold text-floral-dusty uppercase tracking-wider">Total Attending Headcount</p>
            <p className="font-serif text-3xl font-bold text-floral-berry">{stats.totalAttending} Guests</p>
          </div>

          <div className="rounded-2xl p-5 bg-white border border-floral-rose/30 shadow-delicate space-y-1">
            <p className="text-xs font-bold text-floral-dusty uppercase tracking-wider">Total Responses</p>
            <p className="font-serif text-3xl font-bold text-floral-text">{stats.totalResponses} RSVPs</p>
          </div>

          <div className="rounded-2xl p-5 bg-white border border-floral-rose/30 shadow-delicate space-y-1">
            <p className="text-xs font-bold text-floral-dusty uppercase tracking-wider">Regretfully Declined</p>
            <p className="font-serif text-3xl font-bold text-floral-dusty">{stats.totalDeclined}</p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === 'all'
                ? 'bg-floral-berry text-white'
                : 'bg-white text-floral-text/70 border border-floral-rose/20'
            }`}
          >
            All Responses ({rsvps.length})
          </button>
          <button
            onClick={() => setFilter('attending')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === 'attending'
                ? 'bg-floral-berry text-white'
                : 'bg-white text-floral-text/70 border border-floral-rose/20'
            }`}
          >
            Attending ({rsvps.filter((r: any) => r.status === 'attending').length})
          </button>
          <button
            onClick={() => setFilter('declined')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === 'declined'
                ? 'bg-floral-berry text-white'
                : 'bg-white text-floral-text/70 border border-floral-rose/20'
            }`}
          >
            Declined ({rsvps.filter((r: any) => r.status === 'declined').length})
          </button>
        </div>

        {/* Responses List */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-floral-rose/40 max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto">
              <Users className="w-6 h-6 text-floral-dusty" />
            </div>
            <h3 className="font-serif text-xl font-bold text-floral-text">No responses yet</h3>
            <p className="text-xs text-floral-text/70">
              When guests receive your digital invitation, their attendance confirmations will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((r: any) => (
              <div
                key={r.id}
                className="p-5 rounded-2xl bg-white border border-floral-rose/30 shadow-delicate flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-lg text-floral-text">{r.guest_name}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        r.status === 'attending'
                          ? 'bg-floral-sage text-floral-botanical'
                          : 'bg-floral-petal text-floral-berry'
                      }`}
                    >
                      {r.status === 'attending' ? `Attending (${r.guest_count})` : 'Declined'}
                    </span>
                  </div>

                  {r.guest_email && (
                    <p className="text-xs text-floral-dusty flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      <span>{r.guest_email}</span>
                    </p>
                  )}

                  {r.dietary_notes && (
                    <p className="text-xs text-floral-text/80 flex items-center gap-1.5 bg-floral-ivory px-3 py-1 rounded-xl border border-floral-petal inline-block">
                      <Utensils className="w-3.5 h-3.5 text-floral-berry inline-block" />
                      <span><strong>Dietary:</strong> {r.dietary_notes}</span>
                    </p>
                  )}

                  {r.message && (
                    <p className="text-xs text-floral-text/80 italic font-serif bg-floral-petal/30 p-2.5 rounded-xl border border-floral-rose/20">
                      &ldquo;{r.message}&rdquo;
                    </p>
                  )}
                </div>

                <div className="text-xs text-floral-dusty sm:text-right flex-shrink-0">
                  {new Date(r.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: 'numeric',
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
