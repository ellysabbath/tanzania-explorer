import { useState, useMemo } from 'react';
import {
  Ticket, Calendar, Users, MapPin, CheckCircle, XCircle,
  Clock, Search, DollarSign, MessageCircle, ChevronDown,
  ChevronUp, Info, AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useActivity } from '../../context/ActivityContext';
import { useNotifications } from '../../context/NotificationContext';
import { useGuideBilling } from '../../context/GuideBillingContext';
import { guides, places } from '../../data/demoData';
import { formatMoney, uid } from '../../lib/utils';
import { calculateCommission, formatCommissionRate } from '../../lib/commission';
import GuidePage from './GuidePage';

type FilterStatus = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

export default function GuideRequests() {
  const { user } = useAuth();
  const { bookings, updateBooking, currency } = useApp();
  const { log } = useActivity();
  const { addNotification } = useNotifications();
  const { myBilling } = useGuideBilling();

  const [filter, setFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const myBookings = bookings.filter((b) => b.guideId === guide.id);

  const filtered = useMemo(() => {
    return myBookings
      .filter((b) => filter === 'all' || b.status === filter)
      .filter(
        (b) =>
          !searchQuery ||
          (b.touristName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (b.touristEmail || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.date.includes(searchQuery)
      )
      .sort((a, b) => (b.createdAt || b.date).localeCompare(a.createdAt || a.date));
  }, [myBookings, filter, searchQuery]);

  const pendingCount = myBookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = myBookings.filter((b) => b.status === 'confirmed').length;
  const completedCount = myBookings.filter((b) => b.status === 'completed').length;

  const confirmBooking = (bookingId: string) => {
    const booking = myBookings.find((b) => b.id === bookingId);
    if (!booking) return;

    updateBooking({ ...booking, status: 'confirmed' });

    log('booking_created', `Confirmed booking · ${booking.touristName}`, {
      description: `${booking.date} · ${booking.people} people`,
      link: '/guide/requests',
    });

    addNotification({
      title: `Booking confirmed for ${booking.touristName}`,
      message: `Trip on ${booking.date} · ${booking.people} people`,
      type: 'booking',
      link: '/guide/requests',
    });
  };

  const completeBooking = (bookingId: string) => {
    const booking = myBookings.find((b) => b.id === bookingId);
    if (!booking) return;

    updateBooking({ ...booking, status: 'completed' });

    log('booking_created', `Completed trip · ${booking.touristName}`, {
      description: `${booking.date} · ${formatMoney(booking.total, currency)}`,
      link: '/guide/requests',
    });
  };

  const cancelBooking = (bookingId: string) => {
    const booking = myBookings.find((b) => b.id === bookingId);
    if (!booking) return;

    if (!confirm(`Cancel booking from ${booking.touristName}?`)) return;

    updateBooking({ ...booking, status: 'cancelled' });

    log('booking_cancelled', `Cancelled booking · ${booking.touristName}`, {
      description: booking.date,
    });
  };

  return (
    <GuidePage
      title="Trip Requests"
      description="Manage all your bookings — confirm, complete, or cancel"
      icon={Ticket}
    >
      <div className="space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total Requests"
            value={myBookings.length}
            icon={Ticket}
            color="bg-savanna-100 text-savanna-700"
          />
          <StatCard
            label="Pending"
            value={pendingCount}
            icon={Clock}
            color="bg-amber-100 text-amber-700"
          />
          <StatCard
            label="Confirmed"
            value={confirmedCount}
            icon={CheckCircle}
            color="bg-emerald-100 text-emerald-700"
          />
          <StatCard
            label="Completed"
            value={completedCount}
            icon={CheckCircle}
            color="bg-ocean-100 text-ocean-700"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 space-y-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by guest name, email, or date..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as FilterStatus[]).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                    filter === f
                      ? 'bg-savanna-600 text-white'
                      : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>
        </div>

        {/* Requests list */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <Ticket size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              {myBookings.length === 0
                ? 'No booking requests yet.'
                : 'No requests match this filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((b) => {
              const isExpanded = expandedId === b.id;
              const place = b.placeId
                ? places.find((p) => p.id === b.placeId)
                : null;
              const billing = myBilling(guide.id).find(
                (gb) => gb.bookingId === b.id
              );

              const StatusIcon =
                b.status === 'pending'
                  ? Clock
                  : b.status === 'confirmed'
                  ? CheckCircle
                  : b.status === 'completed'
                  ? CheckCircle
                  : XCircle;

              const statusColor =
                b.status === 'pending'
                  ? 'bg-amber-100 text-amber-700'
                  : b.status === 'confirmed'
                  ? 'bg-emerald-100 text-emerald-700'
                  : b.status === 'completed'
                  ? 'bg-ocean-100 text-ocean-700'
                  : 'bg-red-100 text-red-700';

              return (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-savanna-200 overflow-hidden"
                >
                  {/* Header row */}
                  <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white font-bold shrink-0">
                      {(b.touristName || 'G')[0]?.toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-savanna-900 truncate">
                            {b.touristName || 'Guest'}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {b.touristEmail || 'guest@example.com'}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${statusColor}`}
                        >
                          <StatusIcon size={11} /> {b.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} /> {b.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={12} /> {b.people} people
                        </span>
                        {place && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} /> {place.name}
                          </span>
                        )}
                        <span className="font-semibold text-savanna-900">
                          {formatMoney(b.total, currency)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : b.id)}
                      className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-600 shrink-0"
                      aria-label="Toggle details"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  {/* Actions row */}
                  <div className="px-4 pb-4 flex flex-wrap gap-2">
                    {b.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => confirmBooking(b.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                        >
                          <CheckCircle size={13} /> Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => cancelBooking(b.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                        >
                          <XCircle size={13} /> Cancel
                        </button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => completeBooking(b.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ocean-600 text-white text-xs font-semibold hover:bg-ocean-700 transition"
                      >
                        <CheckCircle size={13} /> Mark Complete
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => alert('Chat with guest (demo)')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-savanna-200 text-savanna-800 text-xs font-semibold hover:bg-savanna-50 transition"
                    >
                      <MessageCircle size={13} /> Chat
                    </button>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-savanna-100 space-y-3">
                      {/* Pricing breakdown */}
                      <div className="bg-savanna-50 rounded-xl p-3 space-y-2 text-sm">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Total paid by guest</span>
                          <span className="font-semibold text-savanna-900">
                            {formatMoney(b.total, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">
                            Platform commission ({formatCommissionRate()})
                          </span>
                          <span className="font-semibold text-red-600">
                            −{formatMoney(b.commission ?? 0, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-savanna-200 font-bold text-savanna-900">
                          <span>You receive</span>
                          <span className="text-emerald-700">
                            {formatMoney(b.netAmount ?? 0, currency)}
                          </span>
                        </div>
                      </div>

                      {billing && (
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Info size={12} className="text-savanna-600" />
                          Invoice: <span className="font-mono font-semibold">{billing.invoiceNumber}</span>
                        </div>
                      )}

                      {b.qrCode && (
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Ticket size={12} className="text-savanna-600" />
                          QR: <span className="font-mono font-semibold">{b.qrCode}</span>
                        </div>
                      )}

                      {b.createdAt && (
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Clock size={12} className="text-savanna-600" />
                          Requested: {new Date(b.createdAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </GuidePage>
  );
}

function StatCard({
  label, value, icon: Icon, color,
}: {
  label: string;
  value: string | number;
  icon: typeof Ticket;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${color}`}>
        <Icon size={20} />
      </div>
      <div className="text-lg sm:text-2xl font-extrabold text-savanna-900 leading-tight">
        {value}
      </div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}