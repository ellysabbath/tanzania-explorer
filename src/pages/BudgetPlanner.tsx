import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { Route, Plus, Trash2, Share2, MapPin, Save } from 'lucide-react';
import { places } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { uid, formatMoney } from '../lib/utils';
import type { Itinerary, ItineraryItem } from '../types';
import Container from '../components/Container';

export default function ItineraryPage() {
  const [params] = useSearchParams();
  const { itineraries, addItinerary, deleteItinerary, currency } = useApp();
  const [name, setName] = useState('My Tanzania Trip');
  const [items, setItems] = useState<ItineraryItem[]>(
    params.get('place') ? [{ placeId: params.get('place')!, days: 1 }] : []
  );
  const [selectedPlace, setSelectedPlace] = useState(places[0].id);

  const addPlace = () => {
    if (items.find((i) => i.placeId === selectedPlace)) return;
    setItems([...items, { placeId: selectedPlace, days: 1 }]);
  };

  const removePlace = (id: string) => setItems(items.filter((i) => i.placeId !== id));
  const setDays = (id: string, days: number) => setItems(items.map((i) => (i.placeId === id ? { ...i, days } : i)));

  const saveItinerary = () => {
    if (!items.length) return;
    const it: Itinerary = { id: uid(), name, items, createdAt: new Date().toISOString() };
    addItinerary(it);
    setItems([]);
    setName('My Tanzania Trip');
  };

  const totalDays = items.reduce((s, i) => s + i.days, 0);
  const totalCost = items.reduce((s, i) => {
    const place = places.find((p) => p.id === i.placeId);
    return s + (place ? place.entryFees.nonResident * 1000 + i.days * 150 : 0);
  }, 0);

  const shareItinerary = () => {
    const text = `My Tanzania Trip: ${name}\n` + items.map((i, idx) => {
      const p = places.find((pl) => pl.id === i.placeId);
      return `Day ${idx + 1}: ${p?.name} (${i.days} day${i.days > 1 ? 's' : ''})`;
    }).join('\n');
    navigator.clipboard.writeText(text);
    alert('Itinerary copied to clipboard!');
  };

  const dayPlan: { day: number; placeName: string }[] = [];
  let day = 1;
  items.forEach((i) => {
    const p = places.find((pl) => pl.id === i.placeId);
    for (let d = 0; d < i.days; d++) {
      dayPlan.push({ day: day++, placeName: p?.name ?? '' });
    }
  });

  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <Route className="text-savanna-600" /> Trip Planner
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">Build your day-by-day itinerary and save it</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Builder */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
            <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-2">Trip Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400 mb-3 sm:mb-4" />

            <div className="flex flex-col sm:flex-row gap-2">
              <select value={selectedPlace} onChange={(e) => setSelectedPlace(e.target.value)} className="flex-1 px-3 py-2.5 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400">
                {places.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.region}</option>)}
              </select>
              <button onClick={addPlace} className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm sm:text-base font-semibold hover:bg-savanna-700 transition shrink-0">
                <Plus size={18} /> Add
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12 sm:py-16 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Route size={40} className="mx-auto text-savanna-300 mb-3" />
              <p className="text-slate-500 text-sm sm:text-base px-4">No places added yet. Add a destination above to start building your trip.</p>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {items.map((item) => {
                const p = places.find((pl) => pl.id === item.placeId);
                if (!p) return null;
                return (
                  <div key={item.placeId} className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <img src={p.image} alt={p.name} className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-bold text-savanna-900 text-sm sm:text-base line-clamp-1">{p.name}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={12} /> {p.region}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 sm:shrink-0">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setDays(item.placeId, Math.max(1, item.days - 1))} className="w-8 h-8 rounded-lg bg-savanna-50 hover:bg-savanna-100 font-bold">−</button>
                        <span className="w-8 text-center font-semibold text-sm sm:text-base">{item.days}</span>
                        <button onClick={() => setDays(item.placeId, item.days + 1)} className="w-8 h-8 rounded-lg bg-savanna-50 hover:bg-savanna-100 font-bold">+</button>
                      </div>
                      <button onClick={() => removePlace(item.placeId)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {items.length > 0 && (
            <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
              <h3 className="font-bold text-savanna-900 mb-3 text-sm sm:text-base">Day-by-Day Plan</h3>
              <div className="space-y-1.5 sm:space-y-2">
                {dayPlan.map((d) => (
                  <div key={d.day} className="flex items-center gap-3 text-xs sm:text-sm">
                    <span className="w-14 font-bold text-savanna-700 shrink-0">Day {d.day}</span>
                    <span className="text-slate-600">{d.placeName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {items.length > 0 && (
            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
              <button onClick={saveItinerary} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm sm:text-base font-semibold hover:bg-savanna-700 transition">
                <Save size={18} /> Save Itinerary
              </button>
              <button onClick={shareItinerary} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm sm:text-base font-semibold hover:bg-savanna-50 transition">
                <Share2 size={18} /> Share
              </button>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="space-y-3 sm:space-y-4">
          <div className="bg-gradient-to-br from-savanna-600 to-savanna-800 rounded-2xl p-4 sm:p-5 text-white">
            <h3 className="font-bold text-base sm:text-lg mb-3">Trip Summary</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between"><span className="text-savanna-200">Places</span><span className="font-bold">{items.length}</span></div>
              <div className="flex justify-between"><span className="text-savanna-200">Total Days</span><span className="font-bold">{totalDays}</span></div>
              <div className="flex justify-between"><span className="text-savanna-200">Est. Entry Fees</span><span className="font-bold">{formatMoney(totalCost, currency)}</span></div>
            </div>
          </div>

          {itineraries.length > 0 && (
            <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
              <h3 className="font-bold text-savanna-900 mb-3 text-sm sm:text-base">Saved Itineraries</h3>
              <div className="space-y-2">
                {itineraries.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl bg-savanna-50">
                    <div className="min-w-0">
                      <div className="font-semibold text-xs sm:text-sm text-savanna-900 truncate">{it.name}</div>
                      <div className="text-[11px] sm:text-xs text-slate-500">{it.items.length} places · {it.items.reduce((s, x) => s + x.days, 0)} days</div>
                    </div>
                    <button onClick={() => deleteItinerary(it.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 transition shrink-0">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}