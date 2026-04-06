'use client';

import { useState, useEffect, useCallback } from 'react';
import type { AuthImage } from '@/lib/authImages';

interface Props {
  images: AuthImage[];
}

export default function AuthImagePanel({ images }: Props) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [next, images.length]);

  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-zinc-900">
      {images.map((img, i) => (
        <div
          key={img.src}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 1 : 0 }}
        >
          {failed[i] ? (
            <div className="w-full h-full bg-gradient-to-br from-violet-900 to-indigo-950" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- needs onError handler to detect broken images and show fallback gradient
            <img
              src={img.src}
              alt={img.alt}
              className="w-full h-full object-cover object-center"
              onLoad={() => setLoaded((l) => ({ ...l, [i]: true }))}
              onError={() => setFailed((f) => ({ ...f, [i]: true }))}
              style={{ display: loaded[i] || i === 0 ? 'block' : 'none' }}
            />
          )}
        </div>
      ))}

      {/* Bottom gradient overlay — keeps dot indicators readable over bright images */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent z-10" />

      {/* Dot indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Go to image ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-5 h-1.5 bg-white'
                  : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
