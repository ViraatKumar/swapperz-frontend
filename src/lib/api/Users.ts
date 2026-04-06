import api from '../BASE';
import { UserDetails } from '@/types';

export async function getUserDetails(): Promise<UserDetails> {
  const { data } = await api.get<UserDetails>('/user/v1/user-details');
  return data;
}
