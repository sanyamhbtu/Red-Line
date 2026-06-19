'use client';
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-sans font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust';

  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-sm',
    md: 'px-6 py-2.5 text-[15px] rounded-sm',
    lg: 'px-8 py-3 text-base rounded-sm',
  };

  const variants = {
    primary:
      'bg-rust text-white shadow-[0_2px_0_#9B4A28] hover:bg-[#9B4A28] hover:-translate-y-0.5 hover:shadow-[0_8px_18px_-6px_rgba(184,92,56,0.6)] active:translate-y-0 active:scale-[0.98]',
    secondary:
      'bg-transparent border-[1.5px] border-ink text-ink hover:bg-ink hover:text-white hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
    ghost: 'bg-transparent text-ink hover:text-rust hover:underline',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
          {children}
        </span>
      ) : children}
    </button>
  );
}
