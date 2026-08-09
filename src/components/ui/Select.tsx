'use client';

import { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  hint?: React.ReactNode;
  error?: string;
  containerClassName?: string;
  className?: string;
  options: SelectOption[];
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  id?: string;
}

export default function Select({
  label,
  hint,
  error,
  containerClassName = '',
  className = '',
  options,
  placeholder,
  value,
  onChange,
  id: externalId,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoId = useId();
  const selectId = externalId ?? autoId;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={containerClassName} ref={containerRef}>
      {(label || hint) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <label htmlFor={selectId} className="block text-sm font-medium text-zinc-300">
              {label}
            </label>
          )}
          {hint && <div className="text-xs">{hint}</div>}
        </div>
      )}
      <div className="relative">
        <button
          type="button"
          id={selectId}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full bg-[#121212] border ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
              : isOpen
              ? 'border-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/30'
              : 'border-zinc-800 hover:border-zinc-700'
          } rounded-xl px-4 py-3 text-left focus:outline-none transition-all duration-200 text-sm flex items-center justify-between ${className}`}
        >
          <span className={selectedOption ? 'text-zinc-100' : 'text-zinc-500'}>
            {selectedOption ? selectedOption.label : placeholder || 'Select...'}
          </span>
          <ChevronDown
            size={16}
            className={`text-zinc-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <div className="absolute z-[100] w-full mt-2 bg-[#1a1a1a] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden py-1 max-h-60 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-zinc-800 ${
                  value === opt.value ? 'text-[var(--brand-primary)] bg-zinc-800/50' : 'text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && error.trim() && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
