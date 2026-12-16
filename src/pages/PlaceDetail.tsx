import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, Clock, Ticket, Shield, Shirt, Bus, Calendar, Route } from 'lucide-react';
import { places, reviews } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { formatMoney, budgetColors, categoryColors } from '../lib/utils';
import { useState } from 'react';
import Container from '../components/Container';

export default function PlaceDetail() {
  const { id } = useParams();
  const place = places.find((p) => p.id === id);
  const { currency } = useApp();
  const [activeImg, setActiveImg] = useState(0);

  if (!place) {
    return (
      <Container className="py-16 sm:py-20 text-center">
        <h1 className="text-xl sm:text-2xl font-bold">Place not found</h1>
        <Link to="/discover" className="text-savanna-700 font-semibold hover:underline mt-4 inline-block">← Back to Discover</Link>
      </Container>
    );
  }

  const placeReviews = reviews.filter((r) => r.placeId === place.id);

  return (
    <Container className="py-5 sm:py-6">
      <Link to="/discover" className="inline-flex items-center gap-1 text-savanna-700 font-medium hover:gap-2 transition-all mb-3 sm:mb-4 text-sm sm:text-base">
        <ArrowLeft size={18} /> Back to Discover
      </Link>

      {/* Gallery */}
      <div className="grid md:grid-cols-3 gap-2 sm:gap-3 mb-6 sm:mb-8 h-56 sm:h-72 lg:h-96">
        <div className="md:col-span-2 rounded-2xl overflow-hidden relative">
          <img src={place.gallery[activeImg] ?? place.image} alt={place.name} className="w-full h-full object-cover" />
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex flex-wrap gap-1.5 sm:gap-2">
            <span className={`text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-3 py-0.5 sm:py-1 rounded-full ${categoryColors[place.category]}`}>{place.category}</span>
            <span className={`text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border ${budgetColors[place.budgetTag]}`}>{place.budgetTag}</span>
          </div>
        </div>
        <div className="hidden md:flex flex-col gap-2 sm:gap-3">
          {place.gallery.slice(0, 3).map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImg(i)}
              className={`flex-1 rounded-xl overflow-hidden border-2 transition ${activeImg === i ? 'border-savanna-500' : 'border-transparent hover:border-savanna-300'}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5 sm:space-y-8 min-w-0">
          <div>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-savanna-900 break-words">{place.name}</h1>
                <p className="flex items-center gap-1.5 text-slate-500 mt-1.5 sm:mt-2 text-sm sm:text-base">
                  <MapPin size={16} /> {place.region}, Tanzania
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-lg shrink-0">
                <Star size={18} className="fill-amber-500 text-amber-500" />
                <span className="font-bold text-savanna-900">{place.rating}</span>
                <span className="text-slate-500 text-sm">({place.reviews})</span>
              </div>
            </div>
            <p className="text-slate-700 mt-3 sm:mt-4 leading-relaxed text-sm sm:text-base">{place.description}</p>
          </div>

          <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
            <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-2 sm:mb-3">History & Background</h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">{place.history}</p>
          </section>

          <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
            <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-3 sm:mb-4 flex items-center gap-2">
              <Bus size={20} className="text-savanna-600" /> How to Get There
            </h2>
            <div className="space-y-2 sm:space-y-3">
              {place.howToGetThere.map((t, i) => (
                <div key={i} className="flex items-center justify-between gap-3 bg-savanna-50 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3">
                  <span className="font-semibold text-savanna-900 text-sm sm:text-base">{t.mode}</span>
                  <div className="text-right">
                    <div className="font-bold text-savanna-800 text-sm sm:text-base">{t.cost}</div>
                    <div className="text-[11px] sm:text-xs text-slate-500">{t.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
              <h3 className="font-bold text-savanna-900 mb-2 flex items-center gap-2 text-sm sm:text-base"><Calendar size={18} className="text-savanna-600" /> Best Time to Visit</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{place.bestTime}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
              <h3 className="font-bold text-savanna-900 mb-2 flex items-center gap-2 text-sm sm:text-base"><Clock size={18} className="text-savanna-600" /> Opening Hours</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{place.openingHours}</p>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
            <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-3 flex items-center gap-2"><Ticket size={20} className="text-savanna-600" /> Entry Fees</h2>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { label: 'Citizen', usd: place.entryFees.citizen / 2600 },
                { label: 'Resident', usd: place.entryFees.resident / 2600 },
                { label: 'Non-Res', usd: place.entryFees.nonResident },
              ].map((f) => (
                <div key={f.label} className="bg-savanna-50 rounded-xl p-2 sm:p-3 text-center">
                  <div className="text-[10px] sm:text-xs text-slate-500 mb-1">{f.label}</div>
                  <div className="font-bold text-savanna-900 text-xs sm:text-base">{formatMoney(f.usd, currency)}</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-2 sm:mt-3">Fees are updated regularly. Confirm at park gate.</p>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
              <h3 className="font-bold text-savanna-900 mb-3 flex items-center gap-2 text-sm sm:text-base"><Shield size={18} className="text-savanna-600" /> Safety Tips</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                {place.safetyTips.map((t, i) => <li key={i} className="flex gap-2"><span className="text-savanna-500 shrink-0">•</span>{t}</li>)}
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
              <h3 className="font-bold text-savanna-900 mb-3 flex items-center gap-2 text-sm sm:text-base"><Shirt size={18} className="text-savanna-600" /> What to Wear</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                {place.whatToWear.map((t, i) => <li key={i} className="flex gap-2"><span className="text-savanna-500 shrink-0">•</span>{t}</li>)}
              </ul>
            </div>
          </section>

          {placeReviews.length > 0 && (
            <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
              <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-3 sm:mb-4">Reviews ({placeReviews.length})</h2>
              <div className="space-y-3 sm:space-y-4">
                {placeReviews.map((r) => (
                  <div key={r.id} className="border-b border-savanna-100 last:border-0 pb-3 sm:pb-4 last:pb-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-savanna-900 text-sm sm:text-base">{r.userName}</span>
                        {r.verified && <span className="text-[10px] sm:text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">✓ Visited</span>}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={13} className={i < r.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2">{r.comment}</p>
                    <p className="text-[11px] sm:text-xs text-slate-400 mt-1">{r.date}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar (sticky on desktop) */}
        <div className="space-y-3 sm:space-y-4 lg:sticky lg:top-6 h-fit">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100 shadow-sm">
            <h3 className="font-bold text-savanna-900 mb-3">Plan This Trip</h3>
            <div className="space-y-2">
              <Link to={`/planner?place=${place.id}`} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-savanna-600 text-white text-sm sm:text-base font-semibold hover:bg-savanna-700 transition">
                💰 Budget Planner
              </Link>
              <Link to={`/itinerary?place=${place.id}`} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm sm:text-base font-semibold hover:bg-savanna-50 transition">
                <Route size={18} /> Add to Itinerary
              </Link>
              <a href={place.mapUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm sm:text-base font-semibold hover:bg-savanna-50 transition">
                <MapPin size={18} /> Open in Maps
              </a>
            </div>
          </div>

          {place.nearby.length > 0 && (
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
              <h3 className="font-bold text-savanna-900 mb-3">Nearby Places</h3>
              <div className="space-y-2">
                {place.nearby.map((nid) => {
                  const n = places.find((p) => p.id === nid);
                  if (!n) return null;
                  return (
                    <Link key={nid} to={`/place/${nid}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-savanna-50 transition">
                      <img src={n.image} alt={n.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-savanna-900 line-clamp-1">{n.name}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1"><Star size={12} className="fill-amber-500 text-amber-500" />{n.rating}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}