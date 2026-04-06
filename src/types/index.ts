// Re-export GameListing types from mockData so they are available from @/types
export type { Platform, ListingType, Condition, GameListing } from '@/lib/mockData';

export interface UserDetails {
  user_id: string;
  username: string;
  email: string;
  phone_no: string | null;
  role: { id: number; role: string }[];
}

export interface Game {
  id: number;
  name: string;
  slug: string;
  summary: string | null;
  cover: number | null;
  rating: number | null;
  rating_count: number | null;
  first_release_date: number | null; // Unix timestamp
  platforms: number[];
  genres: number[];
  game_status: string | null;
  game_type: string | null;
}
