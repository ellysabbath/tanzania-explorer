/* ================================================================== */
/*  GUIDE DETAIL PAGE                                                  */
/*  Shows guide profile, availability, chat & booking flow             */
/* ================================================================== */

import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  ArrowLeft, Star, Languages, Briefcase, Calendar, Users,
  MessageCircle, CheckCircle, Send, X, Heart, Share2,
  CreditCard, Sparkles, DollarSign, Info,
} from 'lucide-react';
import { guides } from '../data/demoData';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useActivity } from '../context/ActivityContext';
import { formatMoney, uid } from '../lib/utils';
import { calculateCommission, formatCommissionRate } from '../lib/commission';
import type { Booking, BudgetLevel } from '../types';
import Container from '../components/Container';

/* ================================================================== */
/*  CHAT MODAL                                                         */
/* ================================================================== */

interface ChatMessage {
  id: string;
  from: 'me' | 'guide';
  text: string;
  time: string;
}

function ChatModal({
  guide,
  onClose,
}: {
  guide: { id: string; name: string; photo: string };
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: uid(),
      from: 'guide',
      text: `Jambo! I'm ${guide.name.split(' ')[0]}. How can I help with your trip?`,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ]);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      { id: uid(), from: 'me', text: input.trim(), time: now },
    ]);
    setInput('');

    /* auto-reply (demo) */
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          from: 'guide',
          text: 'Asante! I will get back to you shortly.',
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    }, 900);
  };

  /* close on Escape */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-savanna-200 bg-savanna-50 shrink-0">
          <img
            src={guide.photo}
            alt={guide.name}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-white shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm text-savanna-900 truncate">
              {guide.name}
            </div>
            <div className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-100 text-savanna-700 shrink-0"
            aria-label="Close chat"
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-savanna-50/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                  m.from === 'me'
                    ? 'bg-savanna-600 text-white rounded-br-sm'
                    : 'bg-white border border-savanna-200 text-savanna-900 rounded-bl-sm'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <div
                  className={`text-[10px] mt-1 ${
                    m.from === 'me' ? 'text-savanna-200' : 'text-slate-400'
                  }`}
                >
                  {m.time}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 border-t border-savanna-200 flex gap-2 shrink-0">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
          <button
            type="button"
            onClick={send}
            disabled={!input.trim()}
            className="px-4 py-2.5 rounded-xl bg-savanna-600 text-white font-semibold hover:bg-savanna-700 transition disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */

export default function GuideDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const guide = guides.find((g) => g.id === id);
  const { user } = useAuth();
  const { addBooking, currency } = useApp();
  const { log } = useActivity();

  const [date, setDate] = useState('');
  const [people, setPeople] = useState(2);
  const [budget, setBudget] = useState<BudgetLevel>('mid');
  const [booked, setBooked] = useState<Booking | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [error, setError] = useState('');

  /* ---- log guide view on mount ---- */
  useEffect(() => {
    if (guide) {
      log('guide_view', `Viewed guide ${guide.name}`, {
        description: `${guide.experience} yrs · ${guide.languages.join(', ')}`,
        link: `/guides/${guide.id}`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide?.id]);

  /* ---- 404 guard ---- */
  if (!guide) {
    return (
      <Container className="py-16 sm:py-20 text-center">
        <h2 className="text-xl font-bold text-savanna-900">Guide not found</h2>
        <Link
          to="/guides"
          className="inline-flex items-center gap-2 mt-4 text-savanna-700 font-semibold hover:underline"
        >
          <ArrowLeft size={18} /> Back to Guides
        </Link>
      </Container>
    );
  }

  /* ---- pricing ---- */
  const grossTotal = guide.pricePerDay * people;
  const { commission, netAmount } = calculateCommission(grossTotal);

  /* ---- booking handler ---- */
  const handleBook = () => {
    if (!user) {
      setError('Please sign in to book.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }

    setError('');

    const booking = addBooking({
      guideId: guide.id,
      date,
      people,
      budget,
      total: grossTotal,
      status: 'pending',
      qrCode: `TX-${uid().toUpperCase()}`,
      touristName: user.name,
      touristEmail: user.email,
    });

    setBooked(booking);

    /* log activity */
    log('booking_created', `Booked ${guide.name}`, {
      description: `${date} · ${people} people · ${formatMoney(grossTotal, currency)}`,
      link: '/tourist/billing',
      meta: { total: grossTotal, people, date, commission },
    });
  };

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <Container className="py-5 sm:py-6">
      {/* ============ BACK + ACTIONS ============ */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1 text-savanna-700 font-medium hover:gap-2 transition-all text-sm sm:text-base"
        >
          <ArrowLeft size={18} /> Back to Guides
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => alert('Added to saved guides (demo)')}
            className="p-2 rounded-lg bg-white border border-savanna-200 hover:bg-savanna-50 text-savanna-700 transition"
            title="Save guide"
          >
            <Heart size={18} />
          </button>
          <button
            type="button"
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* ============ LEFT — GUIDE DETAILS ============ */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
          {/* ---------- PROFILE HEADER ---------- */}
          <div className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
            <div className="flex flex-col xs:flex-row items-start gap-4 sm:gap-5">
              {/* Photo + chat button */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <img
                  src={guide.photo}
                  alt={guide.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-savanna-100"
                />
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ocean-600 text-white text-xs font-semibold hover:bg-ocean-700 transition shadow-sm"
                >
                  <MessageCircle size={14} /> Chat
                </button>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-savanna-900">
                  {guide.name}
                </h1>
                <div className="flex items-center gap-1 mt-1">
                  <Star size={16} className="fill-amber-500 text-amber-500" />
                  <span className="font-bold text-savanna-900">
                    {guide.rating}
                  </span>
                  <span className="text-slate-400 text-sm">
                    ({guide.reviews} reviews)
                  </span>
                </div>
                <p className="text-slate-600 mt-2 sm:mt-3 leading-relaxed text-sm sm:text-base">
                  {guide.bio}
                </p>
              </div>
            </div>

            {/* Quick facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mt-4 sm:mt-5">
              <div className="bg-savanna-50 rounded-xl p-3 text-center">
                <Languages
                  size={18}
                  className="mx-auto text-savanna-600 mb-1"
                />
                <div className="text-[11px] sm:text-xs text-slate-500">
                  Languages
                </div>
                <div className="font-semibold text-xs sm:text-sm text-savanna-900">
                  {guide.languages.join(', ')}
                </div>
              </div>
              <div className="bg-savanna-50 rounded-xl p-3 text-center">
                <Briefcase
                  size={18}
                  className="mx-auto text-savanna-600 mb-1"
                />
                <div className="text-[11px] sm:text-xs text-slate-500">
                  Experience
                </div>
                <div className="font-semibold text-xs sm:text-sm text-savanna-900">
                  {guide.experience} years
                </div>
              </div>
              <div className="bg-savanna-50 rounded-xl p-3 text-center">
                <Users size={18} className="mx-auto text-savanna-600 mb-1" />
                <div className="text-[11px] sm:text-xs text-slate-500">
                  Price
                </div>
                <div className="font-semibold text-xs sm:text-sm text-savanna-900">
                  {formatMoney(guide.pricePerDay, currency)}/day
                </div>
              </div>
            </div>

            {/* Quick action buttons */}
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-600 text-white text-sm font-semibold hover:bg-ocean-700 transition"
              >
                <MessageCircle size={16} /> Chat with Guide
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('booking-card')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
              >
                <Calendar size={16} /> Book Now
              </button>
            </div>
          </div>

          {/* ---------- SPECIALTIES ---------- */}
          <div className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">
              Specialties
            </h2>
            <div className="flex flex-wrap gap-2">
              {guide.specialties.map((s) => (
                <span
                  key={s}
                  className="bg-ocean-50 text-ocean-800 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* ---------- AVAILABILITY ---------- */}
          <div className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
              <Calendar size={20} className="text-savanna-600" /> Availability
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mb-3">
              Next 4 weeks · green = available
            </p>
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-xs sm:text-sm">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div
                  key={d}
                  className="text-[10px] sm:text-xs text-slate-400 font-medium py-1"
                >
                  {d}
                </div>
              ))}
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
                const available = d % 5 !== 0;
                return (
                  <div
                    key={d}
                    className={`py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium ${
                      available
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-slate-100 text-slate-300 line-through'
                    }`}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ============ RIGHT — BOOKING CARD ============ */}
        <div id="booking-card" className="lg:sticky lg:top-6 h-fit">
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5 shadow-sm space-y-3 sm:space-y-4">
            <h3 className="font-bold text-base sm:text-lg text-savanna-900">
              Book {guide.name.split(' ')[0]}
            </h3>

            {/* ---- CONFIRMED / CHECKOUT STATE ---- */}
            {booked ? (
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                  <CheckCircle size={32} className="text-emerald-600" />
                </div>

                <h4 className="font-bold text-savanna-900">
                  Booking Created!
                </h4>
                <p className="text-xs text-slate-500">
                  Complete payment to confirm your booking
                </p>

                {/* QR */}
                <div className="bg-savanna-50 rounded-xl p-3 font-mono font-bold text-savanna-900 tracking-wider text-sm break-all">
                  {booked.qrCode}
                </div>

                {/* Summary */}
                <div className="text-left bg-savanna-50 rounded-xl p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date</span>
                    <span className="font-semibold">{booked.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">People</span>
                    <span className="font-semibold">{booked.people}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total</span>
                    <span className="font-bold text-savanna-900">
                      {formatMoney(booked.total, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] pt-1.5 border-t border-savanna-200">
                    <span className="text-slate-500">
                      Platform fee ({formatCommissionRate()})
                    </span>
                    <span className="font-semibold text-red-600">
                      −{formatMoney(booked.commission ?? 0, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Guide receives</span>
                    <span className="font-bold text-emerald-700">
                      {formatMoney(booked.netAmount ?? 0, currency)}
                    </span>
                  </div>
                </div>

                {/* ⭐ PROCEED TO CHECKOUT ⭐ */}
                <button
                  type="button"
                  onClick={() => navigate(`/tourist/pay/${booked.id}`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition"
                >
                  <CreditCard size={18} /> Proceed to Checkout
                </button>

                <button
                  type="button"
                  onClick={() => setBooked(null)}
                  className="text-xs text-savanna-700 font-semibold hover:underline"
                >
                  Book another
                </button>
              </div>
            ) : (
              /* ---- BOOKING FORM ---- */
              <>
                {/* Error banner */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-xl flex items-start gap-2">
                    <Info size={14} className="shrink-0 mt-0.5" />
                    <span className="flex-1">{error}</span>
                    <button
                      type="button"
                      onClick={() => setError('')}
                      className="shrink-0"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}

                {/* Date */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setError('');
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  />
                </div>

                {/* People */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                    People
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPeople(Math.max(1, people - 1))}
                      className="w-10 h-10 rounded-xl bg-savanna-50 hover:bg-savanna-100 font-bold"
                    >
                      −
                    </button>
                    <span className="flex-1 text-center font-bold text-base sm:text-lg">
                      {people}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPeople(people + 1)}
                      className="w-10 h-10 rounded-xl bg-savanna-50 hover:bg-savanna-100 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Budget */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">
                    Budget Level
                  </label>
                  <select
                    value={budget}
                    onChange={(e) =>
                      setBudget(e.target.value as BudgetLevel)
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  >
                    <option value="low">Low</option>
                    <option value="mid">Mid</option>
                    <option value="high">Luxury</option>
                  </select>
                </div>

                {/* Live price breakdown */}
                <div className="bg-savanna-50 rounded-xl p-3 space-y-2 text-sm">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>
                      Guide fee ({people} ×{' '}
                      {formatMoney(guide.pricePerDay, currency)})
                    </span>
                    <span className="font-semibold text-savanna-900">
                      {formatMoney(grossTotal, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <DollarSign size={11} /> Platform fee (
                      {formatCommissionRate()})
                    </span>
                    <span className="font-semibold text-red-600">
                      −{formatMoney(commission, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-700">
                    <span>Guide receives</span>
                    <span className="font-bold">
                      {formatMoney(netAmount, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-savanna-200 font-bold text-savanna-900 text-base">
                    <span>You pay</span>
                    <span>{formatMoney(grossTotal, currency)}</span>
                  </div>
                </div>

                {/* Book button */}
                <button
                  type="button"
                  onClick={handleBook}
                  className="w-full py-2.5 sm:py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition text-sm sm:text-base"
                >
                  Book Now
                </button>

                {/* Chat button */}
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="w-full py-2.5 rounded-xl border border-savanna-200 text-savanna-800 font-semibold hover:bg-savanna-50 transition flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <MessageCircle size={18} /> Chat with Guide
                </button>

                <p className="text-[10px] sm:text-xs text-slate-400 text-center">
                  You won't be charged until checkout
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============ CHAT MODAL ============ */}
      {chatOpen && (
        <ChatModal
          guide={{ id: guide.id, name: guide.name, photo: guide.photo }}
          onClose={() => setChatOpen(false)}
        />
      )}
    </Container>
  );
}