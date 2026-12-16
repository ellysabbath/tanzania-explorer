import { useMemo } from 'react';
import { MapPin, Users, Ticket, TrendingUp, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { guides, places } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';
import GuidePage from './GuidePage';

export default function GuidePlaces() {
  const { user } = useAuth();
  const { bookings, currency } = useApp();

  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const myBookings = bookings.filter((b) => b.guideId === guide.id);

  const placesData = useMemo(() => {
    const map = new Map<
      string,
      {
        placeId: string;
        placeName: string;
        region: string;
        image: string;
        bookingCount: number;
        totalRevenue: number;
        visitors: Set<string>;
      }
    >();

    myBookings.forEach((b) => {
      if (!b.placeId) return;
      const place = places.find((p) => p.id === b.placeId);
      if (!place) return;

      const existing = map.get(place.id) ?? {
        placeId: place.id,
        placeName: place.name,
        region: place.region,
        image: place.image,
        bookingCount: 0,
        totalRevenue: 0,
        visitors: new Set<string>(),
      };

      existing.bookingCount += 1;
      existing.totalRevenue += b.total;
      existing.visitors.add(b.touristEmail || 'guest@example.com');
      map.set(place.id, existing);
    });

    return Array.from(map.values()).sort(
      (a, b) => b.bookingCount - a.bookingCount
    );
  }, [myBookings]);

  return (
    <GuidePage
      title="Places Requested"
      description="Places your visitors want to explore"
      icon={MapPin}
    >
      <div className="space-y-5">
        {placesData.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <MapPin size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No places requested yet. Once you get bookings, they'll appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {placesData.map((place, idx) => (
              <div
                key={place.placeId}
                className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition"
              >
                <div className="flex items-start gap-3">
                  {/* Rank badge */}
                  <div className="w-8 h-8 rounded-lg bg-savanna-100 text-savanna-800 font-bold text-sm flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>

                  {/* Image */}
                  <img
                    src={place.image}
                    alt={place.placeName}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-savanna-900 truncate">
                          {place.placeName}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={11} /> {place.region}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-sm text-emerald-700">
                          {formatMoney(place.totalRevenue, currency)}
                        </div>
                        <div className="text-[10px] text-slate-500">total revenue</div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Ticket size={12} /> {place.bookingCount} booking
                        {place.bookingCount === 1 ? '' : 's'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={12} /> {place.visitors.size} visitor
                        {place.visitors.size === 1 ? '' : 's'}
                      </span>
                    </div>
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