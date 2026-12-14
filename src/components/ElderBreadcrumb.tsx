'use client';

import React from 'react';
import Link from 'next/link';
import { Home, ChevronRight, ArrowLeft } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface ElderBreadcrumbProps {
  items: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
}

export default function ElderBreadcrumb({ items, backHref, backLabel }: ElderBreadcrumbProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-floral-petal/80">
      {/* Back button with large touch target */}
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-floral-ivory hover:bg-floral-petal border border-floral-rose/30 text-floral-text text-sm font-semibold shadow-delicate transition-all hover:-translate-x-0.5 active:translate-x-0"
        >
          <ArrowLeft className="w-4 h-4 text-floral-dusty" />
          <span>{backLabel || 'Back'}</span>
        </Link>
      )}

      {/* Breadcrumb path */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-floral-text/70 flex-wrap">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:text-floral-berry hover:bg-floral-petal/50 transition-colors font-medium"
        >
          <Home className="w-4 h-4 text-floral-dusty" />
          <span>Home</span>
        </Link>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <React.Fragment key={index}>
              <ChevronRight className="w-3.5 h-3.5 text-floral-rose/60 flex-shrink-0" />
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="px-2 py-1 rounded-md hover:text-floral-berry hover:bg-floral-petal/50 transition-colors font-medium truncate max-w-[200px]"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="font-semibold text-floral-berry px-2 py-1 truncate max-w-[240px]">
                  {item.label}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
