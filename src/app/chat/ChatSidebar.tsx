'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getConversations } from '@/lib/api/Chat';
import { ConversationDto } from '@/types';

export default function ChatSidebar() {
  const [conversations, setConversations] = useState<ConversationDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getConversations()
      .then(setConversations)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="glass-panel" style={{ width: '24rem', height: '100%', borderRadius: 0, borderRight: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Messages</h1>
      </div>
      
      {isLoading ? (
        <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ height: '4rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No conversations yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {conversations.map((conv) => (
            <Link 
              key={conv.conversationId} 
              href={`/chat/${conv.conversationId}`}
              style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none', transition: 'background-color 0.2s', borderBottom: '1px solid rgba(255,255,255,0.02)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', backgroundColor: 'var(--glass-border)', flexShrink: 0, overflow: 'hidden' }}>
                {conv.counterpartyAvatarUrl ? (
                  <img src={conv.counterpartyAvatarUrl} alt={conv.counterpartyUsername} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {conv.counterpartyUsername.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {conv.counterpartyDisplayName || conv.counterpartyUsername}
                  </h3>
                  {conv.lastMessageAt && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                      {new Date(conv.lastMessageAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ fontSize: '0.875rem', color: conv.unreadCount > 0 ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: conv.unreadCount > 0 ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {conv.lastMessagePreview || 'No messages yet'}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span style={{ backgroundColor: 'var(--brand-primary)', color: '#000', fontSize: '0.75rem', fontWeight: 700, padding: '0.125rem 0.5rem', borderRadius: '9999px', marginLeft: '0.5rem' }}>
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
