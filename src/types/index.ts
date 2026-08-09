// Re-export GameListing types from mockData so they are available from @/types
export type { Platform, ListingType, Condition, GameListing } from '@/lib/mockData';

export interface UserDetails {
  user_id: string;
  username: string;
  email: string;
  phone_number: string | null;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  role?: { id: number; role: string }[];
}

export interface PublicProfile {
  username: string;
  /** Note: backend has typo "dispaly_name" */
  dispaly_name: string | null;
  display_name?: string | null;
  bio: string | null;
  avatar_url: string | null;
  lat: number | null;
  lng: number | null;
  member_since?: string;
  trade_count?: string;
  active_listing_count?: string;
}

export interface UpdateProfileRequest {
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  lat?: number;
  lng?: number;
}

export interface Game {
  id: number;
  name: string;
  /** Backend `GameResponse` returns `List<Platform>` — serialized by Jackson
   * as an array of enum keys (e.g. ["PLAYSTATION_5", "STEAM"]). Both field
   * names are accepted here since the exact spelling has drifted historically. */
  platforms?: string[];
  /** @deprecated use `platforms` — kept for older responses. */
  platform?: string[];
  genre?: string[];
  genres?: string[];
}

// Backend response shape for a listing (UserGamePostDto)
export interface Listing {
  listing_id: string;
  username: string;
  game_name: string;
  post_date: string;
  cover_url: string | null;
  condition: 'MINT' | 'GOOD' | 'ACCEPTABLE' | 'USED';
  /** Platform comes back as enum key, e.g. "PLAYSTATION_5", "XBOX_SERIES_X_S" */
  platform: string;
  item_status: 'AVAILABLE' | 'NOT_AVAILABLE';
  offer_types: ('SELL' | 'TRADE' | 'RENT')[];
  price: number | null;
  description: string | null;
  featured_priority: number;
  listing_state: 'ACTIVE' | 'INACTIVE';
}

export interface CreateListingRequest {
  game_id: string;
  condition: string;
  /** Platform sent as display name, e.g. "PlayStation 5" */
  platform: string;
  offer_types: string[];
  price?: number;
  description?: string;
}

export interface UpdateListingRequest {
  condition?: string;
  price?: number;
  offer_types?: string[];
  description?: string;
  listing_state?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  total_elements: number;
  total_pages: number;
  /** 0-indexed current page number */
  number: number;
  size: number;
}

export interface GameSearchRequest {
  name?: string;
  genres?: string[];
  platforms?: string[];
  min_rating?: number;
  max_rating?: number;
  released_after?: number;
  released_before?: number;
  page?: number;
  page_size?: number;
  sort_key?: string;
  sort_direction?: 'ASC' | 'DESC';
}

// ─── Trades ────────────────────────────────────────────────────────────────

export type TradeStatus = 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'DECLINED' | 'CANCELLED';

export interface TradeResponse {
  trade_id: string;
  initiator_username: string;
  receiver_username: string;
  offered_listing_id: string;
  offered_game_name: string;
  offered_platform: string;
  offered_condition: string;
  requested_listing_id: string;
  requested_game_name: string;
  requested_platform: string;
  requested_condition: string;
  status: TradeStatus;
  notes: string | null;
  created_date: string;
  completed_at: string | null;
}

export interface CreateTradeRequest {
  offered_listing_id: string;
  requested_listing_id: string;
  notes?: string;
}

// ─── Rentals ───────────────────────────────────────────────────────────────

export type RentalStatus = 'PENDING' | 'ACTIVE' | 'RETURNED' | 'CANCELLED';

export interface RentalResponse {
  rental_id: string;
  renter_username: string;
  owner_username: string;
  listing_id: string;
  game_name: string;
  platform: string;
  status: RentalStatus;
  notes: string | null;
  rental_start_date: string | null;
  rental_end_date: string | null;
  returned_at: string | null;
  created_date: string;
}

export interface CreateRentalRequest {
  listing_id: string;
  rental_start_date?: string;
  rental_end_date?: string;
  notes?: string;
}

// ─── Wishlist ──────────────────────────────────────────────────────────────

export interface WishlistItem {
  wishlist_item_id: string;
  game_id: number;
  game_name: string;
  cover_url: string | null;
  added_at: string;
}

// ─── Chat ──────────────────────────────────────────────────────────────────

export type MessageType = 'PLAIN_TEXT' | 'PRESET' | 'MEETUP';

export interface MessageDto {
  id: number;
  conversationId: string;
  senderId: string;
  senderUsername: string;
  messageType: MessageType;
  content: string | null;
  presetId: number | null;
  meetupAt: string | null;
  location: string | null;
  createdAt: string;
}

export interface SendMessageDto {
  conversationId: string;
  messageType: MessageType;
  content?: string;
  presetId?: number;
  meetupAt?: string;
  location?: string;
}

export interface ConversationDto {
  conversationId: string;
  counterpartyUserId: string;
  counterpartyUsername: string;
  counterpartyDisplayName: string | null;
  counterpartyAvatarUrl: string | null;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  unreadCount: number;
}

