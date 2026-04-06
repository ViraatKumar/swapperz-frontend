import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
}

export async function GET() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ username: null }, { status: 401 });
  }

  const payload = decodeJwtPayload(token);
  // Spring Boot JWT uses 'sub' for the subject (username)
  const username = (payload?.sub ?? payload?.username ?? null) as string | null;

  if (!username) {
    return NextResponse.json({ username: null }, { status: 401 });
  }

  return NextResponse.json({ username });
}
