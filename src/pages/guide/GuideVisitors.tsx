import { useMemo, useState } from 'react';
import {
  Users, Search, Calendar, Mail, MapPin, DollarSign,
  Ticket, User as UserIcon, Star, Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useGuideBilling } from '../../context/GuideBillingContext';
import { guides, places } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';
import GuidePage from './GuidePage';

export default function GuideVisitors() {
  const { user } = useAuth();
  const { bookings, currency } = useApp();
  const { myBilling } = useGuideBilling();
  const [searchQuery, setSearchQuery] = useState('');

  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const guideBilling = myBilling(guide.id);
  const myBookings = bookings.filter((b) => b.guideId === guide.id);

  /* Build unique visitor profiles */
  const visitors = useMemo(() => {
    const map = new Map<
      string,
      {
        email: string;
        name: string;
        bookings: typeof myBookings;
        totalSpent: number;
        places: Set<string>;
        lastBookingDate: string;
        billing: typeof guideBilling;
      }
    >();

    myBookings.forEach((b) => {
      const email = b.touristEmail || 'guest@example.com';
      const existing = map.get(email) ?? {
        email,
        name: b.touristName || 'Guest',
        bookings: [],
        totalSpent: 0,
        places: new Set<string>(),
        lastBookingDate: b.date,
        billing: [],
      };

      existing.bookings.push(b);
      existing.totalSpent += b.total;

      const place = b.placeId
        ? places.find((p) => p.id === b.placeId)
        : null;
      if (place) existing.places.add(place.name);

      if (b.date > existing.lastBookingDate) {
        existing.lastBookingDate = b.date;
      }

      map.set(email, existing);
    });

    // Attach billing entries
    guideBilling.forEach((gb) => {
      const existing = map.get(gb.touristEmail);
      if (existing) {
        existing.billing.push(gb);
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => b.totalSpent - a.totalSpent
    );
  }, [myBookings, guideBilling]);

  const filtered = useMemo(() => {
    if (!searchQuery) return visitors;
    const q = searchQuery.toLowerCase();
    return visitors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q)
    );
  }, [visitors, searchQuery]);

  const totalVisitors = visitors.length;
  const totalSpent = visitors.reduce((s, v) => s + v.totalSpent, 0);

  return (
    <GuidePage
      title="My Visitors"
      description="All tourists who booked with you"
      icon={Users}
    >
      <div className="space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Total Visitors"
            value={totalVisitors}
            icon={Users}
            color="bg-ocean-100 text-ocean-700"
          />
          <StatCard
            label="Total Bookings"
            value={myBookings.length}
            icon={Ticket}
            color="bg-pink-100 text-pink-700"
          />
          <StatCard
            label="Total Revenue"
            value={formatMoney(totalSpent, currency)}
            icon={DollarSign}
            color="bg-emerald-100 text-emerald-700"
          />
          <StatCard
            label="Avg per Visitor"
            value={formatMoney(
              totalVisitors > 0 ? totalSpent / totalVisitors : 0,
              currency
            )}
            icon={Star}
            color="bg-amber-100 text-amber-700"
          />
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search visitors by name or email..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 bg-white"
          />
        </div>

        {/* Visitors list */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <Users size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No visitors yet. Complete bookings to see them here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((visitor) => (
              <div
                key={visitor.email}
                className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition"
              >
                <div className="flex flex-col sm:flex-row items-start gap-3">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
                    {visitor.name[0]?.toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-savanna-900 truncate">
                          {visitor.name}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Mail size={11} /> {visitor.email}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">
                          Total Spent
                        </div>
                        <div className="font-bold text-emerald-700 text-base">
                          {formatMoney(visitor.totalSpent, currency)}
                        </div>
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Ticket size={12} /> {visitor.bookings.length} booking
                        {visitor.bookings.length === 1 ? '' : 's'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12} /> Last: {visitor.lastBookingDate}
                      </span>
                      {visitor.places.size > 0 && (
                        <span className="flex items-center gap-1">
                          <MapPin size={12} /> {visitor.places.size} place
                          {visitor.places.size === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>

                    {/* Places chips */}
                    {visitor.places.size > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {Array.from(visitor.places).map((placeName) => (
                          <span
                            key={placeName}
                            className="text-[10px] bg-ocean-50 text-ocean-800 px-2 py-0.5 rounded-full font-medium"
                          >
                            {placeName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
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
  icon: typeof Users;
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