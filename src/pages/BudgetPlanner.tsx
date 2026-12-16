import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calculator, Users, Calendar, Lightbulb, Check } from 'lucide-react';
import { places, budgetOptions } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../lib/utils';

export default function BudgetPlanner() {
  const [params] = useSearchParams();
  const initialPlace = params.get('place') ?? places[0].id;
  const [placeId, setPlaceId] = useState(initialPlace);
  const [days, setDays] = useState(3);
  const [people, setPeople] = useState(2);
  const [showCompare, setShowCompare] = useState(true);
  const { currency } = useApp();

  const place = places.find((p) => p.id === placeId) ?? places[0];

  const calc = useMemo(() => {
    return budgetOptions.map((b) => {
      const accommodation = b.accommodation * days;
      const food = b.food * days;
      const transport = b.transport * 2; // round trip estimate
      const entry = place.entryFees.nonResident * people;
      const guide = b.guide * days;
      const perPerson = accommodation + food + transport + entry + guide;
      const total = perPerson * people;
      return { ...b, accommodation, food, transport, entry, guide, perPerson, total };
    });
  }, [place, days, people]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <Calculator className="text-savanna-600" /> Budget Planner
        </h1>
        <p className="text-slate-500 mt-1">Compare Low, Mid, and Luxury costs side-by-side</p>
      </div>

      {/* Inputs */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-5 mb-6 grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold text-savanna-900 mb-1.5">Destination</label>
          <select value={placeId} onChange={(e) => setPlaceId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 focus:outline-none focus:ring-2 focus:ring-savanna-400">
            {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-savanna-900 mb-1.5 flex items-center gap-1"><Calendar size={14} /> Days</label>
          <div className="flex gap-2">
            {[1, 3, 7].map((d) => (
              <button key={d} onClick={() => setDays(d)} className={`flex-1 py-2 rounded-xl font-semibold text-sm transition ${days === d ? 'bg-savanna-600 text-white' : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'}`}>
                {d}d
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-savanna-900 mb-1.5 flex items-center gap-1"><Users size={14} /> People</label>
          <div className="flex items-center gap-2">
            <button onClick={() => setPeople(Math.max(1, people - 1))} className="w-10 h-10 rounded-xl bg-savanna-50 hover:bg-savanna-100 font-bold text-savanna-800">−</button>
            <span className="flex-1 text-center font-bold text-lg text-savanna-900">{people}</span>
            <button onClick={() => setPeople(people + 1)} className="w-10 h-10 rounded-xl bg-savanna-50 hover:bg-savanna-100 font-bold text-savanna-800">+</button>
          </div>
        </div>
      </div>

      {/* Budget cards */}
      <div className="grid lg:grid-cols-3 gap-6">
        {calc.map((b) => (
          <div key={b.level} className={`relative rounded-2xl border-2 p-6 transition ${b.level === 'low' ? 'border-emerald-200 bg-emerald-50/30' : b.level === 'mid' ? 'border-ocean-200 bg-ocean-50/30' : 'border-amber-200 bg-amber-50/30'}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-extrabold text-savanna-900">{b.label}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{b.description}</p>
              </div>
              <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${b.level === 'low' ? 'bg-emerald-200 text-emerald-800' : b.level === 'mid' ? 'bg-ocean-200 text-ocean-800' : 'bg-amber-200 text-amber-800'}`}>
                {b.level}
              </span>
            </div>

            <div className="text-center py-4 mb-4 bg-white rounded-xl">
              <div className="text-xs text-slate-500">Total for {people} people, {days} days</div>
              <div className="text-3xl font-extrabold text-savanna-900 mt-1">{formatMoney(b.total, currency)}</div>
              <div className="text-xs text-slate-400 mt-1">{formatMoney(b.perPerson, currency)} per person</div>
            </div>

            <div className="space-y-2 text-sm">
              {[
                { label: 'Accommodation', value: b.accommodation },
                { label: 'Food', value: b.food },
                { label: 'Transport', value: b.transport },
                { label: 'Entry Fees', value: b.entry },
                { label: 'Guide', value: b.guide },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1">
                  <span className="text-slate-600">{row.label}</span>
                  <span className="font-semibold text-savanna-900">{formatMoney(row.value, currency)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-savanna-100">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-savanna-900 mb-2">
                <Lightbulb size={16} className="text-amber-500" /> Money-Saving Tips
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {b.tips.map((t, i) => (
                  <li key={i} className="flex gap-1.5"><Check size={12} className="text-emerald-600 mt-0.5 shrink-0" />{t}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison table */}
      {showCompare && (
        <div className="mt-8 bg-white rounded-2xl border border-savanna-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-savanna-100 flex items-center justify-between">
            <h3 className="font-bold text-savanna-900">Side-by-Side Comparison</h3>
            <button onClick={() => setShowCompare(false)} className="text-sm text-slate-500 hover:text-savanna-800">Hide</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-savanna-50">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-savanna-900">Cost Item</th>
                  {calc.map((b) => <th key={b.level} className="text-center px-4 py-3 font-semibold text-savanna-900 capitalize">{b.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Accommodation', key: 'accommodation' as const },
                  { label: 'Food', key: 'food' as const },
                  { label: 'Transport', key: 'transport' as const },
                  { label: 'Entry Fees', key: 'entry' as const },
                  { label: 'Guide', key: 'guide' as const },
                ].map((row) => (
                  <tr key={row.label} className="border-t border-savanna-100">
                    <td className="px-5 py-3 text-slate-600">{row.label}</td>
                    {calc.map((b) => <td key={b.level} className="text-center px-4 py-3 font-medium text-savanna-900">{formatMoney(b[row.key], currency)}</td>)}
                  </tr>
                ))}
                <tr className="border-t-2 border-savanna-200 bg-savanna-50 font-bold">
                  <td className="px-5 py-3 text-savanna-900">Total ({people} people)</td>
                  {calc.map((b) => <td key={b.level} className="text-center px-4 py-3 text-savanna-900">{formatMoney(b.total, currency)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}