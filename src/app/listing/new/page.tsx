'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/components/layout/Footer';
import ListingForm from '@/components/listings/ListingForm';
import { createListing } from '@/lib/api/Listings';
import { CreateListingRequest } from '@/types';

export default function NewListingPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(data: CreateListingRequest) {
    setIsSubmitting(true);
    setError('');
    try {
      const listing = await createListing(data);
      router.push(`/listing/${listing.listing_id}`);
    } catch {
      setError('Failed to create listing. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <main style={{ paddingTop: '8rem', paddingBottom: '4rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
        <div style={{ maxWidth: '36rem', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>List a Game</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontSize: '0.875rem' }}>
              Share your physical game copy with the community.
            </p>
          </div>

          {error && (
            <div style={{ marginBottom: '1.5rem', fontSize: '0.875rem', color: '#f87171', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.75rem', padding: '0.75rem 1rem' }}>
              {error}
            </div>
          )}

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <ListingForm
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              submitLabel="Create Listing"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
