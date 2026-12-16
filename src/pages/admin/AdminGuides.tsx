import { Star, Users, Briefcase } from 'lucide-react';
import { guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';

export default function AdminGuides() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-bold text-lg sm:text-xl text-savanna-900 flex items-center gap-2">
          <Users size={20} className="text-savanna-600" /> All Guides
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Verify guides and manage their status
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {guides.map((g) => (
          <div key={g.id} className="bg-white rounded-2xl border border-savanna-200 p-4">
            <div className="flex items-start gap-3">
              <img src={g.photo} alt={g.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-savanna-900 text-sm truncate">{g.name}</div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <Star size={12} className="fill-amber-500 text-amber-500" />
                  {g.rating} · {g.reviews} reviews
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold mt-1.5">
                  ✓ Verified
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-3 line-clamp-2">{g.bio}</p>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-savanna-100 text-xs">
              <span className="flex items-center gap-1 text-slate-500">
                <Briefcase size={12} /> {g.experience} yrs
              </span>
              <span className="font-bold text-savanna-900">
                {formatMoney(g.pricePerDay, 'USD')}/day
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}