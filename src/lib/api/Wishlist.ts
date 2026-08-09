import api from '../BASE';
import { WishlistItem } from '@/types';

export async function getWishlist(): Promise<WishlistItem[]> {
  const { data } = await api.get<WishlistItem[]>('/v1/wishlist');
  return data;
}

export async function addToWishlist(gameId: number): Promise<WishlistItem> {
  const { data } = await api.post<WishlistItem>('/v1/wishlist', { game_id: gameId.toString() });
  return data;
}

export async function removeFromWishlist(wishlistItemId: string): Promise<void> {
  await api.delete(`/v1/wishlist/${wishlistItemId}`);
}
