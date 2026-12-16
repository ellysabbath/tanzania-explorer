/* ================================================================== */
/*  GUIDE DASHBOARD — legacy tab-based version                         */
/*  Overview, bookings, availability, reviews, profile                 */
/* ================================================================== */

import { useState } from 'react';
import {
  Calendar, Users, Star, DollarSign, Briefcase, Edit2,
  CheckCircle, Clock, XCircle, TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import {
  demoGuideProfiles,
  demoBookings,
  demoReviews,
} from '../../data/dashboardData';
import { formatMoney } from '../../lib/utils';
import Container from '../../components/Container';

/* ================================================================== */
/*  TABS                                                               */
/* ================================================================== */

const tabs = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'bookings', label: 'Booking Requests', icon: Calendar },
  { id: 'availability', label: 'Availability', icon: Clock },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'profile', label: 'My Profile', icon: Edit2 },
] as const;

const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */

export default function GuideDashboard() {
  const { user } = useAuth();
  const { currency, updateBooking } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('overview');

  /* guide profile — demo */
  const profile = demoGuideProfiles[0];
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    bio: profile.bio,
    languages: profile.languages.join(', '),
    specialties: profile.specialties.join(', '),
    pricePerDay: profile.pricePerDay,
    experience: profile.experience,
    availableDays: profile.availableDays,
  });

  if (!user) return null;

  /* ---- data ---- */
  const guideBookings = demoBookings.filter((b) => b.guideId === 'g1');
  const pendingCount = guideBookings.filter(
    (b) => b.status === 'pending'
  ).length;
  const totalEarnings = guideBookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((s, b) => s + b.total, 0);

  const myReviews = demoReviews.filter((r) => r.guideId === 'g1');
  const avgRating = myReviews.length
    ? (
        myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length
      ).toFixed(1)
    : '0.0';

  const toggleDay = (d: string) => {
    setForm((f) => ({
      ...f,
      availableDays: f.availableDays.includes(d)
        ? f.availableDays.filter((x) => x !== d)
        : [...f.availableDays, d],
    }));
  };

  return (
    <Container className="py-6 sm:py-8">
      {/* ============ HEADER ============ */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <Briefcase className="text-pink-600" size={28} />
          Guide Dashboard
        </h1>
        <p className="text-slate-500 text-sm sm:text-base mt-1">
          {user.name} — manage bookings, availability, and your profile
        </p>
      </div>

      {/* ============ TABS ============ */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition relative ${
              tab === id
                ? 'bg-savanna-600 text-white shadow-sm'
                : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            <Icon size={15} /> {label}
            {id === 'bookings' && pendingCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ============ OVERVIEW ============ */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                label: 'Total Bookings',
                value: guideBookings.length,
                icon: Calendar,
                color: 'bg-savanna-100 text-savanna-700',
              },
              {
                label: 'Pending Requests',
                value: pendingCount,
                icon: Clock,
                color: 'bg-amber-100 text-amber-700',
              },
              {
                label: 'Avg Rating',
                value: avgRating,
                icon: Star,
                color: 'bg-yellow-100 text-yellow-700',
              },
              {
                label: 'Total Earnings',
                value: formatMoney(totalEarnings, currency),
                icon: DollarSign,
                color: 'bg-emerald-100 text-emerald-700',
              },
            ].map(({ label, value, icon: Icon, color }) => (
              <div
                key={label}
                className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}
                >
                  <Icon size={20} />
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-savanna-900">
                  {value}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* Pending requests alert */}
          {pendingCount > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
              <Clock size={22} className="text-amber-600 shrink-0" />
              <div className="flex-1">
                <div className="font-bold text-amber-900 text-sm">
                  You have {pendingCount} pending booking request
                  {pendingCount > 1 ? 's' : ''}
                </div>
                <p className="text-xs text-amber-700">
                  Please accept or decline
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('bookings')}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition shrink-0"
              >
                View
              </button>
            </div>
          )}

          {/* Profile snapshot */}
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-4">
              Profile Snapshot
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-savanna-50 rounded-xl p-3 text-center">
                <Briefcase
                  size={18}
                  className="mx-auto text-savanna-600 mb-1"
                />
                <div className="text-xs text-slate-500">Experience</div>
                <div className="font-bold text-savanna-900">
                  {profile.experience} yrs
                </div>
              </div>
              <div className="bg-savanna-50 rounded-xl p-3 text-center">
                <DollarSign
                  size={18}
                  className="mx-auto text-savanna-600 mb-1"
                />
                <div className="text-xs text-slate-500">Price/day</div>
                <div className="font-bold text-savanna-900">
                  {formatMoney(profile.pricePerDay, currency)}
                </div>
              </div>
              <div className="bg-savanna-50 rounded-xl p-3 text-center">
                <Star size={18} className="mx-auto text-savanna-600 mb-1" />
                <div className="text-xs text-slate-500">Rating</div>
                <div className="font-bold text-savanna-900 flex items-center justify-center gap-1">
                  {avgRating}
                  <Star
                    size={12}
                    className="fill-amber-500 text-amber-500"
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {profile.specialties.map((s) => (
                <span
                  key={s}
                  className="text-xs bg-ocean-50 text-ocean-800 px-2.5 py-1 rounded-full font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============ BOOKINGS ============ */}
      {tab === 'bookings' && (
        <div>
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">
            Booking Requests ({guideBookings.length})
          </h2>
          {guideBookings.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Calendar
                size={40}
                className="mx-auto text-savanna-300 mb-3"
              />
              <p className="text-slate-500 text-sm">No bookings yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {guideBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-savanna-200 p-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-savanna-400 to-amber-500 flex items-center justify-center text-white font-bold shrink-0">
                        {b.touristName[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-savanna-900 truncate">
                          {b.touristName}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {b.touristEmail}
                        </div>
                        <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} /> {b.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={12} /> {b.people} people
                          </span>
                          <span className="font-semibold text-savanna-800">
                            {formatMoney(b.total, currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0">
                      {b.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateBooking({ ...b, status: 'confirmed' })
                            }
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                          >
                            <CheckCircle size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateBooking({ ...b, status: 'cancelled' })
                            }
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                          >
                            <XCircle size={14} /> Decline
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============ AVAILABILITY ============ */}
      {tab === 'availability' && (
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-4">
            Weekly Availability
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mb-4">
            Select the days you can work. Visitors will only see these.
          </p>
          <div className="grid grid-cols-7 gap-2">
            {daysOfWeek.map((d) => {
              const active = form.availableDays.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={`py-3 rounded-xl font-semibold text-xs sm:text-sm transition ${
                    active
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-savanna-50 text-slate-500 hover:bg-savanna-100'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => alert('Availability saved! (demo)')}
            className="mt-4 px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            Save Availability
          </button>
        </div>
      )}

      {/* ============ REVIEWS ============ */}
      {tab === 'reviews' && (
        <div>
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">
            Reviews ({myReviews.length})
          </h2>
          {myReviews.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Star size={40} className="mx-auto text-savanna-300 mb-3" />
              <p className="text-slate-500 text-sm">No reviews yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myReviews.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-savanna-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-semibold text-sm text-savanna-900">
                      {r.userName}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className={
                            i < r.rating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-slate-300'
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{r.comment}</p>
                  <p className="text-xs text-slate-400 mt-1">{r.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============ PROFILE ============ */}
      {tab === 'profile' && (
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900">
              My Guide Profile
            </h2>
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs sm:text-sm font-semibold hover:bg-savanna-100 transition"
            >
              <Edit2 size={14} /> {editMode ? 'Cancel' : 'Edit'}
            </button>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
              Bio
            </label>
            <textarea
              disabled={!editMode}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                Languages (comma-separated)
              </label>
              <input
                disabled={!editMode}
                value={form.languages}
                onChange={(e) =>
                  setForm({ ...form, languages: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                Specialties (comma-separated)
              </label>
              <input
                disabled={!editMode}
                value={form.specialties}
                onChange={(e) =>
                  setForm({ ...form, specialties: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                Price per Day (USD)
              </label>
              <input
                type="number"
                disabled={!editMode}
                value={form.pricePerDay}
                onChange={(e) =>
                  setForm({ ...form, pricePerDay: Number(e.target.value) })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                Years of Experience
              </label>
              <input
                type="number"
                disabled={!editMode}
                value={form.experience}
                onChange={(e) =>
                  setForm({ ...form, experience: Number(e.target.value) })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
          </div>

          {editMode && (
            <button
              type="button"
              onClick={() => {
                alert('Profile updated! (demo)');
                setEditMode(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
            >
              Save Profile
            </button>
          )}
        </div>
      )}
    </Container>
  );
}