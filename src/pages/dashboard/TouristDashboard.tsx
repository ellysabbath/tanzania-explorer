/* ================================================================== */
/*  TOURIST DASHBOARD                                                  */
/*  Overview, bookings, trips, reviews & wishlist                      */
/* ================================================================== */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, MapPin, Star, Ticket, Heart, Route, Search,
  Compass, Wallet, Sparkles, Flower2, Rabbit, Bird, Squirrel,
  TrendingUp, Award, Clock, ArrowRight, CheckCircle, XCircle,
  Leaf, Sun, Mountain, Waves, Users as UsersIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { places, guides } from '../../data/demoData';
import { demoBookings, demoReviews } from '../../data/dashboardData';
import { formatMoney } from '../../lib/utils';
import Container from '../../components/Container';

/* ================================================================== */
/*  TABS                                                               */
/* ================================================================== */

const tabs = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'bookings', label: 'My Bookings', icon: Ticket },
  { id: 'trips', label: 'My Trips', icon: Route },
  { id: 'reviews', label: 'My Reviews', icon: Star },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
] as const;

/* ================================================================== */
/*  FALLING FLOWERS ANIMATION                                          */
/* ================================================================== */

function FallingFlowers() {
  /* 15 flowers falling at random positions */
  const flowers = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    left: 5 + Math.random() * 90,
    delay: Math.random() * 6,
    duration: 8 + Math.random() * 8,
    size: 16 + Math.random() * 14,
    Icon: [Flower2, Leaf, Sparkles][i % 3],
    color: ['text-pink-400', 'text-amber-400', 'text-emerald-400', 'text-violet-400', 'text-rose-400'][i % 5],
  }));

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {flowers.map((f) => (
        <div
          key={f.id}
          className={`absolute ${f.color}`}
          style={{
            left: `${f.left}%`,
            top: '-40px',
            animation: `fall-flower ${f.duration}s linear ${f.delay}s infinite`,
          }}
        >
          <f.Icon size={f.size} />
        </div>
      ))}

      <style>{`
        @keyframes fall-flower {
          0% {
            transform: translateY(-40px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

/* ================================================================== */
/*  RUNNING ANIMALS ANIMATION                                          */
/* ================================================================== */

function RunningAnimals() {
  /* Animals that run across the bottom */
  const animals = [
    { id: 1, Icon: Rabbit, color: 'text-savanna-400', duration: 18, delay: 0, size: 28 },
    { id: 2, Icon: Bird, color: 'text-ocean-400', duration: 22, delay: 4, size: 24 },
    { id: 3, Icon: Squirrel, color: 'text-amber-500', duration: 20, delay: 8, size: 26 },
  ];

  return (
    <div
      className="fixed bottom-16 left-0 right-0 h-16 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {animals.map((a) => (
        <div
          key={a.id}
          className={`absolute ${a.color}`}
          style={{
            bottom: 0,
            left: '-50px',
            animation: `run-across ${a.duration}s linear ${a.delay}s infinite`,
          }}
        >
          <a.Icon size={a.size} />
        </div>
      ))}

      <style>{`
        @keyframes run-across {
          0% {
            transform: translateX(-50px) translateY(0);
          }
          25% {
            transform: translateX(25vw) translateY(-6px);
          }
          50% {
            transform: translateX(50vw) translateY(0);
          }
          75% {
            transform: translateX(75vw) translateY(-6px);
          }
          100% {
            transform: translateX(calc(100vw + 50px)) translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function TouristDashboard() {
  const { user } = useAuth();
  const { bookings, itineraries, currency } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('overview');

  if (!user) return null;

  const firstName = user.name.split(' ')[0];

  /* My bookings: from AppContext (real) + demo fallback */
  const myBookings = bookings.filter(
    (b) => b.touristEmail === user.email || !b.touristEmail
  );
  const allBookings = [
    ...myBookings,
    ...demoBookings.filter((b) => b.touristEmail === user.email),
  ];

  const myReviews = demoReviews.filter((r) => r.userName === user.name);
  const wishlist = places.slice(0, 3); // demo wishlist

  const totalSpent = allBookings.reduce((s, b) => s + b.total, 0);
  const completedTrips = itineraries.filter((it) => it.completed).length;
  const pendingBookings = allBookings.filter((b) => b.status === 'pending').length;

  const statusColor = (s: string) =>
    s === 'confirmed'
      ? 'bg-emerald-100 text-emerald-700'
      : s === 'pending'
      ? 'bg-amber-100 text-amber-700'
      : s === 'completed'
      ? 'bg-blue-100 text-blue-700'
      : 'bg-red-100 text-red-700';

  const statusIcon = (s: string) =>
    s === 'confirmed'
      ? CheckCircle
      : s === 'pending'
      ? Clock
      : s === 'completed'
      ? CheckCircle
      : XCircle;

  return (
    <>
      {/* Animated background layers */}
      <FallingFlowers />
      <RunningAnimals />

      <Container className="py-6 sm:py-8 relative z-10">
        {/* ============ HEADER ============ */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-savanna-100 text-savanna-800 text-xs font-bold uppercase tracking-wide">
              <Sun size={12} /> Welcome back
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-savanna-900 flex items-center gap-2 flex-wrap">
            Hello, {firstName}
            <Sparkles size={28} className="text-amber-500" />
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
            Your personal travel hub — track bookings, plan trips, and discover
            Tanzania's hidden gems.
          </p>
        </div>

        {/* ============ TABS ============ */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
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

        {/* ============ OVERVIEW TAB ============ */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                label="Total Bookings"
                value={allBookings.length}
                icon={Ticket}
                color="bg-savanna-100 text-savanna-700"
                sub={`${pendingBookings} pending`}
              />
              <StatCard
                label="Trips Saved"
                value={itineraries.length}
                icon={Route}
                color="bg-ocean-100 text-ocean-700"
                sub={`${completedTrips} completed`}
              />
              <StatCard
                label="Reviews Written"
                value={myReviews.length}
                icon={Star}
                color="bg-amber-100 text-amber-700"
              />
              <StatCard
                label="Total Spent"
                value={formatMoney(totalSpent, currency)}
                icon={Wallet}
                color="bg-emerald-100 text-emerald-700"
              />
            </div>

            {/* Hero CTA */}
            <div className="relative overflow-hidden bg-gradient-to-br from-savanna-600 via-amber-600 to-orange-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
              <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />
              <div className="absolute top-6 right-6 opacity-20 pointer-events-none">
                <Mountain size={80} />
              </div>

              <div className="relative">
                <h2 className="text-xl sm:text-2xl font-extrabold mb-2 flex items-center gap-2">
                  Ready for your next adventure?
                  <Sparkles size={22} className="text-amber-300" />
                </h2>
                <p className="text-white/90 text-sm sm:text-base mb-5 max-w-lg">
                  Discover Tanzania's exotic destinations and plan your perfect
                  trip — from Serengeti plains to Zanzibar shores.
                </p>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  <Link
                    to="/discover"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-savanna-800 text-sm font-bold hover:bg-savanna-50 transition shadow-md"
                  >
                    <Search size={16} /> Explore Places
                  </Link>
                  <Link
                    to="/planner"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition"
                  >
                    <Wallet size={16} /> Plan Budget
                  </Link>
                  <Link
                    to="/itinerary"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition"
                  >
                    <Route size={16} /> Build Itinerary
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick links grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <QuickLink
                to="/guides"
                label="Find a Guide"
                icon={UsersIcon}
                color="bg-pink-100 text-pink-700"
              />
              <QuickLink
                to="/stays"
                label="Book a Stay"
                icon={Heart}
                color="bg-rose-100 text-rose-700"
              />
              <QuickLink
                to="/tourist/payments"
                label="My Wallet"
                icon={Wallet}
                color="bg-emerald-100 text-emerald-700"
              />
              <QuickLink
                to="/tourist/billing"
                label="Billing History"
                icon={Ticket}
                color="bg-ocean-100 text-ocean-700"
              />
            </div>

            {/* Recent bookings */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
                  <Ticket size={20} className="text-savanna-600" />
                  Recent Bookings
                </h2>
                {allBookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="text-xs sm:text-sm text-savanna-700 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    View all <ArrowRight size={14} />
                  </button>
                )}
              </div>

              {allBookings.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-savanna-300">
                  <Ticket
                    size={36}
                    className="mx-auto text-savanna-300 mb-2"
                  />
                  <p className="text-slate-500 text-sm">
                    No bookings yet. Start exploring!
                  </p>
                  <Link
                    to="/guides"
                    className="inline-flex items-center gap-1 mt-3 text-savanna-700 font-semibold text-sm hover:underline"
                  >
                    Browse Guides <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {allBookings.slice(0, 3).map((b) => {
                    const guide = b.guideId
                      ? guides.find((g) => g.id === b.guideId)
                      : null;
                    const StatusIcon = statusIcon(b.status);
                    return (
                      <div
                        key={b.id}
                        className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 flex items-center gap-3 hover:shadow-md transition"
                      >
                        {guide ? (
                          <img
                            src={guide.photo}
                            alt={guide.name}
                            className="w-10 h-10 rounded-xl object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-savanna-100 flex items-center justify-center shrink-0">
                            <Heart size={18} className="text-savanna-700" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm text-savanna-900 truncate">
                            {guide?.name ?? 'Accommodation'}
                          </div>
                          <div className="text-[11px] sm:text-xs text-slate-500">
                            {b.date} · {b.people} people ·{' '}
                            {formatMoney(b.total, currency)}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full uppercase shrink-0 ${statusColor(
                            b.status
                          )}`}
                        >
                          <StatusIcon size={11} />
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

        {/* ============ BOOKINGS TAB ============ */}
        {tab === 'bookings' && (
          <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-savanna-100 flex items-center justify-between">
              <h2 className="font-bold text-savanna-900 text-sm sm:text-base flex items-center gap-2">
                <Ticket size={18} className="text-savanna-600" />
                My Bookings ({allBookings.length})
              </h2>
              {allBookings.length > 0 && (
                <span className="text-xs text-slate-500">
                  Total: {formatMoney(totalSpent, currency)}
                </span>
              )}
            </div>

            {allBookings.length === 0 ? (
              <div className="p-10 text-center">
                <Ticket
                  size={36}
                  className="mx-auto text-savanna-300 mb-2"
                />
                <p className="text-slate-500 text-sm">No bookings yet.</p>
                <Link
                  to="/guides"
                  className="inline-flex items-center gap-1 mt-3 text-savanna-700 font-semibold text-sm hover:underline"
                >
                  Browse Guides <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-savanna-100">
                {allBookings.map((b) => {
                  const guide = b.guideId
                    ? guides.find((g) => g.id === b.guideId)
                    : null;
                  const StatusIcon = statusIcon(b.status);
                  return (
                    <div
                      key={b.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-savanna-50 transition"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {guide ? (
                          <img
                            src={guide.photo}
                            alt={guide.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-savanna-100 flex items-center justify-center shrink-0">
                            <Heart size={20} className="text-savanna-700" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base text-savanna-900 truncate">
                            {guide?.name ?? 'Accommodation Booking'}
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} /> {b.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin size={12} /> {b.people} people
                            </span>
                            <span className="font-semibold text-savanna-800">
                              {formatMoney(b.total, currency)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full uppercase ${statusColor(
                            b.status
                          )}`}
                        >
                          <StatusIcon size={11} />
                          {b.status}
                        </span>
                        <div className="text-[10px] font-mono bg-savanna-50 px-2 py-1 rounded text-savanna-700">
                          {b.qrCode}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============ TRIPS TAB ============ */}
        {tab === 'trips' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
                <Route size={20} className="text-savanna-600" />
                My Saved Trips ({itineraries.length})
              </h2>
              <Link
                to="/itinerary"
                className="inline-flex items-center gap-1 text-sm text-savanna-700 font-semibold hover:underline"
              >
                + New Trip
              </Link>
            </div>

            {itineraries.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
                <Route
                  size={40}
                  className="mx-auto text-savanna-300 mb-3"
                />
                <p className="text-slate-500 text-sm mb-3">
                  No saved trips yet.
                </p>
                <Link
                  to="/itinerary"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
                >
                  <Route size={16} /> Build Your First Trip
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {itineraries.map((it) => {
                  const isCompleted = it.completed;
                  const days = it.items.reduce((s, x) => s + x.days, 0);
                  return (
                    <div
                      key={it.id}
                      className={`rounded-2xl border p-4 ${
                        isCompleted
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-white border-savanna-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="font-bold text-savanna-900 text-sm sm:text-base flex items-center gap-2">
                            {it.name}
                            {isCompleted && (
                              <CheckCircle
                                size={16}
                                className="text-emerald-600 shrink-0"
                              />
                            )}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {it.items.length} place
                            {it.items.length === 1 ? '' : 's'} · {days} day
                            {days === 1 ? '' : 's'}
                            {isCompleted && it.rating && (
                              <>
                                {' '}·{' '}
                                <span className="inline-flex items-center gap-0.5">
                                  <Star
                                    size={11}
                                    className="fill-amber-500 text-amber-500"
                                  />
                                  {it.rating}/5
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                        <Link
                          to="/itinerary"
                          className="text-xs text-savanna-700 font-semibold hover:underline shrink-0"
                        >
                          Edit
                        </Link>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {it.items.map((item) => {
                          const p = places.find((pl) => pl.id === item.placeId);
                          if (!p) return null;
                          return (
                            <Link
                              key={item.placeId}
                              to={`/place/${p.id}`}
                              className="flex items-center gap-2 bg-white rounded-lg px-2 py-1.5 border border-savanna-200 hover:bg-savanna-50 transition"
                            >
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-8 h-8 rounded object-cover"
                              />
                              <div>
                                <div className="text-xs font-semibold text-savanna-900 line-clamp-1">
                                  {p.name}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {item.days}d
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============ REVIEWS TAB ============ */}
        {tab === 'reviews' && (
          <div>
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
              <Star size={20} className="text-savanna-600" />
              My Reviews ({myReviews.length})
            </h2>

            {myReviews.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
                <Star size={40} className="mx-auto text-savanna-300 mb-3" />
                <p className="text-slate-500 text-sm">
                  No reviews yet. Share your experience after your trip.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {myReviews.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white rounded-2xl border border-savanna-200 p-4"
                  >
                    <div className="flex items-center gap-1 mb-2 flex-wrap">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={
                            i < r.rating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-slate-300'
                          }
                        />
                      ))}
                      {r.verified && (
                        <span className="ml-2 inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">
                          <CheckCircle size={10} /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700">{r.comment}</p>
                    <p className="text-xs text-slate-400 mt-1">{r.date}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============ WISHLIST TAB ============ */}
        {tab === 'wishlist' && (
          <div>
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
              <Heart size={20} className="text-savanna-600" />
              Places I Want to Visit
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlist.map((p) => (
                <Link
                  key={p.id}
                  to={`/place/${p.id}`}
                  className="bg-white rounded-2xl border border-savanna-200 overflow-hidden hover:shadow-lg transition group"
                >
                  <div className="relative aspect-[16/10]">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        alert('Removed from wishlist (demo)');
                      }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-white transition"
                      aria-label="Remove from wishlist"
                    >
                      <Heart size={16} className="fill-red-500" />
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-sm text-savanna-900 line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin size={12} /> {p.region}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </>
  );
}

/* ================================================================== */
/*  SUB-COMPONENTS                                                     */
/* ================================================================== */

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string | number;
  icon: typeof Ticket;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5 hover:shadow-md transition">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}
      >
        <Icon size={20} />
      </div>
      <div className="text-lg sm:text-2xl font-extrabold text-savanna-900 leading-tight">
        {value}
      </div>
      <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">{label}</div>
      {sub && <div className="text-[10px] text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

function QuickLink({
  to,
  label,
  icon: Icon,
  color,
}: {
  to: string;
  label: string;
  icon: typeof Ticket;
  color: string;
}) {
  return (
    <Link
      to={to}
      className="group bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 hover:shadow-md hover:border-savanna-400 transition flex flex-col items-center text-center gap-2"
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}
      >
        <Icon size={20} />
      </div>
      <span className="text-xs sm:text-sm font-semibold text-savanna-900 group-hover:text-savanna-700 transition">
        {label}
      </span>
    </Link>
  );
}