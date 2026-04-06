export interface AuthImage {
  src: string;
  alt: string;
}

// Drop game cover images into public/images/auth/ and reference them here.
// Recommended: use 1200×1600 or similar portrait crops of game box art.
export const LOCAL_AUTH_IMAGES: AuthImage[] = [
  { src: '/images/auth/game1.jpg', alt: 'Featured game 1' },
  { src: '/images/auth/game2.jpg', alt: 'Featured game 2' },
  { src: '/images/auth/game3.jpg', alt: 'Featured game 3' },
  { src: '/images/auth/game4.jpg', alt: 'Featured game 4' },
];

// Backend hook — returns the same AuthImage[] shape.
// Backend should expose GET /api/auth/showcase-images returning { images: AuthImage[] }
export async function fetchAuthImages(): Promise<AuthImage[]> {
  try {
    const res = await fetch('/api/auth/showcase-images', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed');
    const data = (await res.json()) as { images?: AuthImage[] };
    return Array.isArray(data.images) && data.images.length > 0
      ? data.images
      : LOCAL_AUTH_IMAGES;
  } catch {
    return LOCAL_AUTH_IMAGES;
  }
}
