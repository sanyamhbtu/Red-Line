import React from 'react';
import { InfoTip } from './InfoTip';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  info?: string;
  showCount?: boolean;
  maxLength?: number;
}

export function Textarea({ label, error, hint, info, showCount, maxLength, id, className = '', value, ...props }: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const charCount = typeof value === 'string' ? value.length : 0;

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
      <textarea
        id={inputId}
        value={value}
        maxLength={maxLength}
        className={`bg-paper border-[1.5px] rounded-sm px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint resize-none transition-colors
          ${error ? 'border-rust' : 'border-border focus:border-rust focus:outline-none focus:ring-2 focus:ring-rust'}
          ${className}`}
        {...props}
      />
      <div className="flex justify-between items-center">
        <div>
          {hint && !error && <p className="text-xs text-ink-faint">{hint}</p>}
          {error && <p className="text-xs text-rust">{error}</p>}
        </div>
        {showCount && maxLength && (
          <p className={`text-xs font-mono-ui ${charCount > maxLength * 0.9 ? 'text-rust' : 'text-ink-faint'}`}>
            {charCount}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}
