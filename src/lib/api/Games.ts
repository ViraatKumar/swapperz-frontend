import api from '../BASE';
import { Game } from '@/types';

export async function searchGames(gameName: string): Promise<Game[]> {
  const { data } = await api.get<{ payload: { game_dto_list: Game[] } }>(
    '/api/v1/games',
    { params: { gameName } }
  );
  return data.payload.game_dto_list;
}
