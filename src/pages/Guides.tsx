import { Link } from 'react-router-dom';
import { Star, Languages, Briefcase } from 'lucide-react';
import { guides } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../lib/utils';
import Container from '../components/Container';

export default function Guides() {
  const { currency } = useApp();

  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">Verified Tour Guides</h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">Connect with licensed local guides across Tanzania</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {guides.map((g) => (
          <Link key={g.id} to={`/guides/${g.id}`} className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6 hover:shadow-xl transition-all group">
            <div className="flex items-start gap-3 sm:gap-4">
              <img src={g.photo} alt={g.name} className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-savanna-100 shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-base sm:text-lg text-savanna-900 group-hover:text-savanna-700 truncate">{g.name}</h3>
                <div className="flex items-center gap-1 text-xs sm:text-sm mt-1">
                  <Star size={14} className="fill-amber-500 text-amber-500" />
                  <span className="font-semibold text-savanna-900">{g.rating}</span>
                  <span className="text-slate-400">({g.reviews})</span>
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-3 line-clamp-2">{g.bio}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {g.specialties.map((s) => (
                <span key={s} className="text-[10px] sm:text-xs bg-savanna-50 text-savanna-800 px-2 py-0.5 rounded-full font-medium">{s}</span>
              ))}
            </div>
            <div className="flex items-center gap-3 sm:gap-4 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-savanna-100 text-[11px] sm:text-xs text-slate-500">
              <span className="flex items-center gap-1"><Languages size={13} /> {g.languages.length} langs</span>
              <span className="flex items-center gap-1"><Briefcase size={13} /> {g.experience} yrs</span>
              <span className="ml-auto font-bold text-savanna-900 text-xs sm:text-sm">{formatMoney(g.pricePerDay, currency)}/day</span>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}