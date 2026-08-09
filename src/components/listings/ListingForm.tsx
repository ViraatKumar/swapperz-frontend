'use client';

import { useState, useEffect } from 'react';
import GameSearch from '@/components/listings/GameSearch';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { getPlatforms } from '@/lib/api/GameData';
import { Game, CreateListingRequest } from '@/types';

const CONDITIONS = [
  { value: 'MINT', label: 'Mint' },
  { value: 'GOOD', label: 'Good' },
  { value: 'ACCEPTABLE', label: 'Acceptable' },
  { value: 'USED', label: 'Used' },
];

const OFFER_TYPES = ['TRADE', 'RENT', 'SELL'] as const;

interface FormErrors {
  game?: string;
  platform?: string;
  condition?: string;
  offer_types?: string;
  price?: string;
  description?: string;
}

interface ListingFormProps {
  defaultValues?: Partial<CreateListingRequest & { game_name?: string }>;
  onSubmit: (data: CreateListingRequest) => Promise<void>;
  isSubmitting: boolean;
  submitLabel?: string;
}

export default function ListingForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  submitLabel = 'Create Listing',
}: ListingFormProps) {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [gameDisplayValue, setGameDisplayValue] = useState(defaultValues?.game_name ?? '');
  const [platform, setPlatform] = useState(defaultValues?.platform ?? '');
  const [condition, setCondition] = useState(defaultValues?.condition ?? '');
  const [offerTypes, setOfferTypes] = useState<string[]>(defaultValues?.offer_types ?? []);
  const [price, setPrice] = useState(defaultValues?.price?.toString() ?? '');
  const [description, setDescription] = useState(defaultValues?.description ?? '');
  const [platformOptions, setPlatformOptions] = useState<{ value: string; label: string }[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  // If we have a default game_id but no game object, treat game_id as selected already
  const effectiveGameId = selectedGame?.id.toString() ?? defaultValues?.game_id ?? '';

  useEffect(() => {
    getPlatforms()
      .then((platforms) => {
        setPlatformOptions(
          platforms.map((p) => ({
            value: p,
            label: p
              .replace(/_/g, ' ')
              .split(' ')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
              .join(' '),
          }))
        );
      })
      .catch(() => {
        // Fallback to common platforms if API fails
        setPlatformOptions([
          { value: 'PLAYSTATION_5', label: 'PS5' },
          { value: 'PLAYSTATION_4', label: 'PS4' },
          { value: 'XBOX_SERIES_X_S', label: 'Xbox Series X|S' },
          { value: 'XBOX_ONE', label: 'Xbox One' },
          { value: 'NINTENDO_SWITCH', label: 'Nintendo Switch' },
          { value: 'PC_WINDOWS', label: 'PC' },
        ]);
      });
  }, []);

  function toggleOfferType(type: string) {
    setOfferTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!effectiveGameId) errs.game = 'Please select a game';
    if (!platform) errs.platform = 'Please select a platform';
    if (!condition) errs.condition = 'Please select a condition';
    if (offerTypes.length === 0) errs.offer_types = 'Select at least one offer type';
    if (offerTypes.includes('SELL')) {
      const p = parseFloat(price);
      if (!price || isNaN(p) || p <= 0) errs.price = 'Enter a valid price for selling';
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const payload: CreateListingRequest = {
      game_id: effectiveGameId,
      condition,
      platform,
      offer_types: offerTypes,
      ...(offerTypes.includes('SELL') && price ? { price: parseFloat(price) } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
    };

    await onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} noValidate>
      {/* Game search */}
      <div>
        <GameSearch
          value={gameDisplayValue}
          onSelect={(game: Game) => {
            setSelectedGame(game);
            setGameDisplayValue(game.name);
            setErrors((prev) => ({ ...prev, game: undefined }));
          }}
        />
        {errors.game && <p style={{ marginTop: '0.25rem', fontSize: '0.75rem', color: '#f87171' }}>{errors.game}</p>}
      </div>

      {/* Platform */}
      <Select
        label="Platform"
        placeholder="Select a platform"
        options={platformOptions}
        value={platform}
        onChange={(value) => {
          setPlatform(value);
          setErrors((prev) => ({ ...prev, platform: undefined }));
        }}
        error={errors.platform}
      />

      {/* Condition */}
      <Select
        label="Condition"
        placeholder="Select condition"
        options={CONDITIONS}
        value={condition}
        onChange={(value) => {
          setCondition(value);
          setErrors((prev) => ({ ...prev, condition: undefined }));
        }}
        error={errors.condition}
      />

      {/* Offer types */}
      <div>
        <p style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>Offer Type</p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {OFFER_TYPES.map((type) => {
            const isActive = offerTypes.includes(type);
            const activeBg = type === 'SELL' ? 'rgba(16, 185, 129, 0.1)' : type === 'RENT' ? 'rgba(14, 165, 233, 0.1)' : 'rgba(0, 255, 255, 0.1)';
            const activeBorder = type === 'SELL' ? 'rgba(16, 185, 129, 0.3)' : type === 'RENT' ? 'rgba(14, 165, 233, 0.3)' : 'rgba(0, 255, 255, 0.3)';
            const activeColor = type === 'SELL' ? '#10b981' : type === 'RENT' ? '#38bdf8' : 'var(--brand-primary)';

            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  toggleOfferType(type);
                  setErrors((prev) => ({ ...prev, offer_types: undefined }));
                }}
                style={{
                  flex: 1,
                  padding: '0.625rem 0',
                  borderRadius: '0.75rem',
                  border: isActive ? `1px solid ${activeBorder}` : '1px solid var(--glass-border)',
                  backgroundColor: isActive ? activeBg : 'rgba(255,255,255,0.02)',
                  color: isActive ? activeColor : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  cursor: 'pointer'
                }}
              >
                {type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            );
          })}
        </div>
        {errors.offer_types && <p style={{ marginTop: '0.25rem', fontSize: '0.75rem', color: '#f87171' }}>{errors.offer_types}</p>}
      </div>

      {/* Price — only shown when SELL is selected */}
      {offerTypes.includes('SELL') && (
        <Input
          label="Selling Price ($)"
          type="number"
          min="0"
          step="0.01"
          placeholder="e.g. 30"
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
            setErrors((prev) => ({ ...prev, price: undefined }));
          }}
          error={errors.price}
        />
      )}

      {/* Description */}
      <Textarea
        label="Description (optional)"
        placeholder="Describe the condition, included items, etc."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={4}
        error={errors.description}
      />

      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  );
}
