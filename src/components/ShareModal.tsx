'use client';

import React, { useState, useEffect } from 'react';
import { X, Copy, Check, MessageCircle, QrCode, ExternalLink, Download } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: {
    id: string;
    title: string;
    slug: string;
    owner_name?: string;
  };
}

export default function ShareModal({ isOpen, onClose, event }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const guestUrl = `${origin}/w/${event.slug}`;
  const ownerName = event.owner_name || 'The host';

  const whatsappMessage = `Hi! ${ownerName} has shared a wishlist for ${event.title}. If you're thinking of getting a gift, here is a little list of things they would love ♡ ${guestUrl}`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappMessage)}`;

  useEffect(() => {
    if (isOpen && !qrDataUrl) {
      setLoadingQr(true);
      fetch(`/api/qr?text=${encodeURIComponent(guestUrl)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.dataUrl) setQrDataUrl(data.dataUrl);
        })
        .catch(console.error)
        .finally(() => setLoadingQr(false));
    }
  }, [isOpen, guestUrl, qrDataUrl]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(guestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const downloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${event.slug}-qr-code.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink-950/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-8 shadow-soft-xl border border-cream-300 relative space-y-6 my-6 max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-taupe-400 hover:text-ink-900 hover:bg-cream-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 text-center">
          <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">Share Registry</span>
          <h3 className="font-serif text-2xl font-bold text-ink-900">{event.title}</h3>
          <p className="text-sm text-taupe-600">
            Share this link with your friends and family so they can choose gifts with confidence.
          </p>
        </div>

        {/* Copy Link Input */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-taupe-500">
            Wishlist URL
          </label>
          <div className="flex items-center gap-2 bg-cream-100 border border-cream-300 rounded-2xl p-1.5 pl-3.5">
            <input
              type="text"
              readOnly
              value={guestUrl}
              className="bg-transparent text-sm text-ink-900 flex-1 outline-none truncate font-mono text-xs"
            />
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                copied
                  ? 'bg-mint-600 text-white'
                  : 'bg-white hover:bg-cream-200 text-ink-900 border border-cream-300 shadow-delicate'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Share Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-medium text-sm transition-all shadow-soft"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>

          <a
            href={`/w/${event.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-cream-200 hover:bg-cream-300 text-ink-900 font-medium text-sm transition-all border border-cream-300"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Preview Guest</span>
          </a>
        </div>

        {/* QR Code Section */}
        <div className="bg-cream-100/70 border border-cream-300/80 rounded-2xl p-4 text-center space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-taupe-600 flex items-center gap-1.5">
              <QrCode className="w-4 h-4 text-coral-500" />
              <span>Event QR Code</span>
            </span>
            {qrDataUrl && (
              <button
                onClick={downloadQr}
                className="text-xs font-medium text-coral-600 hover:text-coral-700 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            )}
          </div>

          <div className="flex justify-center p-2 bg-white rounded-xl border border-cream-200 shadow-delicate">
            {loadingQr ? (
              <div className="w-44 h-44 flex items-center justify-center text-xs text-taupe-400">
                Generating QR code...
              </div>
            ) : qrDataUrl ? (
              <img src={qrDataUrl} alt="QR Code" className="w-44 h-44 rounded-lg object-contain" />
            ) : (
              <div className="w-44 h-44 flex items-center justify-center text-xs text-taupe-400">
                QR Unavailable
              </div>
            )}
          </div>
          <p className="text-[11px] text-taupe-500">
            Print this on invitations or display it at your celebration entrance.
          </p>
        </div>
      </div>
    </div>
  );
}
