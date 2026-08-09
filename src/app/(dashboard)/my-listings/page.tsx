"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import ListingCard from "@/components/listings/ListingCard";
import { getMyListings, deleteListing } from "@/lib/api/Listings";
import { Listing } from "@/types";

type LoadState = "idle" | "loading" | "done" | "error";

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const loadListings = useCallback(async () => {
    setLoadState("loading");
    try {
      const page = await getMyListings({ size: 100 });
      setListings(page.content);
      setLoadState("done");
    } catch {
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  async function handleDelete(listing: Listing) {
    if (
      !confirm(
        `Delete listing for "${listing.game_name}"? This cannot be undone.`,
      )
    )
      return;
    setDeletingId(listing.listing_id);
    setDeleteError("");
    try {
      await deleteListing(listing.listing_id);
      setListings((prev) =>
        prev.filter((l) => l.listing_id !== listing.listing_id),
      );
    } catch {
      setDeleteError("Failed to delete listing. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>My Listings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {loadState === "done"
              ? `${listings.length} listing${listings.length !== 1 ? "s" : ""}`
              : "Manage your game listings"}
          </p>
        </div>
        <Link
          href="/listing/new"
          style={{ backgroundColor: 'var(--brand-primary)', color: '#000', fontWeight: 600, padding: '0.625rem 1rem', borderRadius: '0.75rem', textDecoration: 'none', fontSize: '0.875rem', flexShrink: 0, transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(0, 255, 255, 0.2)' }}
        >
          + New Listing
        </Link>
      </div>

      {deleteError && (
        <div style={{ marginBottom: '1.5rem', fontSize: '0.875rem', color: '#f87171', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.75rem', padding: '0.625rem 1rem' }}>
          {deleteError}
        </div>
      )}

      {/* Loading */}
      {loadState === "loading" && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="glass-panel"
              style={{ height: '16rem', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
            />
          ))}
        </div>
      )}

      {/* Error */}
      {loadState === "error" && (
        <div style={{ textAlign: 'center', padding: '6rem 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Failed to load listings
          </p>
          <button
            onClick={() => void loadListings()}
            style={{ color: 'var(--brand-primary)', fontWeight: 500, fontSize: '0.875rem', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {loadState === "done" && listings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '6rem 0' }}>
          <p style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            No listings yet
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            List your first game to start trading and selling.
          </p>
          <Link
            href="/listing/new"
            style={{ backgroundColor: 'var(--brand-primary)', color: '#000', fontWeight: 600, padding: '0.625rem 1.25rem', borderRadius: '0.75rem', textDecoration: 'none', fontSize: '0.875rem', transition: 'all 0.2s', display: 'inline-block' }}
          >
            Create Your First Listing
          </Link>
        </div>
      )}

      {/* Grid with action overlays */}
      {loadState === "done" && listings.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {listings.map((listing) => (
            <div key={listing.listing_id} style={{ position: 'relative', display: 'flex', flexDirection: 'column' }} onMouseOver={(e) => {
              const overlay = e.currentTarget.querySelector('.action-overlay') as HTMLElement;
              if (overlay) overlay.style.opacity = '1';
            }} onMouseOut={(e) => {
              const overlay = e.currentTarget.querySelector('.action-overlay') as HTMLElement;
              if (overlay) overlay.style.opacity = '0';
            }}>
              <ListingCard listing={listing} />

              {/* Action bar — appears on hover */}
              <div 
                className="action-overlay"
                style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.75rem', background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)', opacity: 0, transition: 'opacity 0.2s ease', display: 'flex', gap: '0.5rem', borderBottomLeftRadius: '1rem', borderBottomRightRadius: '1rem', zIndex: 10 }}
              >
                <Link
                  href={`/listing/${listing.listing_id}/edit`}
                  style={{ flex: 1, textAlign: 'center', padding: '0.375rem 0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.1)', color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 500, border: '1px solid var(--glass-border)', textDecoration: 'none' }}
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => void handleDelete(listing)}
                  disabled={deletingId === listing.listing_id}
                  style={{ flex: 1, padding: '0.375rem 0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(127, 29, 29, 0.6)', color: '#fca5a5', fontSize: '0.75rem', fontWeight: 500, border: '1px solid rgba(153, 27, 27, 0.5)', cursor: deletingId === listing.listing_id ? 'not-allowed' : 'pointer', opacity: deletingId === listing.listing_id ? 0.5 : 1 }}
                >
                  {deletingId === listing.listing_id
                    ? "Deleting…"
                    : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
