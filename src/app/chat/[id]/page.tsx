'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { getConversation, getMessages, sendMessage, markConversationRead } from '@/lib/api/Chat';
import { ConversationDto, MessageDto, SendMessageDto } from '@/types';
import ChatSidebar from '../ChatSidebar';

export default function ChatConversationPage() {
  const params = useParams();
  const conversationId = params.id as string;
  
  const [conversation, setConversation] = useState<ConversationDto | null>(null);
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // In a real app we would use WebSocket here for real-time updates.
  // For now, we will poll or just load once.
  useEffect(() => {
    if (!conversationId) return;
    
    setIsLoading(true);
    Promise.all([
      getConversation(conversationId),
      getMessages(conversationId)
    ])
    .then(([conv, msgs]) => {
      setConversation(conv);
      // Backend returns page, usually newest first depending on sort, assuming oldest first or we need to reverse
      // Typically chat history is returned oldest first, but if it's paginated it might be newest first.
      // Let's assume it returns a list and we just use it directly, sorting by ID to be safe.
      setMessages([...msgs.content].sort((a, b) => a.id - b.id));
      
      // Mark read
      if (msgs.content.length > 0) {
        const lastMsgId = Math.max(...msgs.content.map(m => m.id));
        markConversationRead(conversationId, lastMsgId).catch(console.error);
      }
    })
    .catch(console.error)
    .finally(() => setIsLoading(false));
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;
    
    setIsSending(true);
    try {
      const payload: SendMessageDto = {
        conversationId,
        messageType: 'PLAIN_TEXT',
        content: inputValue.trim()
      };
      const newMsg = await sendMessage(payload);
      setMessages(prev => [...prev, newMsg]);
      setInputValue('');
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <ChatSidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-default)' }}>
        {/* Header */}
        <div style={{ height: '4rem', padding: '0 1.5rem', display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', backgroundColor: 'var(--bg-surface)' }}>
          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', animation: 'pulse 2s infinite' }} />
              <div style={{ width: '8rem', height: '1.25rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '0.25rem', animation: 'pulse 2s infinite' }} />
            </div>
          ) : conversation ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', backgroundColor: 'var(--glass-border)', overflow: 'hidden' }}>
                {conversation.counterpartyAvatarUrl ? (
                  <img src={conversation.counterpartyAvatarUrl} alt={conversation.counterpartyUsername} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {conversation.counterpartyUsername.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {conversation.counterpartyDisplayName || conversation.counterpartyUsername}
              </h2>
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>Conversation not found</div>
          )}
        </div>

        {/* Message List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
              <svg style={{ width: '2rem', height: '2rem', color: 'var(--brand-primary)', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
                <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', margin: 'auto' }}>
              <p>No messages yet.</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>Send a message to start the conversation.</p>
            </div>
          ) : (
            messages.map((msg, i) => {
              // Assume the current user is the one whose ID is NOT the counterparty
              // Actually we can just check if senderId === conversation.counterpartyUserId
              const isMine = msg.senderId !== conversation?.counterpartyUserId;
              const showDate = i === 0 || new Date(msg.createdAt).toDateString() !== new Date(messages[i-1].createdAt).toDateString();
              
              return (
                <div key={msg.id} style={{ display: 'flex', flexDirection: 'column' }}>
                  {showDate && (
                    <div style={{ textAlign: 'center', margin: '1rem 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(msg.createdAt).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                    <div style={{ 
                      maxWidth: '70%', 
                      padding: '0.75rem 1rem', 
                      borderRadius: '1rem', 
                      borderBottomRightRadius: isMine ? '0.25rem' : '1rem',
                      borderBottomLeftRadius: isMine ? '1rem' : '0.25rem',
                      backgroundColor: isMine ? 'var(--brand-primary)' : 'rgba(255,255,255,0.05)',
                      color: isMine ? '#000' : 'var(--text-primary)',
                      border: isMine ? 'none' : '1px solid var(--glass-border)',
                    }}>
                      <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '0.9375rem', lineHeight: 1.5 }}>
                        {msg.content}
                      </p>
                      <div style={{ fontSize: '0.6875rem', color: isMine ? 'rgba(0,0,0,0.6)' : 'var(--text-muted)', textAlign: 'right', marginTop: '0.25rem' }}>
                        {new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--glass-border)', backgroundColor: 'var(--bg-surface)' }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem' }}>
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type a message..."
              disabled={isLoading || isSending}
              className="input-field"
              style={{ flex: 1, borderRadius: '9999px', padding: '0.75rem 1.25rem' }}
            />
            <button 
              type="submit" 
              disabled={!inputValue.trim() || isLoading || isSending}
              style={{ 
                width: '3rem', 
                height: '3rem', 
                borderRadius: '50%', 
                backgroundColor: inputValue.trim() ? 'var(--brand-primary)' : 'rgba(255,255,255,0.05)', 
                color: inputValue.trim() ? '#000' : 'var(--text-muted)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                border: 'none',
                cursor: inputValue.trim() ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s'
              }}
            >
              {isSending ? (
                <svg style={{ width: '1.25rem', height: '1.25rem', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
                  <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg style={{ width: '1.25rem', height: '1.25rem', transform: 'translate(2px, -1px) rotate(45deg)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
