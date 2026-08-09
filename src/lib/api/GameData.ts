import api from '../BASE';

export async function getGenres(): Promise<string[]> {
  const { data } = await api.get<{ values: string[] }>('/api/v1/data/genres');
  return data.values;
}

export async function getPlatforms(): Promise<string[]> {
  const { data } = await api.get<{ values: string[] }>('/api/v1/data/platforms');
  return data.values;
}
