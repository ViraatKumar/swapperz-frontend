'use client';

import { forwardRef, useId } from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: React.ReactNode;
  error?: string;
  containerClassName?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, hint, error, containerClassName = '', className = '', id: externalId, ...props },
    ref
  ) => {
    const autoId = useId();
    const textareaId = externalId ?? autoId;

    return (
      <div className={containerClassName}>
        {(label || hint) && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
            {label && (
              <label htmlFor={textareaId} style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {label}
              </label>
            )}
            {hint && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{hint}</div>}
          </div>
        )}
        <div style={{ position: 'relative' }}>
          <textarea
            ref={ref}
            id={textareaId}
            className={`input-field ${className}`}
            style={{
              resize: 'vertical',
              minHeight: '80px',
              ...(error ? { borderColor: 'var(--error)' } : {})
            }}
            {...props}
          />
        </div>
        {error && error.trim() && (
          <p className="error-text" style={{ marginTop: '0.25rem' }}>{error}</p>
        )}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export default Textarea;
