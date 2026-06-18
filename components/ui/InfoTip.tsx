'use client';

import { useState } from 'react';

export function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label="More information"
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        className="w-[15px] h-[15px] rounded-full border border-ink-faint text-ink-faint text-[10px] font-semibold leading-none flex items-center justify-center hover:border-rust hover:text-rust transition-colors cursor-help"
      >
        i
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-40 w-60 paper-card p-3 text-[12px] leading-relaxed text-ink-muted normal-case tracking-normal font-normal shadow-md"
        >
          {text}
        </span>
      )}
    </span>
  );
}
