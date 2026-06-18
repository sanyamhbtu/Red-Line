import React from 'react';

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'gold';
  rotate?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', rotate = false, children, className = '' }: BadgeProps) {
  const variants = {
    default: 'bg-rust-pale text-rust border-rust-light',
    success: 'bg-[#EAF2EE] text-forest border-forest-light',
    warning: 'bg-gold-pale text-[#8B5E1A] border-[#D4A860]',
    error:   'bg-rust-pale text-rust border-rust-light',
    info:    'bg-[#E8EEF5] text-[#1A3A5C] border-[#9AB2CC]',
    gold:    'bg-gold-pale text-[#7A5A1A] border-[#D4A860]',
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase border rounded-sm ${variants[variant]} ${rotate ? 'stamp-badge' : ''} ${className}`}
    >
      {children}
    </span>
  );
}
