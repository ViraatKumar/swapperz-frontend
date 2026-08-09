import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/layout/Footer";
import { Listing, UserDetails } from "@/types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5001";

function unwrapEnvelope<T>(json: unknown): T {
  if (json !== null && typeof json === "object" && "data" in (json as object)) {
    return (json as { data: T }).data;
  }
  return json as T;
}

async function fetchListing(
  id: string,
  token: string,
): Promise<Listing | null> {
  const res = await fetch(`${BACKEND_URL}/api/v1/listings/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch listing: ${res.status}`);
  return unwrapEnvelope<Listing>(await res.json());
}

async function fetchCurrentUser(token: string): Promise<UserDetails | null> {
  if (!token) return null;
  try {
    const res = await fetch(`${BACKEND_URL}/user/v1/user-details`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return unwrapEnvelope<UserDetails>(await res.json());
  } catch {
    return null;
  }
}

const conditionLabels: Record<string, string> = {
  MINT: "Mint",
  GOOD: "Good",
  ACCEPTABLE: "Acceptable",
  USED: "Used",
};

const conditionColors: Record<string, string> = {
  MINT: "#34d399",
  GOOD: "#fbbf24",
  ACCEPTABLE: "#fb923c",
  USED: "#f87171",
};

const platformLabels: Record<string, string> = {
  PLAYSTATION_5: "PlayStation 5",
  PLAYSTATION_4: "PlayStation 4",
  PLAYSTATION_3: "PlayStation 3",
  XBOX_SERIES_X_S: "Xbox Series X|S",
  XBOX_ONE: "Xbox One",
  XBOX_360: "Xbox 360",
  NINTENDO_SWITCH: "Nintendo Switch",
  NINTENDO_SWITCH_2: "Nintendo Switch 2",
  NINTENDO_3DS: "Nintendo 3DS",
  PC_WINDOWS: "PC (Windows)",
  MAC: "Mac",
  IOS: "iOS",
  ANDROID: "Android",
};

const offerTypeStyles: Record<string, React.CSSProperties> = {
  TRADE: { backgroundColor: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.3)" },
  RENT: { backgroundColor: "rgba(14, 165, 233, 0.2)", color: "#7dd3fc", border: "1px solid rgba(14, 165, 233, 0.3)" },
  SELL: { backgroundColor: "rgba(16, 185, 129, 0.2)", color: "#6ee7b7", border: "1px solid rgba(16, 185, 129, 0.3)" },
};

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const token = (await cookies()).get("auth_token")?.value ?? "";

  let listing: Listing | null = null;
  let currentUser: UserDetails | null = null;

  try {
    [listing, currentUser] = await Promise.all([
      fetchListing(id, token),
      fetchCurrentUser(token),
    ]);
  } catch {
    // listing stays null — will show error below
  }

  if (!listing) {
    notFound();
  }

  const isOwner = currentUser?.username === listing.username;
  const platformLabel =
    platformLabels[listing.platform] ?? listing.platform.replace(/_/g, " ");
  const isAvailableForAction =
    listing.listing_state === "ACTIVE" && listing.item_status === "AVAILABLE";

  return (
    <>
      <main style={{ padding: "6rem 1rem 4rem 1rem", minHeight: "calc(100vh - 4rem)" }}>
        <div style={{ maxWidth: "42rem", margin: "0 auto" }}>
          {/* Back link */}
          <Link
            href="/browse"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", fontSize: "0.875rem", color: "var(--text-muted)", textDecoration: "none", marginBottom: "1.5rem", transition: "color 0.2s" }}
          >
            <svg
              style={{ width: "1rem", height: "1rem" }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Browse
          </Link>

          {/* Main card */}
          <div className="glass-panel" style={{ overflow: "hidden" }}>
            {/* Visual header — cover art or gradient */}
            <div style={{ height: "12rem", background: "linear-gradient(to bottom right, rgba(255,255,255,0.05), transparent)", position: "relative", display: "flex", alignItems: "flex-end", padding: "1.25rem", borderBottom: "1px solid var(--glass-border)" }}>
              {listing.cover_url && (
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ position: "relative", height: "9rem", width: "6rem", filter: "drop-shadow(0 25px 25px rgba(0,0,0,0.5))" }}>
                    <Image
                      src={listing.cover_url}
                      alt={listing.game_name}
                      fill
                      style={{ objectFit: "contain", borderRadius: "0.375rem" }}
                      sizes="96px"
                    />
                  </div>
                </div>
              )}
              <div style={{ position: "relative", zIndex: 10 }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.25rem 0.5rem", borderRadius: "0.375rem", backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}>
                  {platformLabel}
                </span>
              </div>
            </div>

            <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Title + price */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
                <div>
                  <h1 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.3 }}>
                    {listing.game_name}
                  </h1>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.375rem" }}>
                    <span
                      style={{ fontSize: "0.875rem", fontWeight: 500, color: conditionColors[listing.condition] ?? "var(--text-muted)" }}
                    >
                      {conditionLabels[listing.condition] ?? listing.condition}
                    </span>
                    <span style={{ color: "var(--text-muted)" }}>·</span>
                    <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                      {platformLabel}
                    </span>
                  </div>
                </div>
                {listing.price !== null && (
                  <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)", flexShrink: 0 }}>
                    ${listing.price}
                  </span>
                )}
              </div>

              {/* Offer type badges */}
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {listing.offer_types.map((type) => (
                  <span
                    key={type}
                    style={{
                      fontSize: "0.875rem",
                      fontWeight: 500,
                      padding: "0.25rem 0.75rem",
                      borderRadius: "9999px",
                      textTransform: "capitalize",
                      ...(offerTypeStyles[type] ?? { backgroundColor: "rgba(255,255,255,0.05)", color: "var(--text-muted)", border: "1px solid var(--glass-border)" })
                    }}
                  >
                    {type.toLowerCase()}
                  </span>
                ))}
              </div>

              {/* Description */}
              {listing.description && (
                <div>
                  <h2 style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
                    Description
                  </h2>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                    {listing.description}
                  </p>
                </div>
              )}

              {/* Meta */}
              <div style={{ backgroundColor: "rgba(255,255,255,0.02)", borderRadius: "0.75rem", padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem", border: "1px solid var(--glass-border)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.875rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Listed by</span>
                  <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
                    @{listing.username}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.875rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Listed on</span>
                  <span style={{ color: "var(--text-secondary)" }}>
                    {formatDate(listing.post_date)}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.875rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Status</span>
                  <span
                    style={{
                      fontWeight: 500,
                      color: listing.item_status === "NOT_AVAILABLE"
                        ? "#fb923c"
                        : listing.listing_state === "ACTIVE"
                          ? "#34d399"
                          : "var(--text-muted)"
                    }}
                  >
                    {listing.item_status === "NOT_AVAILABLE"
                      ? "In trade / rental"
                      : listing.listing_state === "ACTIVE"
                        ? "Available"
                        : "Inactive"}
                  </span>
                </div>
              </div>

              {/* Owner actions */}
              {isOwner && (
                <div style={{ display: "flex", gap: "0.75rem", paddingTop: "0.5rem", borderTop: "1px solid var(--glass-border)" }}>
                  <Link
                    href={`/listing/${listing.listing_id}/edit`}
                    style={{ flex: 1, textAlign: "center", padding: "0.625rem 1rem", borderRadius: "0.75rem", backgroundColor: "rgba(255,255,255,0.05)", border: "1px solid var(--glass-border)", color: "var(--text-secondary)", fontWeight: 500, fontSize: "0.875rem", textDecoration: "none", transition: "all 0.2s" }}
                  >
                    Edit Listing
                  </Link>
                </div>
              )}

              {/* Visitor actions — only show when not owner and listing is available */}
              {!isOwner && currentUser && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", paddingTop: "0.5rem", borderTop: "1px solid var(--glass-border)" }}>
                  {!isAvailableForAction && (
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>
                      This listing is currently not available for new offers.
                    </p>
                  )}

                  {listing.offer_types.includes("TRADE") && (
                    <Link
                      href={
                        isAvailableForAction
                          ? `/listing/${listing.listing_id}/trade`
                          : "#"
                      }
                      aria-disabled={!isAvailableForAction}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                        padding: "0.625rem 1rem",
                        borderRadius: "0.75rem",
                        fontWeight: 600,
                        fontSize: "0.875rem",
                        textDecoration: "none",
                        transition: "all 0.2s",
                        ...(isAvailableForAction
                          ? { backgroundColor: "var(--brand-primary)", color: "#000", boxShadow: "0 4px 12px rgba(0, 255, 255, 0.2)" }
                          : { backgroundColor: "rgba(255,255,255,0.05)", color: "var(--text-muted)", cursor: "not-allowed", pointerEvents: "none" })
                      }}
                    >
                      <svg style={{ width: "1rem", height: "1rem" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                      Offer Trade
                    </Link>
                  )}

                  {listing.offer_types.includes("RENT") && (
                    <Link
                      href={
                        isAvailableForAction
                          ? `/listing/${listing.listing_id}/rent`
                          : "#"
                      }
                      aria-disabled={!isAvailableForAction}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                        padding: "0.625rem 1rem",
                        borderRadius: "0.75rem",
                        fontWeight: 600,
                        fontSize: "0.875rem",
                        textDecoration: "none",
                        transition: "all 0.2s",
                        ...(isAvailableForAction
                          ? { backgroundColor: "#0ea5e9", color: "#fff", boxShadow: "0 4px 12px rgba(14, 165, 233, 0.2)" }
                          : { backgroundColor: "rgba(255,255,255,0.05)", color: "var(--text-muted)", cursor: "not-allowed", pointerEvents: "none" })
                      }}
                    >
                      <svg style={{ width: "1rem", height: "1rem" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Request Rental
                    </Link>
                  )}

                  {listing.offer_types.includes("SELL") && (
                    <button
                      type="button"
                      disabled
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.625rem 1rem", borderRadius: "0.75rem", fontWeight: 600, fontSize: "0.875rem", backgroundColor: "rgba(255,255,255,0.05)", color: "var(--text-muted)", cursor: "not-allowed", border: "1px solid var(--glass-border)" }}
                      title="Purchases coming soon"
                    >
                      Buy — Coming Soon
                    </button>
                  )}
                </div>
              )}

              {/* Not logged in */}
              {!isOwner && !currentUser && (
                <div style={{ paddingTop: "0.5rem", borderTop: "1px solid var(--glass-border)" }}>
                  <Link
                    href="/login"
                    style={{ display: "block", textAlign: "center", padding: "0.625rem 1rem", borderRadius: "0.75rem", backgroundColor: "var(--brand-primary)", color: "#000", fontWeight: 600, fontSize: "0.875rem", textDecoration: "none", transition: "all 0.2s" }}
                  >
                    Sign in to make an offer
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
