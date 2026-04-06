import { NextResponse } from 'next/server';
import { LOCAL_AUTH_IMAGES } from '@/lib/authImages';

// TODO (backend): Replace the LOCAL_AUTH_IMAGES fallback with a real fetch from
// your database or CMS. The response shape must be:
//   { images: Array<{ src: string; alt: string }> }
// Example:
//   const images = await db.authShowcaseImages.findMany();
//   return NextResponse.json({ images });
export async function GET() {
  return NextResponse.json({ images: LOCAL_AUTH_IMAGES });
}
