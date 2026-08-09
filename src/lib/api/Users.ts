import api from '../BASE';
import { UserDetails, PublicProfile, UpdateProfileRequest } from '@/types';

export async function getUserDetails(): Promise<UserDetails> {
  const { data } = await api.get<UserDetails>('/user/v1/user-details');
  return data;
}

export async function getPublicProfile(): Promise<PublicProfile> {
  const { data } = await api.get<PublicProfile>('/user/v1/');
  return data;
}

export async function updateProfile(req: UpdateProfileRequest): Promise<PublicProfile> {
  const { data } = await api.patch<PublicProfile>('/user/v1/profile', req);
  return data;
}
