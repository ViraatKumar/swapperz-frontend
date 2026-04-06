'use client';

import { forwardRef, useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: React.ReactNode;
  error?: string;
  containerClassName?: string;
  /** Rendered inside the input on the right (e.g. show/hide toggle, status icon). */
  suffix?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, hint, error, containerClassName = '', className = '', suffix, id: externalId, ...props },
    ref
  ) => {
    const autoId = useId();
    const inputId = externalId ?? autoId;

    return (
      <div className={containerClassName}>
        {(label || hint) && (
          <div className="flex items-center justify-between mb-1.5">
            {label && (
              <label htmlFor={inputId} className="block text-sm font-medium text-zinc-300">
                {label}
              </label>
            )}
            {hint && <div className="text-xs">{hint}</div>}
          </div>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            className={`w-full bg-zinc-900 border ${
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                : 'border-zinc-800 focus:border-violet-600 focus:ring-violet-600/30'
            } rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 transition-colors text-sm ${
              suffix ? 'pr-10' : ''
            } ${className}`}
            {...props}
          />
          {suffix && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
              {suffix}
            </div>
          )}
        </div>
        {error && error.trim() && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export default Input;
