import { Link } from 'react-router-dom';
import { Star, MapPin } from 'lucide-react';
import type { Place } from '../types';
import { budgetColors, categoryColors } from '../lib/utils';

export default function PlaceCard({ place }: { place: Place }) {
  return (
    <Link
      to={`/place/${place.id}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-savanna-100 hover:-translate-y-1 flex flex-col"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={place.image}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className={`absolute top-2 sm:top-3 left-2 sm:left-3 text-[10px] sm:text-xs font-bold uppercase tracking-wide px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full ${categoryColors[place.category]}`}>
          {place.category}
        </span>
        <span className={`absolute top-2 sm:top-3 right-2 sm:right-3 text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border ${budgetColors[place.budgetTag]}`}>
          {place.budgetTag}
        </span>
        <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 flex items-center gap-1 text-white text-xs sm:text-sm font-semibold bg-black/40 backdrop-blur-sm px-2 py-0.5 sm:py-1 rounded-lg">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {place.rating}
          <span className="text-white/70 font-normal hidden xs:inline">({place.reviews})</span>
        </div>
      </div>
      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-base sm:text-lg text-savanna-900 group-hover:text-savanna-700 transition line-clamp-1">{place.name}</h3>
        <p className="flex items-center gap-1 text-xs sm:text-sm text-slate-500 mt-1">
          <MapPin size={13} /> {place.region}, Tanzania
        </p>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed flex-1">{place.description}</p>
      </div>
    </Link>
  );
}