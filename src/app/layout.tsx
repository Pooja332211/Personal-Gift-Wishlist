import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Giftwish — Gifts you'll love. No guessing. No duplicates.",
  description: "Personal gift wishlists & event gift registries. Share with family and friends on WhatsApp, prevent duplicate gifts, and keep reservations a surprise.",
  keywords: ["gift wishlist", "registry", "birthday wishlist", "wedding registry", "gift reservation", "duplicate prevention registry"],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-cream-100 text-ink-900 antialiased min-h-screen flex flex-col selection:bg-peach-200 selection:text-ink-900">
        {children}
      </body>
    </html>
  );
}
