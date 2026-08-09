'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ListingForm from '@/components/listings/ListingForm';
import Button from '@/components/ui/Button';
import { updateListing, deleteListing } from '@/lib/api/Listings';
import { Listing, CreateListingRequest } from '@/types';

interface EditListingClientProps {
  listing: Listing;
}

export default function EditListingClient({ listing }: EditListingClientProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(data: CreateListingRequest) {
    setIsSubmitting(true);
    setError('');
    try {
      await updateListing(listing.listing_id, {
        condition: data.condition,
        price: data.price,
        offer_types: data.offer_types,
        description: data.description,
      });
      router.push(`/listing/${listing.listing_id}`);
    } catch {
      setError('Failed to update listing. Please try again.');
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError('');
    try {
      await deleteListing(listing.listing_id);
      router.push('/my-listings');
    } catch {
      setError('Failed to delete listing. Please try again.');
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {error && (
        <div style={{ fontSize: '0.875rem', color: '#f87171', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.75rem', padding: '0.625rem 1rem' }}>
          {error}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <ListingForm
          defaultValues={{
            // game_id not returned by backend — use a sentinel to pass validation
            game_id: 'existing',
            game_name: listing.game_name,
            platform: listing.platform,
            condition: listing.condition,
            offer_types: listing.offer_types,
            price: listing.price ?? undefined,
            description: listing.description ?? undefined,
          }}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitLabel="Save Changes"
        />
      </div>

      {/* Danger zone */}
      <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '1rem', padding: '1.25rem' }}>
        <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#f87171', marginBottom: '0.25rem' }}>Danger Zone</h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Deleting this listing is permanent and cannot be undone.
        </p>

        {!showDeleteConfirm ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            style={{ fontSize: '0.875rem', fontWeight: 500, color: '#f87171', backgroundColor: 'transparent', border: '1px solid rgba(239, 68, 68, 0.5)', padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={(e) => { e.currentTarget.style.color = '#fca5a5'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.8)'; }}
            onMouseOut={(e) => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)'; }}
          >
            Delete Listing
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Are you sure? This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                style={{ flex: 1 }}
              >
                Cancel
              </Button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                style={{ flex: 1, padding: '0.5rem 1rem', fontSize: '0.75rem', borderRadius: '0.5rem', backgroundColor: '#dc2626', color: '#fff', fontWeight: 600, border: 'none', cursor: isDeleting ? 'not-allowed' : 'pointer', opacity: isDeleting ? 0.6 : 1, transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                onMouseOver={(e) => { if (!isDeleting) e.currentTarget.style.backgroundColor = '#ef4444'; }}
                onMouseOut={(e) => { if (!isDeleting) e.currentTarget.style.backgroundColor = '#dc2626'; }}
              >
                {isDeleting ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
