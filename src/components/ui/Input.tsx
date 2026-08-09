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
      <div className={containerClassName} style={{ marginBottom: '1rem' }}>
        {(label || hint) && (
          <div className="flex-between">
            {label && (
              <label htmlFor={inputId} className="form-label" style={{ marginBottom: 0 }}>
                {label}
              </label>
            )}
            {hint && <div style={{ fontSize: '0.75rem' }}>{hint}</div>}
          </div>
        )}
        <div style={{ position: 'relative', marginTop: '0.25rem' }}>
          <input
            ref={ref}
            id={inputId}
            className={`input-field ${className}`}
            style={{ 
              borderColor: error ? 'var(--error)' : undefined, 
              paddingRight: suffix ? '2.5rem' : undefined 
            }}
            {...props}
          />
          {suffix && (
            <div style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center' }}>
              {suffix}
            </div>
          )}
        </div>
        {error && error.trim() && <p className="error-text">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export default Input;
