import api from '../BASE';
import { TradeResponse, CreateTradeRequest } from '@/types';

export async function getTrades(): Promise<TradeResponse[]> {
  const { data } = await api.get<TradeResponse[]>('/trades/v1');
  return data;
}

export async function getTrade(tradeId: string): Promise<TradeResponse> {
  const { data } = await api.get<TradeResponse>(`/trades/v1/${tradeId}`);
  return data;
}

export async function createTrade(req: CreateTradeRequest): Promise<TradeResponse> {
  const { data } = await api.post<TradeResponse>('/trades/v1', req);
  return data;
}

export async function acceptTrade(tradeId: string): Promise<TradeResponse> {
  const { data } = await api.patch<TradeResponse>(`/trades/v1/${tradeId}/accept`);
  return data;
}

export async function declineTrade(tradeId: string): Promise<TradeResponse> {
  const { data } = await api.patch<TradeResponse>(`/trades/v1/${tradeId}/decline`);
  return data;
}

export async function completeTrade(tradeId: string): Promise<TradeResponse> {
  const { data } = await api.patch<TradeResponse>(`/trades/v1/${tradeId}/complete`);
  return data;
}

export async function cancelTrade(tradeId: string): Promise<TradeResponse> {
  const { data } = await api.patch<TradeResponse>(`/trades/v1/${tradeId}/cancel`);
  return data;
}
