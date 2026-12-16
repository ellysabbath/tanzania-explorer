import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { places } from '../data/demoData';
import PlaceCard from '../components/PlaceCard';
import Container from '../components/Container';
import type { PlaceCategory, BudgetLevel } from '../types';

const categories: { value: PlaceCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'safari', label: 'Safari' },
  { value: 'beach', label: 'Beach' },
  { value: 'mountain', label: 'Mountain' },
  { value: 'culture', label: 'Culture' },
  { value: 'hidden', label: 'Hidden Gems' },
];

const budgets: { value: BudgetLevel | 'all'; label: string }[] = [
  { value: 'all', label: 'Any Budget' },
  { value: 'low', label: 'Low' },
  { value: 'mid', label: 'Mid' },
  { value: 'high', label: 'Luxury' },
];

export default function Discover() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all');
  const [budget, setBudget] = useState<BudgetLevel | 'all'>('all');
  const [region, setRegion] = useState('all');
  const [familyOnly, setFamilyOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const regions = useMemo(() => ['all', ...new Set(places.map((p) => p.region))], []);

  const filtered = useMemo(() => {
    return places.filter((p) => {
      if (query && !p.name.toLowerCase().includes(query.toLowerCase()) && !p.region.toLowerCase().includes(query.toLowerCase())) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (budget !== 'all' && p.budgetTag !== budget) return false;
      if (region !== 'all' && p.region !== region) return false;
      if (familyOnly && !p.familyFriendly) return false;
      return true;
    });
  }, [query, category, budget, region, familyOnly]);

  const clearFilters = () => {
    setQuery(''); setCategory('all'); setBudget('all'); setRegion('all'); setFamilyOnly(false);
  };
  const activeFilters = [category !== 'all', budget !== 'all', region !== 'all', familyOnly].filter(Boolean).length;

  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">Discover Exotic Places</h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">Explore {places.length} verified destinations across Tanzania</p>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-3 sm:mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or region..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 bg-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-savanna-200 bg-white font-medium text-savanna-800 hover:bg-savanna-50 transition relative text-sm sm:text-base"
        >
          <SlidersHorizontal size={18} /> Filters
          {activeFilters > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-savanna-600 text-white text-xs flex items-center justify-center">{activeFilters}</span>
          )}
        </button>
      </div>

      {/* Category pills — horizontally scrollable on mobile */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1 mb-3 sm:mb-4">
        {categories.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition shrink-0 ${
              category === c.value ? 'bg-savanna-600 text-white shadow-sm' : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Advanced filters */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 mb-5 sm:mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">Budget</label>
            <select value={budget} onChange={(e) => setBudget(e.target.value as BudgetLevel | 'all')} className="w-full px-3 py-2 rounded-lg border border-savanna-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400">
              {budgets.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">Region</label>
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-savanna-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400">
              {regions.map((r) => <option key={r} value={r}>{r === 'all' ? 'All Regions' : r}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={familyOnly} onChange={(e) => setFamilyOnly(e.target.checked)} className="w-4 h-4 rounded accent-savanna-600" />
              <span className="text-xs sm:text-sm font-medium text-savanna-900">Family-friendly only</span>
            </label>
          </div>
        </div>
      )}

      {activeFilters > 0 && (
        <button onClick={clearFilters} className="inline-flex items-center gap-1 text-xs sm:text-sm text-savanna-700 font-medium hover:text-savanna-900 mb-3 sm:mb-4">
          <X size={14} /> Clear all filters
        </button>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16 sm:py-20">
          <p className="text-slate-500 text-base sm:text-lg">No places match your filters.</p>
          <button onClick={clearFilters} className="mt-3 text-savanna-700 font-semibold hover:underline">Reset filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {filtered.map((p) => <PlaceCard key={p.id} place={p} />)}
        </div>
      )}
    </Container>
  );
}