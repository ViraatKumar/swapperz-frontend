import api from '../BASE';
import { Game, GameSearchRequest, PaginatedResponse } from '@/types';

export async function searchGames(gameName: string): Promise<Game[]> {
  const { data } = await api.get<Game[]>('/api/v1/games', { params: { gameName } });
  return data;
}

export async function searchGamesAdvanced(
  req: GameSearchRequest
): Promise<PaginatedResponse<Game>> {
  const { data } = await api.post<PaginatedResponse<Game>>('/api/v1/games/search', req);
  return data;
}
