import React from 'react';

// Minimalist 5-petal botanical flower icon (crisp vector line-art)
export function FlowerIcon({ className = "w-4 h-4 text-floral-dusty" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* 5 delicate oval petals radiating from center */}
      <circle cx="12" cy="12" r="2.2" fill="#FFFDF9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 2.5C10.8 4.2 10.8 6.5 12 7.8C13.2 6.5 13.2 4.2 12 2.5Z" />
      <path d="M21 9C19.2 8 17 8.5 16 10C17.5 11 19.8 10.5 21 9Z" />
      <path d="M17.5 19.5C16.8 17.8 15 16.5 13.2 17.2C14 18.8 15.8 20.2 17.5 19.5Z" />
      <path d="M6.5 19.5C8.2 20.2 10 18.8 10.8 17.2C9 16.5 7.2 17.8 6.5 19.5Z" />
      <path d="M3 9C4.2 10.5 6.5 11 8 10C7 8.5 4.8 8 3 9Z" />
    </svg>
  );
}

// Delicate botanical leaf sprig
export function BotanicalSprig({ className = "w-4 h-4 text-floral-botanical" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 21C6 17 10 13 19 5" />
      <path d="M19 5C14.5 4.5 12 7 13 11C15 11 18 9 19 5Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M13 13C9 13.5 7.5 16 8.5 19C10.5 18.5 12.5 16 13 13Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M10 9C7 10 6 12 7 14.5C8.5 14 10.5 12 10 9Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M15 8C17 6.5 18 4 19 5C19 6.5 18 8.5 15 8Z" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

// Delicate floral corner decoration for cards and hero sections
export function FloralCorner({ className = "w-16 h-16 text-floral-dusty/40" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Corner curving stem */}
      <path d="M4 76C12 50 30 20 76 4" strokeWidth="1.5" />
      {/* Flower bud near top */}
      <path d="M68 12C63 8 62 3 67 4C72 5 74 10 68 12Z" fill="currentColor" fillOpacity="0.3" />
      <circle cx="68" cy="10" r="1.5" fill="currentColor" />
      {/* Leaves branching out */}
      <path d="M50 26C45 20 40 22 42 27C44 32 49 30 50 26Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M26 50C20 45 22 40 27 42C32 44 30 49 26 50Z" fill="currentColor" fillOpacity="0.25" />
      {/* Delicate tiny petal offshoots */}
      <path d="M38 38C34 32 30 33 32 37C34 40 37 39 38 38Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M12 68C8 63 3 62 4 67C5 72 10 74 12 68Z" fill="currentColor" fillOpacity="0.3" />
    </svg>
  );
}

// Refined botanical divider (--- ✿ ---)
export function FloralDivider({ text, className = "my-8" }: { text?: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-floral-rose/60 to-floral-dusty/80" />
      <div className="inline-flex items-center gap-2 text-floral-dusty px-2">
        <BotanicalSprig className="w-3.5 h-3.5 rotate-[-25deg] text-floral-botanical/70" />
        {text ? (
          <span className="font-serif italic text-xs tracking-wider text-floral-text/80">
            {text}
          </span>
        ) : (
          <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
        )}
        <BotanicalSprig className="w-3.5 h-3.5 scale-x-[-1] rotate-[-25deg] text-floral-botanical/70" />
      </div>
      <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-floral-rose/60 to-floral-dusty/80" />
    </div>
  );
}

// Delicate botanical petal accent for background ambiance
export function PetalBackgroundAccent({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none absolute ${className}`}>
      <svg width="120" height="120" viewBox="0 0 100 100" fill="none" className="opacity-35 text-floral-rose">
        <path
          d="M50 15C65 25 75 45 70 65C65 85 45 90 30 80C15 70 10 50 20 30C30 10 45 10 50 15Z"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <path
          d="M50 15C52 35 48 55 30 80"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeDasharray="2 3"
          strokeOpacity="0.3"
        />
      </svg>
    </div>
  );
}
