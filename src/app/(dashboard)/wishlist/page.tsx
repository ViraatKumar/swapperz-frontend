"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import GameSearch from "@/components/listings/GameSearch";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "@/lib/api/Wishlist";
import { WishlistItem, Game } from "@/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "done" | "error">(
    "loading",
  );
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addError, setAddError] = useState("");
  const [gameQuery, setGameQuery] = useState("");

  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const data = await getWishlist();
      setItems(data);
      setLoadState("done");
    } catch {
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAdd(game: Game) {
    setAddingId(game.id);
    setAddError("");
    try {
      const item = await addToWishlist(game.id);
      setItems((prev) => {
        // Avoid duplicates if already present
        if (prev.some((i) => i.game_id === game.id)) return prev;
        return [item, ...prev];
      });
      setGameQuery("");
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 409) {
        setAddError(`"${game.name}" is already in your wishlist.`);
      } else {
        setAddError("Failed to add game. Please try again.");
      }
    } finally {
      setAddingId(null);
    }
  }

  async function handleRemove(item: WishlistItem) {
    setRemovingId(item.wishlist_item_id);
    try {
      await removeFromWishlist(item.wishlist_item_id);
      setItems((prev) =>
        prev.filter((i) => i.wishlist_item_id !== item.wishlist_item_id),
      );
    } catch {
      // Silently fail — item stays in list
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>Wishlist</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
          Games you want — find listings when someone lists them.
        </p>
      </div>

      {/* Add a game */}
      <div className="glass-panel" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)" }}>Add a game</p>
        <GameSearch
          value={gameQuery}
          onSelect={(game: Game) => void handleAdd(game)}
        />
        {addingId !== null && (
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Adding…</p>
        )}
        {addError && <p style={{ fontSize: "0.75rem", color: "#f87171" }}>{addError}</p>}
      </div>

      {/* Loading */}
      {loadState === "loading" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="glass-panel"
              style={{ height: "5rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}
            />
          ))}
        </div>
      )}

      {/* Error */}
      {loadState === "error" && (
        <div style={{ textAlign: "center", padding: "3rem 0" }}>
          <p style={{ color: "var(--text-secondary)", fontWeight: 600, marginBottom: "0.75rem" }}>
            Failed to load wishlist
          </p>
          <button
            onClick={() => void load()}
            style={{ color: "var(--brand-primary)", fontSize: "0.875rem", fontWeight: 500, background: "none", border: "none", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {loadState === "done" && items.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem 0" }}>
          <p style={{ color: "var(--text-secondary)", fontWeight: 600, marginBottom: "0.5rem" }}>
            Your wishlist is empty
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Add games above to track them.
          </p>
        </div>
      )}

      {/* List */}
      {loadState === "done" && items.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {items.map((item) => (
            <div
              key={item.wishlist_item_id}
              className="glass-panel"
              style={{ padding: "1rem", display: "flex", alignItems: "center", gap: "1rem" }}
            >
              {/* Cover */}
              <div style={{ width: "3.5rem", height: "5rem", borderRadius: "0.5rem", backgroundColor: "rgba(255,255,255,0.05)", overflow: "hidden", flexShrink: 0, position: "relative" }}>
                {item.cover_url !== null ? (
                  <Image
                    src={item.cover_url}
                    alt={item.game_name}
                    fill
                    style={{ objectFit: "contain" }}
                    sizes="56px"
                  />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg
                      style={{ width: "1.25rem", height: "1.25rem", color: "var(--text-muted)" }}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.game_name}
                </p>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>
                  Added {formatDate(item.added_at)}
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                <Link
                  href={`/browse?gameId=${item.game_id}`}
                  style={{ fontSize: "0.75rem", color: "var(--brand-primary)", fontWeight: 500, textDecoration: "none", padding: "0.25rem 0.5rem", transition: "all 0.2s" }}
                >
                  Find listings
                </Link>
                <button
                  onClick={() => void handleRemove(item)}
                  disabled={removingId === item.wishlist_item_id}
                  style={{ width: "2rem", height: "2rem", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "0.5rem", backgroundColor: "transparent", color: "var(--text-muted)", border: "none", cursor: removingId === item.wishlist_item_id ? "not-allowed" : "pointer", opacity: removingId === item.wishlist_item_id ? 0.5 : 1, transition: "all 0.2s" }}
                  aria-label="Remove from wishlist"
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.color = '#f87171';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'var(--text-muted)';
                  }}
                >
                  <svg style={{ width: "1rem", height: "1rem" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
