import { useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { useHost } from '../../context/HostContext';
import ChatModal from '../../components/ChatModal';

export default function HostMessages() {
  const { threads } = useChat();
  const { bookings } = useHost();
  const [openThread, setOpenThread] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const bookingThreads = threads.filter((t) => t.id.startsWith('booking:'));
  const filtered = bookingThreads.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase())
  );

  const activeThread = openThread
    ? bookingThreads.find((t) => t.id === openThread)
    : null;
  const activeBooking = activeThread
    ? bookings.find((b) => `booking:${b.id}` === activeThread.id)
    : null;

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-bold text-lg sm:text-xl text-savanna-900 flex items-center gap-2">
          <MessageCircle size={20} className="text-savanna-600" /> Messages
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Chat with your guests
        </p>
      </div>

      <div className="relative mb-4">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={16}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search conversations..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <MessageCircle
            size={40}
            className="mx-auto text-savanna-300 mb-3"
          />
          <p className="text-slate-500 text-sm">
            No conversations yet. Start chatting from a booking.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-savanna-200 divide-y divide-savanna-100">
          {filtered.map((t) => {
            const last = t.messages[t.messages.length - 1];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setOpenThread(t.id)}
                className="w-full flex items-center gap-3 p-3 sm:p-4 hover:bg-savanna-50 transition text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white font-bold shrink-0">
                  {t.title[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-savanna-900 truncate">
                      {t.title}
                    </span>
                    {(t.unread ?? 0) > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {t.unread}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {last ? last.text : 'No messages yet'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activeThread && activeBooking && (
        <ChatModal
          threadId={activeThread.id}
          title={activeThread.title}
          subtitle={`Booking · ${activeBooking.checkIn} → ${activeBooking.checkOut}`}
          autoReply="Thanks! I will respond shortly."
          onClose={() => setOpenThread(null)}
        />
      )}
    </div>
  );
}