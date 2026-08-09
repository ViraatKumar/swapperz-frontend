import api from '../BASE';
import { RentalResponse, CreateRentalRequest } from '@/types';

export async function getRentals(): Promise<RentalResponse[]> {
  const { data } = await api.get<RentalResponse[]>('/rentals/v1');
  return data;
}

export async function createRental(req: CreateRentalRequest): Promise<RentalResponse> {
  const { data } = await api.post<RentalResponse>('/rentals/v1', req);
  return data;
}

export async function acceptRental(rentalId: string): Promise<RentalResponse> {
  const { data } = await api.patch<RentalResponse>(`/rentals/v1/${rentalId}/accept`);
  return data;
}

export async function cancelRental(rentalId: string): Promise<RentalResponse> {
  const { data } = await api.patch<RentalResponse>(`/rentals/v1/${rentalId}/cancel`);
  return data;
}

export async function returnRental(rentalId: string): Promise<RentalResponse> {
  const { data } = await api.patch<RentalResponse>(`/rentals/v1/${rentalId}/return`);
  return data;
}
