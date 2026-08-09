import api from "../BASE";
import {
  Listing,
  CreateListingRequest,
  UpdateListingRequest,
  PaginatedResponse,
} from "@/types";

export interface GetListingsParams {
  page?: number;
  size?: number;
  gameId?: number;
  platform?: string;
  listingType?: string;
  condition?: string;
  maxPrice?: number;
}

export async function getListings(
  params?: GetListingsParams,
): Promise<PaginatedResponse<Listing>> {
  const { data } = await api.get<PaginatedResponse<Listing>>("/api/v1/listings", { params });
  return data;
}

export async function getMyListings(
  params?: Pick<GetListingsParams, "page" | "size">,
): Promise<PaginatedResponse<Listing>> {
  const { data } = await api.get<PaginatedResponse<Listing>>("/api/v1/listings/me", { params });
  return data;
}

export async function getListing(id: string): Promise<Listing> {
  const { data } = await api.get<Listing>(`/api/v1/listings/${id}`);
  return data;
}

export async function createListing(
  req: CreateListingRequest,
): Promise<Listing> {
  const { data } = await api.post<Listing>("/api/v1/listings", req);
  return data;
}

export async function updateListing(
  id: string,
  req: UpdateListingRequest,
): Promise<Listing> {
  const { data } = await api.patch<Listing>(`/api/v1/listings/${id}`, req);
  return data;
}

export async function deleteListing(id: string): Promise<void> {
  await api.delete(`/api/v1/listings/${id}`);
}
