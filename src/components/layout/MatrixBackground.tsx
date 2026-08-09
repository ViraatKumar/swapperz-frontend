'use client';

import { useEffect, useRef, useState } from 'react';

export default function giMatrixBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    // Check initial state
    const saved = localStorage.getItem('matrix-enabled');
    if (saved !== null) {
      setEnabled(saved === 'true');
    }

    const handleToggle = (e: Event) => {
      const customEvent = e as CustomEvent;
      const isEnabled = customEvent.detail.enabled;
      setEnabled(isEnabled);
      localStorage.setItem('matrix-enabled', String(isEnabled));
    };

    window.addEventListener('matrix-toggle', handleToggle);
    return () => window.removeEventListener('matrix-toggle', handleToggle);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Matrix characters - katakana + latin + numerals
    const matrixChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=<>?';
    const characters = matrixChars.split('');

    const fontSize = 16;
    let columns = canvas.width / fontSize;
    const drops: number[] = [];

    for (let x = 0; x < columns; x++) {
      drops[x] = 1;
    }

    let animationFrameId: number;
    let lastDrawTime = 0;

    const draw = (timestamp: number) => {
      // Throttle to roughly ~30fps for the authentic stuttery matrix look
      if (timestamp - lastDrawTime < 33) {
        animationFrameId = requestAnimationFrame(draw);
        return;
      }
      lastDrawTime = timestamp;

      // Black background with slight opacity to create fading trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Hacker Green text
      ctx.fillStyle = '#0F0';
      ctx.font = fontSize + 'px monospace';

      // Re-calculate columns in case of resize
      columns = canvas.width / fontSize;
      if (drops.length < columns) {
        for (let x = drops.length; x < columns; x++) {
          drops[x] = 1;
        }
      }

      for (let i = 0; i < drops.length; i++) {
        const text = characters[Math.floor(Math.random() * characters.length)];

        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: enabled ? 'block' : 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
        opacity: 0.3, // Subtle opacity so it doesn't overpower the glass panels
      }}
    />
  );
}
