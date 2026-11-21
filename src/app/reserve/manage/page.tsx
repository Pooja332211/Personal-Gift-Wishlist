'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Heart,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldCheck,
  Loader2,
  Gift,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

function ManageReservationContent() {
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get('token') || '';

  const [tokenInput, setTokenInput] = useState(tokenParam);
  const [reservation, setReservation] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fetchReservation = async (t: string) => {
    if (!t.trim()) return;
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const res = await fetch(`/api/public/reservation/${encodeURIComponent(t.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Reservation not found. Please verify your link or code.');
        setReservation(null);
      } else {
        setReservation(data.reservation);
      }
    } catch (err) {
      setError('Failed to fetch reservation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tokenParam) {
      setTokenInput(tokenParam);
      fetchReservation(tokenParam);
    }
  }, [tokenParam]);

  const handleCancelReservation = async () => {
    if (!confirm('Are you sure you want to cancel this reservation? The gift will become available again for other guests.')) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/public/reservation/${encodeURIComponent(tokenInput.trim())}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMessage(data.message || 'Your reservation has been cancelled. The gift is now available again.');
        setReservation((prev: any) => ({ ...prev, status: 'cancelled' }));
      } else {
        setError(data.error || 'Failed to cancel reservation');
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkPurchased = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/public/reservation/${encodeURIComponent(tokenInput.trim())}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'purchased' }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMessage('Marked as purchased! Thank you ♡');
        setReservation((prev: any) => ({ ...prev, status: 'purchased' }));
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <main className="flex-1 max-w-xl w-full mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-blush-100 border border-blush-300 text-rose-500 mx-auto flex items-center justify-center mb-2">
          <Gift className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-ink-950">Manage Reservation</h1>
        <p className="text-sm text-taupe-600">
          View, update, or cancel your gift reservation.
        </p>
      </div>

      {/* Token Search Bar */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate space-y-3">
        <label className="text-xs font-semibold text-ink-900 block">
          Reservation Token / Secret Link Code
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Paste your reservation token here..."
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs font-mono focus:border-rose-400 focus:bg-white outline-none"
          />
          <button
            onClick={() => fetchReservation(tokenInput)}
            disabled={loading || !tokenInput.trim()}
            className="px-5 py-2.5 rounded-xl bg-ink-900 hover:bg-ink-950 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Find'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Reservation Details */}
      {reservation && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-soft space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-cream-200">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-rose-500 block">
                Registry
              </span>
              <h3 className="font-serif font-bold text-base text-ink-950">
                {reservation.event_title}
              </h3>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                reservation.status === 'cancelled'
                  ? 'bg-rose-50 text-rose-600 border border-rose-200'
                  : reservation.status === 'purchased'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-blush-100 text-rose-700 border border-blush-300'
              }`}
            >
              {reservation.status === 'cancelled'
                ? 'Cancelled'
                : reservation.status === 'purchased'
                ? 'Purchased'
                : 'Active Reservation'}
            </span>
          </div>

          <div className="flex gap-4 items-center p-3.5 bg-cream-50 rounded-2xl border border-cream-200">
            {reservation.item_image ? (
              <img
                src={reservation.item_image}
                alt={reservation.item_title}
                className="w-16 h-16 rounded-xl object-cover border border-cream-300 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-cream-200 border border-cream-300 flex items-center justify-center text-taupe-400 text-xs shrink-0">
                Gift
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-serif font-bold text-sm text-ink-900 truncate">
                {reservation.item_title}
              </h4>
              {reservation.price && (
                <p className="text-xs font-semibold text-taupe-600 mt-0.5">
                  {reservation.currency || 'USD'} ${reservation.price}
                </p>
              )}
            </div>
          </div>

          {reservation.personal_message && (
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-taupe-500 uppercase tracking-wider">
                Your Secret Message
              </span>
              <p className="text-xs italic text-taupe-700 bg-blush-50/60 p-3 rounded-xl border border-blush-200">
                &quot;{reservation.personal_message}&quot;
              </p>
            </div>
          )}

          {/* Action buttons */}
          {reservation.status !== 'cancelled' && (
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              {reservation.status !== 'purchased' && (
                <button
                  onClick={handleMarkPurchased}
                  disabled={actionLoading}
                  className="flex-1 py-3 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-soft transition-colors flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark as Purchased</span>
                </button>
              )}

              <button
                onClick={handleCancelReservation}
                disabled={actionLoading}
                className="flex-1 py-3 px-4 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Reservation</span>
              </button>
            </div>
          )}

          {reservation.event_slug && (
            <div className="pt-3 text-center border-t border-cream-200">
              <a
                href={`/w/${reservation.event_slug}`}
                className="text-xs font-semibold text-rose-600 hover:underline flex items-center justify-center gap-1"
              >
                <span>Return to Wishlist Page</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default function ManageReservationPage() {
  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="py-20 text-center text-xs text-taupe-400">Loading reservation...</div>}>
        <ManageReservationContent />
      </Suspense>
      <Footer />
    </div>
  );
}
