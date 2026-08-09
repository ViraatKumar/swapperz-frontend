"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/layout/Footer";
import ListingCard from "@/components/listings/ListingCard";
import { getListings } from "@/lib/api/Listings";
import { getPlatforms } from "@/lib/api/GameData";
import { Listing, PaginatedResponse } from "@/types";

const OFFER_TYPES = ["TRADE", "RENT", "SELL"] as const;
type OfferType = (typeof OFFER_TYPES)[number];

const PAGE_SIZE = 12;

function BrowseContent() {
  const searchParams = useSearchParams();
  const gameIdParam = searchParams.get("gameId");

  const [platforms, setPlatforms] = useState<string[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(0);

  const [result, setResult] = useState<PaginatedResponse<Listing> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Load platforms for filter pills
  useEffect(() => {
    getPlatforms()
      .then(setPlatforms)
      .catch(() => {
        // Use fallback platform list if API fails
        setPlatforms([
          "PLAYSTATION_5",
          "PLAYSTATION_4",
          "XBOX_SERIES_X_S",
          "XBOX_ONE",
          "NINTENDO_SWITCH",
          "PC_WINDOWS",
        ]);
      });
  }, []);

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const params: Parameters<typeof getListings>[0] = {
        page,
        size: PAGE_SIZE,
      };
      if (gameIdParam) params.gameId = parseInt(gameIdParam, 10);
      if (selectedPlatform) params.platform = selectedPlatform;
      if (selectedType) params.listingType = selectedType;
      if (maxPrice && !isNaN(parseFloat(maxPrice)))
        params.maxPrice = parseFloat(maxPrice);

      const data = await getListings(params);
      setResult(data);
    } catch {
      setLoadError("Failed to load listings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [page, selectedPlatform, selectedType, maxPrice, gameIdParam]);

  // Fetch whenever filters or page change
  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  // Reset to page 0 when filters change
  function handlePlatformFilter(p: string) {
    setSelectedPlatform((prev) => (prev === p ? "" : p));
    setPage(0);
  }

  function handleTypeFilter(t: string) {
    setSelectedType((prev) => (prev === t ? "" : t));
    setPage(0);
  }

  function handleMaxPriceChange(val: string) {
    setMaxPrice(val);
    setPage(0);
  }

  function clearAll() {
    setSelectedPlatform("");
    setSelectedType("");
    setMaxPrice("");
    setPage(0);
  }

  const hasFilters =
    selectedPlatform !== "" || selectedType !== "" || maxPrice !== "";
  const listings = result?.content ?? [];
  const totalPages = result?.total_pages ?? 0;

  function formatPlatformLabel(p: string): string {
    return p
      .replace(/_/g, " ")
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <main style={{ paddingTop: "8rem", paddingBottom: "4rem", paddingLeft: "1rem", paddingRight: "1rem" }}>
        <div style={{ maxWidth: "80rem", margin: "0 auto" }}>
          {/* Header */}
          <div style={{ marginBottom: "2rem" }}>
            <h1 style={{ fontSize: "2.25rem", fontWeight: 700, marginBottom: "0.25rem", color: "var(--text-primary)" }}>Browse Games</h1>
            {result && !isLoading && (
              <p style={{ color: "var(--text-secondary)" }}>
                {result.total_elements} listing{result.total_elements !== 1 ? "s" : ""} available
              </p>
            )}
          </div>

          {/* Search + max price filter */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <svg
                style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", width: "1rem", height: "1rem", color: "var(--text-muted)", pointerEvents: "none" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="number"
                min="0"
                placeholder="Max price ($)"
                value={maxPrice}
                onChange={(e) => handleMaxPriceChange(e.target.value)}
                className="input-field"
                style={{ paddingLeft: "2.75rem", width: "100%", maxWidth: "20rem" }}
              />
            </div>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
            {/* Platform pills */}
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => handlePlatformFilter(p)}
                style={{
                  fontSize: "0.875rem",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "9999px",
                  fontWeight: 500,
                  transition: "all 0.2s",
                  border: selectedPlatform === p ? "1px solid var(--brand-primary)" : "1px solid var(--glass-border)",
                  backgroundColor: selectedPlatform === p ? "rgba(0, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.05)",
                  color: selectedPlatform === p ? "var(--brand-primary)" : "var(--text-secondary)",
                  cursor: "pointer"
                }}
              >
                {formatPlatformLabel(p)}
              </button>
            ))}

            {platforms.length > 0 && (
              <div style={{ width: "1px", height: "1.25rem", backgroundColor: "var(--glass-border)", margin: "0 0.5rem" }} />
            )}

            {/* Offer type pills */}
            {OFFER_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => handleTypeFilter(t)}
                style={{
                  fontSize: "0.875rem",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "9999px",
                  fontWeight: 500,
                  textTransform: "capitalize",
                  transition: "all 0.2s",
                  border: selectedType === t ? "1px solid var(--brand-primary)" : "1px solid var(--glass-border)",
                  backgroundColor: selectedType === t ? "rgba(0, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.05)",
                  color: selectedType === t ? "var(--brand-primary)" : "var(--text-secondary)",
                  cursor: "pointer"
                }}
              >
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </button>
            ))}

            {hasFilters && (
              <button
                onClick={clearAll}
                style={{ fontSize: "0.875rem", padding: "0.375rem 0.75rem", color: "var(--text-muted)", cursor: "pointer", background: "none", border: "none" }}
              >
                Clear all
              </button>
            )}
          </div>

          {/* Results */}
          {loadError && (
            <div style={{ textAlign: "center", padding: "3rem 0" }}>
              <p style={{ color: "#ef4444", fontSize: "0.875rem", marginBottom: "1rem" }}>{loadError}</p>
              <button
                onClick={() => void fetchListings()}
                style={{ color: "var(--brand-primary)", fontWeight: 500, fontSize: "0.875rem", background: "none", border: "none", cursor: "pointer" }}
              >
                Try again
              </button>
            </div>
          )}

          {isLoading && !loadError && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <div key={i} className="glass-panel" style={{ height: "16rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />
              ))}
            </div>
          )}

          {!isLoading && !loadError && listings.length === 0 && (
            <div style={{ textAlign: "center", padding: "6rem 0" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎮</div>
              <p style={{ color: "var(--text-primary)", fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>
                No listings found
              </p>
              <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>Try adjusting your filters.</p>
              {hasFilters && (
                <button
                  onClick={clearAll}
                  style={{ color: "var(--brand-primary)", fontWeight: 500, background: "none", border: "none", cursor: "pointer" }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {!isLoading && !loadError && listings.length > 0 && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
                {listings.map((listing) => (
                  <ListingCard key={listing.listing_id} listing={listing} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", marginTop: "2.5rem" }}>
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="btn btn-secondary"
                    style={{ opacity: page === 0 ? 0.4 : 1, cursor: page === 0 ? "not-allowed" : "pointer" }}
                  >
                    Previous
                  </button>
                  <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                    Page {page + 1} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    className="btn btn-secondary"
                    style={{ opacity: page >= totalPages - 1 ? 0.4 : 1, cursor: page >= totalPages - 1 ? "not-allowed" : "pointer" }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", position: "relative" }}>
          <main style={{ paddingTop: "8rem", paddingBottom: "4rem", paddingLeft: "1rem", paddingRight: "1rem" }}>
            <div style={{ maxWidth: "80rem", margin: "0 auto" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="glass-panel" style={{ height: "16rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />
                ))}
              </div>
            </div>
          </main>
        </div>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
