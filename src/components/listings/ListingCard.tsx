import Link from "next/link";
import Image from "next/image";
import { Listing } from "@/types";

const platformGradients: Record<string, string> = {
  PLAYSTATION_5: "linear-gradient(135deg, #1e3a8a, #1e1b4b)",
  PLAYSTATION_4: "linear-gradient(135deg, #1e40af, #1e1b4b)",
  PLAYSTATION_3: "linear-gradient(135deg, #1d4ed8, #1e1b4b)",
  XBOX_SERIES_X_S: "linear-gradient(135deg, #14532d, #042f2e)",
  XBOX_ONE: "linear-gradient(135deg, #166534, #022c22)",
  XBOX_360: "linear-gradient(135deg, #15803d, #064e3b)",
  NINTENDO_SWITCH: "linear-gradient(135deg, #7f1d1d, #4c0519)",
  NINTENDO_SWITCH_2: "linear-gradient(135deg, #991b1b, #4c0519)",
  NINTENDO_3DS: "linear-gradient(135deg, #9a3412, #431407)",
  PC_WINDOWS: "linear-gradient(135deg, #581c87, #2e1065)",
  MAC: "linear-gradient(135deg, #334155, #0f172a)",
  IOS: "linear-gradient(135deg, #475569, #09090b)",
  ANDROID: "linear-gradient(135deg, #3f6212, #064e3b)",
  DEFAULT: "linear-gradient(135deg, #27272a, #18181b)",
};

const platformLabels: Record<string, string> = {
  PLAYSTATION_5: "PS5",
  PLAYSTATION_4: "PS4",
  PLAYSTATION_3: "PS3",
  XBOX_SERIES_X_S: "Xbox Series X|S",
  XBOX_ONE: "Xbox One",
  XBOX_360: "Xbox 360",
  NINTENDO_SWITCH: "Switch",
  NINTENDO_SWITCH_2: "Switch 2",
  NINTENDO_3DS: "3DS",
  PC_WINDOWS: "PC",
  MAC: "Mac",
  IOS: "iOS",
  ANDROID: "Android",
};

const platformBadgeColors: Record<string, string> = {
  PLAYSTATION_5: "var(--brand-primary)",
  PLAYSTATION_4: "#3b82f6",
  PLAYSTATION_3: "#60a5fa",
  XBOX_SERIES_X_S: "#16a34a",
  XBOX_ONE: "#22c55e",
  XBOX_360: "#4ade80",
  NINTENDO_SWITCH: "#ef4444",
  NINTENDO_SWITCH_2: "#f87171",
  NINTENDO_3DS: "#ea580c",
  PC_WINDOWS: "#a855f7",
  MAC: "#475569",
  IOS: "#64748b",
  ANDROID: "#4d7c0f",
};

const offerTypeStyles: Record<string, React.CSSProperties> = {
  TRADE: { backgroundColor: 'rgba(0, 255, 255, 0.1)', color: 'var(--brand-primary)', border: '1px solid rgba(0, 255, 255, 0.2)' },
  RENT: { backgroundColor: 'rgba(14, 165, 233, 0.1)', color: '#7dd3fc', border: '1px solid rgba(14, 165, 233, 0.2)' },
  SELL: { backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.2)' },
};

const conditionColors: Record<string, string> = {
  MINT: "#34c759",
  GOOD: "#ffcc00",
  ACCEPTABLE: "#ff9500",
  USED: "#ef4444",
};

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "1d ago";
  return `${diffDays}d ago`;
}

interface Props {
  listing: Listing;
}

export default function ListingCard({ listing }: Props) {
  const gradient =
    platformGradients[listing.platform] ?? platformGradients.DEFAULT;
  const platformLabel =
    platformLabels[listing.platform] ?? listing.platform.replace(/_/g, " ");
  const badgeColor = platformBadgeColors[listing.platform] ?? "#3f3f46";
  
  return (
    <Link
      href={`/listing/${listing.listing_id}`}
      className="glass-panel"
      style={{ display: "flex", flexDirection: "row", overflow: "hidden", textDecoration: "none", transition: "all 0.2s", padding: "0.875rem", gap: "1rem", alignItems: "flex-start", minHeight: "9.25rem" }}
    >
      {/* Visual left — cover art */}
      <div style={{ width: "5.5rem", height: "7.5rem", flexShrink: 0, position: "relative", borderRadius: "0.375rem", overflow: "hidden", background: gradient, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.05)" }}>
        {listing.cover_url && (
           <Image
             src={listing.cover_url}
             alt={listing.game_name}
             fill
             style={{ objectFit: "contain", padding: "0.25rem" }}
             sizes="88px"
           />
        )}
      </div>

      {/* Info right */}
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0, height: "100%", justifyContent: "space-between", alignSelf: "stretch" }}>
        <div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "0.125rem 0.375rem", borderRadius: "0.25rem", color: "#fff", backgroundColor: badgeColor, whiteSpace: "nowrap", border: "1px solid rgba(255,255,255,0.15)" }}>
              {platformLabel}
            </span>
            {listing.price !== null && (
              <span style={{ fontSize: "0.875rem", fontWeight: 800, color: "var(--brand-primary)", whiteSpace: "nowrap" }}>
                ${listing.price}
              </span>
            )}
          </div>

          <h3 style={{ fontWeight: 600, color: "var(--text-primary)", margin: "0.25rem 0", fontSize: "0.95rem", lineHeight: 1.3, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {listing.game_name}
          </h3>
          
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 500, color: conditionColors[listing.condition] ?? "var(--text-muted)" }}>
              {listing.condition.charAt(0) + listing.condition.slice(1).toLowerCase()}
            </span>
            <span style={{ color: "var(--glass-border)" }}>·</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              @{listing.username}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
            {listing.offer_types.map((type) => (
              <span
                key={type}
                style={{ fontSize: "0.65rem", fontWeight: 600, padding: "0.125rem 0.4rem", borderRadius: "0.25rem", textTransform: "capitalize", ...offerTypeStyles[type] }}
              >
                {type.toLowerCase()}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-muted)" }}>
            <span style={{ fontWeight: 500, color: listing.item_status === "NOT_AVAILABLE" ? "#fb923c" : listing.listing_state === "ACTIVE" ? "rgba(52, 211, 153, 0.7)" : "var(--text-muted)" }}>
              {listing.item_status === "NOT_AVAILABLE"
                ? "In trade/rental"
                : listing.listing_state === "ACTIVE"
                  ? "Available"
                  : "Inactive"}
            </span>
            <span style={{ flexShrink: 0 }}>{formatDate(listing.post_date)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
