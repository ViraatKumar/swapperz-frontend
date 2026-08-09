import api from '../BASE';
import { ConversationDto, MessageDto, SendMessageDto, PaginatedResponse } from '@/types';

// Get list of conversations
export async function getConversations(): Promise<ConversationDto[]> {
  const response = await api.get('/chat/v1/conversations');
  return response.data;
}

// Get a specific conversation details
export async function getConversation(conversationId: string): Promise<ConversationDto> {
  const response = await api.get(`/chat/v1/conversations/${conversationId}`);
  return response.data;
}

// Mark a conversation as read up to a specific message ID
export async function markConversationRead(conversationId: string, lastReadMessageId: number): Promise<void> {
  await api.post(`/chat/v1/conversations/${conversationId}/read`, { lastReadMessageId });
}

// Get paginated messages for a conversation
export async function getMessages(
  conversationId: string,
  page: number = 0,
  size: number = 30
): Promise<PaginatedResponse<MessageDto>> {
  const response = await api.get(`/chat/v1/conversations/${conversationId}/messages`, {
    params: { page, size },
  });
  return response.data;
}

// Send a message via REST (fallback if WebSocket is not used)
export async function sendMessage(data: SendMessageDto): Promise<MessageDto> {
  const response = await api.post('/chat/v1/messages', data);
  return response.data;
}
