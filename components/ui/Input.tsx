import React from 'react';
import { InfoTip } from './InfoTip';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  info?: string;
}

export function Input({ label, error, hint, info, id, className = '', ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-center gap-1.5">
          <label htmlFor={inputId} className="label-text">
            {label}
          </label>
          {info && <InfoTip text={info} />}
        </div>
      )}
      <input
        id={inputId}
        className={`bg-paper border-[1.5px] rounded-sm px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint transition-colors
          ${error ? 'border-rust focus:outline-rust' : 'border-border focus:border-rust focus:outline-none focus:ring-2 focus:ring-rust focus:ring-offset-0'}
          ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-ink-faint">{hint}</p>}
      {error && <p className="text-xs text-rust">{error}</p>}
    </div>
  );
}
