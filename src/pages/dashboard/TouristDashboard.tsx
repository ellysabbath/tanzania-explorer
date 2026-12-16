import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, MapPin, Star, Ticket, Heart, Route, Search,
  CheckCircle, Clock, XCircle, Compass, Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { places, guides } from '../../data/demoData';
import { demoBookings, demoReviews } from '../../data/dashboardData';
import { formatMoney } from '../../lib/utils';
import Container from '../../components/Container';

const tabs = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'bookings', label: 'My Bookings', icon: Ticket },
  { id: 'trips', label: 'My Trips', icon: Route },
  { id: 'reviews', label: 'My Reviews', icon: Star },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
] as const;

export default function TouristDashboard() {
  const { user } = useAuth();
  const { bookings, itineraries, currency } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('overview');

  if (!user) return null;

  // Bookings za tourist huyu (demo: filter by email)
  const myBookings = bookings.filter((b) => b.touristEmail === user.email || !b.touristEmail);
  const allBookings = [...myBookings, ...demoBookings.filter((b) => b.touristEmail === user.email)];

  const myReviews = demoReviews.filter((r) => r.userName === user.name);
  const wishlist = places.slice(0, 3); // demo wishlist

  const statusColor = (s: string) =>
    s === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
    s === 'pending' ? 'bg-amber-100 text-amber-800' :
    s === 'completed' ? 'bg-blue-100 text-blue-800' :
    'bg-red-100 text-red-800';

  return (
    <Container className="py-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">
          Habari, {user.name.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-500 text-sm sm:text-base mt-1">
          Hii ni dashboard yako ya tourist — bookings, trips, na reviews zako
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              tab === id
                ? 'bg-savanna-600 text-white shadow-sm'
                : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Total Bookings', value: allBookings.length, icon: Ticket, color: 'bg-savanna-100 text-savanna-700' },
              { label: 'Trips Saved', value: itineraries.length, icon: Route, color: 'bg-ocean-100 text-ocean-700' },
              { label: 'Reviews Written', value: myReviews.length, icon: Star, color: 'bg-amber-100 text-amber-700' },
              { label: 'Money Spent', value: formatMoney(allBookings.reduce((s, b) => s + b.total, 0), currency), icon: Wallet, color: 'bg-emerald-100 text-emerald-700' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                  <Icon size={20} />
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-savanna-900">{value}</div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="bg-gradient-to-br from-savanna-500 to-amber-600 rounded-2xl p-5 sm:p-6 text-white">
            <h2 className="font-bold text-lg sm:text-xl mb-2">Tayari kwa safari? 🦁</h2>
            <p className="text-savanna-100 text-xs sm:text-sm mb-4">Anza kupanga trip yako mpya au tazama places mpya</p>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <Link to="/discover" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition">
                <Search size={16} /> Discover Places
              </Link>
              <Link to="/planner" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition">
                <Wallet size={16} /> Plan Budget
              </Link>
              <Link to="/itinerary" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition">
                <Route size={16} /> Build Itinerary
              </Link>
            </div>
          </div>

          {/* Recent bookings */}
          <div>
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">Recent Bookings</h2>
            {allBookings.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-savanna-300">
                <Ticket size={36} className="mx-auto text-savanna-300 mb-2" />
                <p className="text-slate-500 text-sm">Hakuna booking bado. Book guide uanze!</p>
                <Link to="/guides" className="inline-block mt-3 text-savanna-700 font-semibold text-sm hover:underline">Browse Guides →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {allBookings.slice(0, 3).map((b) => {
                  const guide = b.guideId ? guides.find((g) => g.id === b.guideId) : null;
                  return (
                    <div key={b.id} className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 flex items-center gap-3">
                      {guide && <img src={guide.photo} alt={guide.name} className="w-10 h-10 rounded-xl object-cover shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-savanna-900 truncate">
                          {guide?.name ?? 'Accommodation'}
                        </div>
                        <div className="text-[11px] sm:text-xs text-slate-500">
                          {b.date} · {b.people} people · {formatMoney(b.total, currency)}
                        </div>
                      </div>
                      <span className={`text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full uppercase shrink-0 ${statusColor(b.status)}`}>
                        {b.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BOOKINGS */}
      {tab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-savanna-100">
            <h2 className="font-bold text-savanna-900 text-sm sm:text-base">My Bookings ({allBookings.length})</h2>
          </div>
          {allBookings.length === 0 ? (
            <div className="p-10 text-center">
              <Ticket size={36} className="mx-auto text-savanna-300 mb-2" />
              <p className="text-slate-500 text-sm">Hakuna bookings bado.</p>
            </div>
          ) : (
            <div className="divide-y divide-savanna-100">
              {allBookings.map((b) => {
                const guide = b.guideId ? guides.find((g) => g.id === b.guideId) : null;
                return (
                  <div key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {guide && <img src={guide.photo} alt={guide.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />}
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-savanna-900 truncate">
                          {guide?.name ?? 'Accommodation Booking'}
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                          <span className="flex items-center gap-1"><Calendar size={12} /> {b.date}</span>
                          <span className="flex items-center gap-1"><MapPin size={12} /> {b.people} people</span>
                          <span className="font-semibold text-savanna-800">{formatMoney(b.total, currency)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <span className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full uppercase ${statusColor(b.status)}`}>
                        {b.status}
                      </span>
                      <div className="text-[10px] font-mono bg-savanna-50 px-2 py-1 rounded text-savanna-700">{b.qrCode}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TRIPS */}
      {tab === 'trips' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900">My Saved Trips ({itineraries.length})</h2>
            <Link to="/itinerary" className="text-sm text-savanna-700 font-semibold hover:underline">+ New Trip</Link>
          </div>
          {itineraries.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Route size={40} className="mx-auto text-savanna-300 mb-3" />
              <p className="text-slate-500 text-sm mb-3">Hakuna trips zilizosave.</p>
              <Link to="/itinerary" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition">
                Build Trip
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {itineraries.map((it) => (
                <div key={it.id} className="bg-white rounded-2xl border border-savanna-200 p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-savanna-900 text-sm sm:text-base">{it.name}</h3>
                      <p className="text-xs text-slate-500">{it.items.length} places · {it.items.reduce((s, x) => s + x.days, 0)} days</p>
                    </div>
                    <Link to="/itinerary" className="text-xs text-savanna-700 font-semibold hover:underline shrink-0">Edit</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {it.items.map((item) => {
                      const p = places.find((pl) => pl.id === item.placeId);
                      if (!p) return null;
                      return (
                        <Link key={item.placeId} to={`/place/${p.id}`} className="flex items-center gap-2 bg-savanna-50 rounded-lg px-2 py-1.5 hover:bg-savanna-100 transition">
                          <img src={p.image} alt={p.name} className="w-8 h-8 rounded object-cover" />
                          <div>
                            <div className="text-xs font-semibold text-savanna-900 line-clamp-1">{p.name}</div>
                            <div className="text-[10px] text-slate-500">{item.days}d</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* REVIEWS */}
      {tab === 'reviews' && (
        <div>
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">My Reviews ({myReviews.length})</h2>
          {myReviews.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Star size={40} className="mx-auto text-savanna-300 mb-3" />
              <p className="text-slate-500 text-sm">Hakuna reviews bado. Review baada ya trip yako!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myReviews.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl border border-savanna-200 p-4">
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} className={i < r.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'} />
                    ))}
                    {r.verified && <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">✓ Verified</span>}
                  </div>
                  <p className="text-sm text-slate-700">{r.comment}</p>
                  <p className="text-xs text-slate-400 mt-1">{r.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WISHLIST */}
      {tab === 'wishlist' && (
        <div>
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">Places I Want to Visit</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wishlist.map((p) => (
              <Link key={p.id} to={`/place/${p.id}`} className="bg-white rounded-2xl border border-savanna-200 overflow-hidden hover:shadow-lg transition group">
                <div className="relative aspect-[16/10]">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <button className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-white transition">
                    <Heart size={16} className="fill-red-500" />
                  </button>
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-sm text-savanna-900 line-clamp-1">{p.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><MapPin size={12} /> {p.region}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Container>
  );
}