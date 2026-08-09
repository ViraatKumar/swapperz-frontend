'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { updateProfile } from '@/lib/api/Users';
import { PublicProfile, UpdateProfileRequest } from '@/types';

interface EditProfileFormProps {
  defaultValues: PublicProfile | null;
}

export default function EditProfileForm({ defaultValues }: EditProfileFormProps) {
  // Backend has typo: "dispaly_name" — handle both for forward-compat
  const [displayName, setDisplayName] = useState(defaultValues?.dispaly_name ?? defaultValues?.display_name ?? '');
  const [bio, setBio] = useState(defaultValues?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(defaultValues?.avatar_url ?? '');
  const [lat, setLat] = useState(defaultValues?.lat?.toString() ?? '');
  const [lng, setLng] = useState(defaultValues?.lng?.toString() ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    const req: UpdateProfileRequest = {};
    if (displayName.trim()) req.display_name = displayName.trim();
    if (bio.trim()) req.bio = bio.trim();
    if (avatarUrl.trim()) req.avatar_url = avatarUrl.trim();
    if (lat.trim() && !isNaN(parseFloat(lat))) req.lat = parseFloat(lat);
    if (lng.trim() && !isNaN(parseFloat(lng))) req.lng = parseFloat(lng);

    try {
      await updateProfile(req);
      setSuccessMsg('Profile updated successfully.');
    } catch {
      setErrorMsg('Failed to update profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} noValidate>
      {successMsg && (
        <div style={{ fontSize: '0.875rem', color: 'var(--success)', backgroundColor: 'rgba(52,199,89,0.1)', border: '1px solid rgba(52,199,89,0.2)', borderRadius: 'var(--radius-md)', padding: '0.625rem 1rem' }}>
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="error-text" style={{ padding: '0.625rem 1rem', background: 'rgba(255,59,48,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,59,48,0.2)' }}>
          {errorMsg}
        </div>
      )}

      <Input
        label="Display Name"
        placeholder="Your display name"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />

      <Textarea
        label="Bio"
        placeholder="Tell others about yourself..."
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        rows={3}
      />

      <Input
        label="Avatar URL"
        type="url"
        placeholder="https://example.com/avatar.jpg"
        value={avatarUrl}
        onChange={(e) => setAvatarUrl(e.target.value)}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
        <Input
          label="Latitude (optional)"
          type="number"
          step="any"
          placeholder="e.g. 43.65"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
        />
        <Input
          label="Longitude (optional)"
          type="number"
          step="any"
          placeholder="e.g. -79.38"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
        />
      </div>

      <Button type="submit" loading={isSubmitting} disabled={isSubmitting} style={{ marginTop: '0.5rem' }}>
        Save Changes
      </Button>
    </form>
  );
}
