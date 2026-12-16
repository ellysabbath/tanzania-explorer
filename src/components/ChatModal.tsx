import { useEffect, useRef, useState } from 'react';
import { X, Send, MessageCircle } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface ChatModalProps {
  threadId: string;
  title: string;
  avatar?: string;
  subtitle?: string;
  autoReply?: string;    // message the other side auto-sends
  onClose: () => void;
}

export default function ChatModal({
  threadId,
  title,
  avatar,
  subtitle = 'Online',
  autoReply = 'Thanks for reaching out! (auto-reply)',
  onClose,
}: ChatModalProps) {
  const { ensureThread, getThread, sendMessage, markRead } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Ensure thread exists on open
  useEffect(() => {
    ensureThread(threadId, title, avatar);
    markRead(threadId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  const thread = getThread(threadId);
  const messages = thread?.messages ?? [];

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // ESC closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    sendMessage(threadId, text, 'me');
    setInput('');

    // Demo auto-reply from the other side
    setTimeout(() => {
      sendMessage(threadId, autoReply, 'them');
    }, 900);
  };

  const timeStr = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-savanna-200 bg-savanna-50 shrink-0">
          {avatar ? (
            <img
              src={avatar}
              alt={title}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-white shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white font-bold shrink-0">
              {title[0]?.toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm text-savanna-900 truncate">
              {title}
            </div>
            <div className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{' '}
              {subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-100 text-savanna-700 shrink-0"
            aria-label="Close chat"
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-savanna-50/50">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <MessageCircle
                size={40}
                className="mx-auto text-savanna-300 mb-2"
              />
              <p className="text-xs text-slate-500">
                No messages yet. Say hello! 👋
              </p>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                  m.from === 'me'
                    ? 'bg-savanna-600 text-white rounded-br-sm'
                    : 'bg-white border border-savanna-200 text-savanna-900 rounded-bl-sm'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <div
                  className={`text-[10px] mt-1 ${
                    m.from === 'me' ? 'text-savanna-200' : 'text-slate-400'
                  }`}
                >
                  {timeStr(m.time)}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-savanna-200 flex gap-2 shrink-0">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim()}
            className="px-4 py-2.5 rounded-xl bg-savanna-600 text-white font-semibold hover:bg-savanna-700 transition disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}