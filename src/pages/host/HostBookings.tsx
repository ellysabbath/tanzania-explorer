import { useState } from 'react';
import { Calendar, Users, CheckCircle, XCircle, MessageCircle } from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { useChat } from '../../context/ChatContext';
import { formatMoney } from '../../lib/utils';
import { Link } from 'react-router-dom';
import ChatModal from '../../components/ChatModal';

export default function HostBookings() {
  const { properties, bookings, updateBooking } = useHost();
  const { currency } = useApp();
  const { getThread } = useChat();

  // Which booking is currently being chatted?
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);

  const activeBooking = chatBookingId
    ? bookings.find((b) => b.id === chatBookingId)
    : null;

  const threadId = activeBooking ? `booking:${activeBooking.id}` : '';

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-bold text-lg sm:text-xl text-savanna-900">
          Bookings ({bookings.length})
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage guest bookings and confirm pending requests
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <Calendar size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">No bookings yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const prop = properties.find((p) => p.id === b.propertyId);
            const thread = getThread(`booking:${b.id}`);
            const unread = thread?.unread ?? 0;

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-savanna-200 p-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {/* Guest avatar */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white font-bold shrink-0">
                    {b.touristName[0]}
                  </div>

                  {/* Guest info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm sm:text-base text-savanna-900">
                      {b.touristName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {prop ? (
                        <Link
                          to={`/host/properties`}
                          className="hover:text-savanna-700 hover:underline"
                        >
                          {prop.name}
                        </Link>
                      ) : (
                        'Unknown property'
                      )}{' '}
                      · {b.touristEmail}
                    </div>
                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} /> {b.checkIn} → {b.checkOut}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={12} /> {b.guests} guests · {b.nights} nights
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                      <span className="text-slate-500">
                        Total:{' '}
                        <span className="font-bold text-savanna-900">
                          {formatMoney(b.total, currency)}
                        </span>
                      </span>
                      <span className="text-slate-500">
                        Commission:{' '}
                        <span className="font-semibold text-red-600">
                          −{formatMoney(b.commission, currency)}
                        </span>
                      </span>
                      <span className="text-slate-500">
                        You earn:{' '}
                        <span className="font-bold text-emerald-700">
                          {formatMoney(b.netEarning, currency)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:items-end gap-2 sm:shrink-0 mt-2 sm:mt-0 w-full sm:w-auto">
                    {/* Status / confirm buttons */}
                    <div className="flex items-center gap-2">
                      {b.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateBooking({ ...b, status: 'confirmed' })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                          >
                            <CheckCircle size={14} /> Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateBooking({ ...b, status: 'cancelled' })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                          >
                            <XCircle size={14} /> Cancel
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      )}
                    </div>

                    {/* Chat button */}
                    <button
                      type="button"
                      onClick={() => setChatBookingId(b.id)}
                      className="relative inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-ocean-50 text-ocean-800 text-xs font-semibold hover:bg-ocean-100 transition w-full sm:w-auto"
                    >
                      <MessageCircle size={14} /> Chat Guest
                      {unread > 0 && (
                        <span className="ml-1 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                          {unread}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Chat modal */}
      {activeBooking && (
        <ChatModal
          threadId={threadId}
          title={activeBooking.touristName}
          subtitle={`Booking · ${activeBooking.checkIn} → ${activeBooking.checkOut}`}
          autoReply={`Hello! Thanks for your message about my stay (${activeBooking.checkIn} → ${activeBooking.checkOut}). I'll reply soon!`}
          onClose={() => setChatBookingId(null)}
        />
      )}
    </div>
  );
}