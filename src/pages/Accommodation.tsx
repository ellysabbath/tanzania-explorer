import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Star, MapPin, ArrowRight } from 'lucide-react';
import { accommodations, places } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../lib/utils';
import type { BudgetLevel } from '../types';
import Container from '../components/Container';

export default function AccommodationPage() {
  const { currency } = useApp();
  const [budget, setBudget] = useState<BudgetLevel | 'all'>('all');
  const [placeFilter, setPlaceFilter] = useState('all');

  const filtered = useMemo(
    () =>
      accommodations.filter((a) => {
        if (budget !== 'all' && a.budget !== budget) return false;
        if (placeFilter !== 'all' && a.placeId !== placeFilter) return false;
        return true;
      }),
    [budget, placeFilter]
  );

  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <BedDouble className="text-savanna-600" /> Accommodation
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Click any stay to view full details, photos, amenities and booking
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 mb-5 sm:mb-6 flex flex-col sm:flex-row gap-2 sm:gap-3">
        <select
          value={budget}
          onChange={(e) => setBudget(e.target.value as BudgetLevel | 'all')}
          className="flex-1 px-3 py-2 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400"
        >
          <option value="all">Any Budget</option>
          <option value="low">Budget</option>
          <option value="mid">Mid-Range</option>
          <option value="high">Luxury</option>
        </select>
        <select
          value={placeFilter}
          onChange={(e) => setPlaceFilter(e.target.value)}
          className="flex-1 px-3 py-2 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400"
        >
          <option value="all">All Places</option>
          {places.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-savanna-300">
          <BedDouble size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">No stays match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {filtered.map((a) => {
            const place = places.find((p) => p.id === a.placeId);
            return (
              <Link
                key={a.id}
                to={`/stays/${a.id}`}
                className="group bg-white rounded-2xl overflow-hidden border border-savanna-100 hover:shadow-xl transition-all flex flex-col"
              >
                {/* Image (clickable — whole card is a Link) */}
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={a.image}
                    alt={a.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 sm:top-3 left-2 sm:left-3 text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/90 text-savanna-900">
                    {a.type}
                  </span>
                  <span className="absolute top-2 sm:top-3 right-2 sm:right-3 text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-savanna-600 text-white">
                    {a.budget}
                  </span>
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-savanna-900 text-sm sm:text-base line-clamp-1 group-hover:text-savanna-700 transition">
                      {a.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs sm:text-sm shrink-0">
                      <Star size={13} className="fill-amber-500 text-amber-500" />
                      <span className="font-semibold">{a.rating}</span>
                    </div>
                  </div>

                  {place && (
                    <p className="text-[11px] sm:text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin size={12} /> Near {place.name}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mt-2 sm:mt-3">
                    {a.amenities.slice(0, 3).map((am) => (
                      <span
                        key={am}
                        className="text-[10px] sm:text-xs bg-savanna-50 text-savanna-800 px-2 py-0.5 rounded-full"
                      >
                        {am}
                      </span>
                    ))}
                    {a.amenities.length > 3 && (
                      <span className="text-[10px] sm:text-xs text-slate-500">
                        +{a.amenities.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3 sm:mt-4 pt-3 border-t border-savanna-100">
                    <div>
                      <span className="text-base sm:text-xl font-extrabold text-savanna-900">
                        {formatMoney(a.pricePerNight, currency)}
                      </span>
                      <span className="text-[11px] sm:text-xs text-slate-500"> /night</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-savanna-700 group-hover:gap-2 transition-all">
                      View details <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Container>
  );
}