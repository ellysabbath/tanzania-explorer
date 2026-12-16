import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Star, MapPin, Wifi, Coffee, Waves, Users, BedDouble,
  CheckCircle, Clock, Shield, Ban, Calendar, DollarSign, Phone,
  Mail, Heart, Share2, Route, MessageCircle,
} from 'lucide-react';
import { accommodations, places } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { formatMoney, uid } from '../lib/utils';
import Container from '../components/Container';

const amenityIcons: Record<string, typeof Wifi> = {
  WiFi: Wifi,
  Breakfast: Coffee,
  Pool: Waves,
  AC: Waves,
  Restaurant: Coffee,
  Bar: Coffee,
  Parking: MapPin,
  'Room Service': Coffee,
  Safari: MapPin,
  Kitchen: Coffee,
  Laundry: Waves,
  Gym: Waves,
  Spa: Waves,
  'Airport Transfer': MapPin,
  'Pet Friendly': Heart,
};

export default function StayDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currency } = useApp();
  const { user } = useAuth();
  const stay = accommodations.find((a) => a.id === id);
  const [activeImg, setActiveImg] = useState(0);

  // Booking form state
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [booked, setBooked] = useState(false);

  if (!stay) {
    return (
      <Container className="py-16 sm:py-20 text-center">
        <BedDouble size={48} className="mx-auto text-savanna-300 mb-4" />
        <h1 className="text-xl sm:text-2xl font-bold text-savanna-900">Stay not found</h1>
        <p className="text-slate-500 mt-2">The property you're looking for doesn't exist.</p>
        <Link
          to="/stays"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-savanna-600 text-white font-semibold hover:bg-savanna-700 transition"
        >
          <ArrowLeft size={18} /> Back to Stays
        </Link>
      </Container>
    );
  }

  const place = places.find((p) => p.id === stay.placeId);
  const gallery = stay.gallery && stay.gallery.length > 0 ? stay.gallery : [stay.image];

  // Calculate nights
  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.ceil(
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0;
  const subtotal = stay.pricePerNight * nights;
  const serviceFee = subtotal * 0.1;
  const total = subtotal + serviceFee;

  const handleBook = () => {
    if (!user) {
      alert('Please sign in to book.');
      navigate('/login');
      return;
    }
    if (!checkIn || !checkOut) return alert('Please select check-in and check-out dates.');
    if (nights <= 0) return alert('Check-out must be after check-in.');
    if (guests > (stay.maxGuests ?? 2)) return alert(`Max ${stay.maxGuests} guests.`);
    setBooked(true);
  };

  return (
    <Container className="py-5 sm:py-6">
      {/* Back link */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <Link
          to="/stays"
          className="inline-flex items-center gap-1 text-savanna-700 font-medium hover:gap-2 transition-all text-sm sm:text-base"
        >
          <ArrowLeft size={18} /> Back to Stays
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Added to wishlist (demo)')}
            className="p-2 rounded-lg bg-white border border-savanna-200 hover:bg-savanna-50 text-savanna-700 transition"
            title="Save"
          >
            <Heart size={18} />
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert('Link copied!');
            }}
            className="p-2 rounded-lg bg-white border border-savanna-200 hover:bg-savanna-50 text-savanna-700 transition"
            title="Share"
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>

      {/* ============ GALLERY ============ */}
      <div className="grid md:grid-cols-3 gap-2 sm:gap-3 mb-6 sm:mb-8 h-56 sm:h-72 lg:h-96">
        <div className="md:col-span-2 rounded-2xl overflow-hidden relative">
          <img
            src={gallery[activeImg] ?? stay.image}
            alt={stay.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex flex-wrap gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/90 text-savanna-900">
              {stay.type}
            </span>
            <span className="text-[10px] sm:text-xs font-bold uppercase px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-savanna-600 text-white">
              {stay.budget}
            </span>
          </div>
          <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 flex items-center gap-1 text-white text-xs sm:text-sm font-semibold bg-black/50 backdrop-blur-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {stay.rating} ({stay.reviews} reviews)
          </div>
        </div>

        {/* Thumbnails */}
        {gallery.length > 1 && (
          <div className="hidden md:flex flex-col gap-2 sm:gap-3">
            {gallery.slice(0, 3).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`flex-1 rounded-xl overflow-hidden border-2 transition ${
                  activeImg === i
                    ? 'border-savanna-500'
                    : 'border-transparent hover:border-savanna-300'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mobile thumbnail strip */}
      {gallery.length > 1 && (
        <div className="md:hidden flex gap-2 overflow-x-auto no-scrollbar mb-6">
          {gallery.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImg(i)}
              className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition ${
                activeImg === i ? 'border-savanna-500' : 'border-transparent'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* ============ MAIN GRID ============ */}
      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left: details */}
        <div className="lg:col-span-2 space-y-5 sm:space-y-6 min-w-0">
          {/* Title */}
          <div>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-savanna-900 break-words">
                  {stay.name}
                </h1>
                <p className="flex items-center gap-1.5 text-slate-500 mt-2 text-sm sm:text-base">
                  <MapPin size={16} /> {stay.address ?? (place ? `${place.region}, Tanzania` : 'Tanzania')}
                </p>
                {place && (
                  <Link
                    to={`/place/${place.id}`}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm text-ocean-600 hover:underline mt-1"
                  >
                    Near {place.name} →
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {stay.description && (
            <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
              <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-2 sm:mb-3">
                About this stay
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {stay.description}
              </p>
              {stay.history && (
                <p className="text-slate-500 leading-relaxed text-xs sm:text-sm mt-3 pt-3 border-t border-savanna-100">
                  {stay.history}
                </p>
              )}
            </section>
          )}

          {/* Quick facts */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {[
              { icon: BedDouble, label: 'Type', value: stay.type },
              { icon: Users, label: 'Max guests', value: `${stay.maxGuests ?? 2}` },
              { icon: Clock, label: 'Check-in', value: stay.checkInTime ?? '2:00 PM' },
              { icon: Clock, label: 'Check-out', value: stay.checkOutTime ?? '11:00 AM' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-savanna-100 p-3 text-center">
                <Icon size={18} className="mx-auto text-savanna-600 mb-1" />
                <div className="text-[10px] sm:text-xs text-slate-500">{label}</div>
                <div className="font-bold text-xs sm:text-sm text-savanna-900 capitalize">{value}</div>
              </div>
            ))}
          </section>

          {/* Amenities */}
          <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
            <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-3">
              Amenities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
              {stay.amenities.map((a) => {
                const Icon = amenityIcons[a] ?? CheckCircle;
                return (
                  <div key={a} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                    <Icon size={16} className="text-savanna-600 shrink-0" />
                    {a}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Features */}
          {stay.features && stay.features.length > 0 && (
            <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
              <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-3">
                Special Features
              </h2>
              <div className="flex flex-wrap gap-2">
                {stay.features.map((f) => (
                  <span
                    key={f}
                    className="text-xs sm:text-sm bg-ocean-50 text-ocean-800 px-3 py-1.5 rounded-full font-medium"
                  >
                    ⭐ {f}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Rules & policy */}
          {(stay.rules?.length || stay.cancellationPolicy) && (
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {stay.rules && stay.rules.length > 0 && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
                  <h3 className="font-bold text-savanna-900 mb-3 flex items-center gap-2 text-sm sm:text-base">
                    <Ban size={18} className="text-red-500" /> House Rules
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                    {stay.rules.map((r, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-red-400 shrink-0">•</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {stay.cancellationPolicy && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-savanna-100">
                  <h3 className="font-bold text-savanna-900 mb-3 flex items-center gap-2 text-sm sm:text-base">
                    <Shield size={18} className="text-emerald-500" /> Cancellation Policy
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {stay.cancellationPolicy}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Location */}
          <section className="bg-white rounded-2xl p-4 sm:p-6 border border-savanna-100">
            <h2 className="font-bold text-lg sm:text-xl text-savanna-900 mb-3 flex items-center gap-2">
              <MapPin size={20} className="text-savanna-600" /> Location
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mb-3">
              {stay.address ?? (place?.region ?? 'Tanzania')}
            </p>
            {stay.mapUrl && (
              <a
                href={stay.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
              >
                <MapPin size={16} /> Open in Google Maps
              </a>
            )}
          </section>
        </div>

        {/* Right: booking card */}
        <div className="lg:sticky lg:top-6 h-fit space-y-4">
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5 shadow-sm">
            {booked ? (
              <div className="text-center space-y-3">
                <CheckCircle size={48} className="mx-auto text-emerald-500" />
                <h3 className="font-bold text-lg text-savanna-900">Booking Requested!</h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  The host will confirm your stay shortly.
                </p>
                <div className="bg-savanna-50 rounded-xl p-3 text-left text-xs sm:text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Check-in</span>
                    <span className="font-semibold">{checkIn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Check-out</span>
                    <span className="font-semibold">{checkOut}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Guests</span>
                    <span className="font-semibold">{guests}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-savanna-200">
                    <span className="text-slate-500">Total</span>
                    <span className="font-bold text-savanna-900">
                      {formatMoney(total, currency)}
                    </span>
                  </div>
                </div>
                <div className="text-xs font-mono bg-savanna-100 px-3 py-2 rounded-lg text-savanna-700">
                  Ref: STAY-{uid().toUpperCase()}
                </div>
                <button
                  onClick={() => {
                    setBooked(false);
                    setCheckIn('');
                    setCheckOut('');
                  }}
                  className="text-sm text-savanna-700 font-semibold hover:underline"
                >
                  Book another stay
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-2xl sm:text-3xl font-extrabold text-savanna-900">
                    {formatMoney(stay.pricePerNight, currency)}
                  </span>
                  <span className="text-sm text-slate-500">/ night</span>
                </div>

                {/* Date inputs */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] sm:text-xs font-semibold text-savanna-900 mb-1">
                        Check-in
                      </label>
                      <input
                        type="date"
                        value={checkIn}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full px-2 py-2 rounded-lg border border-savanna-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] sm:text-xs font-semibold text-savanna-900 mb-1">
                        Check-out
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        min={checkIn || new Date().toISOString().split('T')[0]}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full px-2 py-2 rounded-lg border border-savanna-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                      />
                    </div>
                  </div>

                  {/* Guests */}
                  <div>
                    <label className="block text-[10px] sm:text-xs font-semibold text-savanna-900 mb-1">
                      Guests
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setGuests(Math.max(1, guests - 1))}
                        className="w-9 h-9 rounded-lg bg-savanna-50 hover:bg-savanna-100 font-bold"
                      >
                        −
                      </button>
                      <span className="flex-1 text-center font-bold text-base">
                        {guests}
                      </span>
                      <button
                        onClick={() =>
                          setGuests(Math.min(stay.maxGuests ?? 10, guests + 1))
                        }
                        className="w-9 h-9 rounded-lg bg-savanna-50 hover:bg-savanna-100 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Price breakdown */}
                {nights > 0 && (
                  <div className="mt-4 pt-4 border-t border-savanna-100 space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>
                        {formatMoney(stay.pricePerNight, currency)} × {nights} night
                        {nights > 1 ? 's' : ''}
                      </span>
                      <span className="font-semibold">{formatMoney(subtotal, currency)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Service fee (10%)</span>
                      <span className="font-semibold">{formatMoney(serviceFee, currency)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-savanna-200 font-bold text-savanna-900">
                      <span>Total</span>
                      <span>{formatMoney(total, currency)}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleBook}
                  className="w-full mt-4 py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition"
                >
                  {user ? 'Request Booking' : 'Sign In to Book'}
                </button>

                <button
                  onClick={() => alert('Chat with host (demo)')}
                  className="w-full mt-2 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 font-semibold hover:bg-savanna-50 transition flex items-center justify-center gap-2"
                >
                  <MessageCircle size={16} /> Chat with Host
                </button>

                <p className="text-[10px] sm:text-xs text-slate-400 text-center mt-3">
                  You won't be charged yet
                </p>
              </>
            )}
          </div>

          {/* Other stays nearby */}
          {place && (
            <div className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-5">
              <h3 className="font-bold text-savanna-900 mb-3 text-sm sm:text-base">
                Other stays near {place.name}
              </h3>
              <div className="space-y-2">
                {accommodations
                  .filter((a) => a.placeId === place.id && a.id !== stay.id)
                  .slice(0, 3)
                  .map((a) => (
                    <Link
                      key={a.id}
                      to={`/stays/${a.id}`}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-savanna-50 transition"
                    >
                      <img
                        src={a.image}
                        alt={a.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-savanna-900 line-clamp-1">
                          {a.name}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <Star size={12} className="fill-amber-500 text-amber-500" />
                          {a.rating} · {formatMoney(a.pricePerNight, currency)}/night
                        </div>
                      </div>
                    </Link>
                  ))}
                {accommodations.filter((a) => a.placeId === place.id && a.id !== stay.id).length === 0 && (
                  <p className="text-xs text-slate-400">No other stays nearby yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}