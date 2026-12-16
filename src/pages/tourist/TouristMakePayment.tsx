/* ================================================================== */
/*  TOURIST MAKE PAYMENT — checkout page                               */
/* ================================================================== */

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft, CreditCard, Wallet, Banknote, Smartphone, Building2,
  CheckCircle, X, Info, AlertTriangle, Sparkles, Receipt, Clock,
  Users, Calendar, Flower2, PartyPopper,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTouristPayments } from '../../context/TouristPaymentContext';
import { useAuth } from '../../context/AuthContext';
import { useActivity } from '../../context/ActivityContext';
import { guides } from '../../data/demoData';
import { formatMoney, uid } from '../../lib/utils';
import { formatCommissionRate } from '../../lib/commission';
import type { PaymentMethod } from '../../types';
import Container from '../../components/Container';

/* ================================================================== */
/*  PAYMENT METHODS (excluding wallet — it's shown separately)         */
/* ================================================================== */

const methods: {
  value: Exclude<PaymentMethod, 'wallet'>;
  label: string;
  icon: typeof Banknote;
}[] = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'mpesa', label: 'M-Pesa', icon: Smartphone },
  { value: 'tigopesa', label: 'Tigo Pesa', icon: Smartphone },
  { value: 'airtel', label: 'Airtel Money', icon: Smartphone },
  { value: 'halopesa', label: 'Halo Pesa', icon: Smartphone },
  { value: 'bank', label: 'Bank Transfer', icon: Building2 },
  { value: 'card', label: 'Card', icon: CreditCard },
];

/* ================================================================== */
/*  CELEBRATION — falling flowers + confetti                           */
/* ================================================================== */

function Celebration() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShow(false), 6000);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  const items = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 3 + Math.random() * 3,
    emoji: ['🌸', '🌺', '🌻', '🎉', '🎊', '✨', '🌷'][i % 7],
    size: 14 + Math.random() * 24,
  }));

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[100] overflow-hidden"
      aria-hidden="true"
    >
      {items.map((item) => (
        <span
          key={item.id}
          className="absolute"
          style={{
            left: `${item.left}%`,
            top: '-10%',
            fontSize: `${item.size}px`,
            animation: `celebrate ${item.duration}s ease-in ${item.delay}s infinite`,
          }}
        >
          {item.emoji}
        </span>
      ))}

      <style>{`
        @keyframes celebrate {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function TouristMakePayment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookings, currency, updateBooking } = useApp();
  const { balance, spend, topUp } = useTouristPayments();
  const { log } = useActivity();

  const booking = useMemo(
    () => bookings.find((b) => b.id === bookingId),
    [bookings, bookingId]
  );

  const [method, setMethod] = useState<PaymentMethod>('wallet');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  /* ---- 404 guard ---- */
  if (!booking) {
    return (
      <Container className="py-16 text-center">
        <AlertTriangle size={48} className="mx-auto text-amber-500 mb-4" />
        <h1 className="text-xl font-bold text-savanna-900 mb-2">
          Booking not found
        </h1>
        <p className="text-slate-500 mb-4">
          This booking may have been cancelled or removed.
        </p>
        <Link
          to="/guides"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-savanna-600 text-white font-semibold hover:bg-savanna-700 transition"
        >
          <ArrowLeft size={18} /> Back to Guides
        </Link>
      </Container>
    );
  }

  const guide = booking.guideId
    ? guides.find((g) => g.id === booking.guideId)
    : null;

  const grossTotal = booking.total;
  const commission = booking.commission ?? +(grossTotal * 0.03).toFixed(2);
  const netAmount = booking.netAmount ?? +(grossTotal - commission).toFixed(2);

  /* ---- payment handler ---- */
  const handlePay = async () => {
    if (!user) return;

    if (method === 'wallet') {
      if (balance < grossTotal) {
        setError(
          `Insufficient wallet balance. You need ${formatMoney(
            grossTotal - balance,
            currency
          )} more.`
        );
        return;
      }
    } else if (method !== 'cash' && !reference.trim()) {
      setError(
        `Please enter the ${
          methods.find((m) => m.value === method)?.label
        } reference`
      );
      return;
    }

    setPaying(true);
    setError('');

    try {
      /* ---- process payment ---- */
      if (method === 'wallet') {
        spend({
          amount: grossTotal,
          description: `Booking · ${guide?.name ?? 'Guide'}`,
          method: 'card',
          relatedId: booking.id,
        });
      } else {
        /* external method: create a topup + spend on the same amount */
        topUp({
          amount: grossTotal,
          method,
          reference: reference || `AUTO-${uid().toUpperCase().slice(0, 6)}`,
        });
        spend({
          amount: grossTotal,
          description: `Booking · ${guide?.name ?? 'Guide'}`,
          method,
          relatedId: booking.id,
        });
      }

      /* ---- confirm booking ---- */
      updateBooking({ ...booking, status: 'confirmed' });

      /* ---- log activity ---- */
      log('booking_created', `Paid booking · ${guide?.name ?? 'Guide'}`, {
        description: `$${grossTotal} · ${formatMoney(grossTotal, currency)}`,
        link: '/tourist/billing',
        meta: { total: grossTotal, commission },
      });

      setPaid(true);
      setShowCelebration(true);

      /* ---- redirect to billing after celebration ---- */
      setTimeout(() => {
        navigate('/tourist/billing');
      }, 6000);
    } catch {
      setError('Payment failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  /* ============ SUCCESS VIEW ============ */
  if (paid) {
    return (
      <>
        {showCelebration && <Celebration />}
        <Container className="py-12 max-w-2xl">
          <div className="bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-10 text-center relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-emerald-100/60 pointer-events-none" />
            <div className="absolute -bottom-24 -left-20 w-56 h-56 rounded-full bg-savanna-100/50 pointer-events-none" />

            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 relative">
                <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-50" />
                <CheckCircle size={56} className="text-emerald-600 relative z-10" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center justify-center gap-2">
                <PartyPopper size={28} className="text-amber-500" />
                Payment Complete!
                <Flower2 size={28} className="text-pink-500" />
              </h1>
              <p className="text-slate-600 mt-2 text-sm sm:text-base">
                Thank you for booking with <strong>{guide?.name}</strong>
              </p>

              {/* Receipt */}
              <div className="mt-6 bg-savanna-50 rounded-2xl p-5 text-left space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Booking</span>
                  <span className="font-mono text-xs font-semibold">
                    {booking.qrCode}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Date</span>
                  <span className="font-semibold">{booking.date}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">People</span>
                  <span className="font-semibold">{booking.people}</span>
                </div>
                <div className="flex justify-between text-sm pt-3 border-t border-savanna-200">
                  <span className="text-slate-500">Total Paid</span>
                  <span className="font-bold text-emerald-700 text-lg">
                    {formatMoney(grossTotal, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">
                    Platform fee ({formatCommissionRate()})
                  </span>
                  <span className="font-semibold text-red-600">
                    −{formatMoney(commission, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Guide receives</span>
                  <span className="font-bold text-savanna-900">
                    {formatMoney(netAmount, currency)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-col sm:flex-row gap-2">
                <Link
                  to="/tourist/billing"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition"
                >
                  <Receipt size={18} /> View Billing History
                </Link>
                <Link
                  to="/guides"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-savanna-200 text-savanna-800 font-semibold hover:bg-savanna-50 transition"
                >
                  <ArrowLeft size={18} /> Back to Guides
                </Link>
              </div>

              <p className="text-xs text-slate-400 mt-4">
                Redirecting to billing history in a few seconds...
              </p>
            </div>
          </div>
        </Container>
      </>
    );
  }

  /* ============ PAYMENT FORM VIEW ============ */
  return (
    <Container className="py-6 sm:py-8 max-w-4xl">
      <Link
        to="/guides"
        className="inline-flex items-center gap-1 text-savanna-700 font-medium hover:gap-2 transition-all text-sm sm:text-base mb-4"
      >
        <ArrowLeft size={18} /> Back to Guides
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ============ LEFT — Payment form ============ */}
        <div className="lg:col-span-2 space-y-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
              <CreditCard className="text-savanna-600" size={28} />
              Complete Payment
            </h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              Confirm your booking by completing payment
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-3 py-2 rounded-xl flex items-start gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                className="shrink-0"
                aria-label="Dismiss error"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Wallet balance card */}
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm sm:text-base text-savanna-900 flex items-center gap-2">
                <Wallet size={18} className="text-savanna-600" />
                Wallet Balance
              </h3>
              <Link
                to="/tourist/payments"
                className="text-xs sm:text-sm text-savanna-700 font-semibold hover:underline"
              >
                Top Up
              </Link>
            </div>
            <div className="text-3xl font-extrabold text-savanna-900">
              {formatMoney(balance, currency)}
            </div>
            {balance >= grossTotal ? (
              <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                <CheckCircle size={12} /> Sufficient for this booking
              </p>
            ) : (
              <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                <AlertTriangle size={12} /> Need{' '}
                {formatMoney(grossTotal - balance, currency)} more
              </p>
            )}
          </div>

          {/* Payment methods */}
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5 space-y-4">
            <h3 className="font-bold text-sm sm:text-base text-savanna-900">
              Choose Payment Method
            </h3>

            {/* Wallet option */}
            <button
              type="button"
              onClick={() => {
                setMethod('wallet');
                setError('');
              }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition ${
                method === 'wallet'
                  ? 'border-savanna-500 bg-savanna-50'
                  : 'border-savanna-200 hover:border-savanna-300'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  method === 'wallet'
                    ? 'bg-savanna-600 text-white'
                    : 'bg-savanna-100 text-savanna-700'
                }`}
              >
                <Wallet size={20} />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm text-savanna-900">
                  Pay from Wallet
                </div>
                <div className="text-xs text-slate-500">
                  Instant · Balance: {formatMoney(balance, currency)}
                </div>
              </div>
              {method === 'wallet' && (
                <CheckCircle size={20} className="text-savanna-600 shrink-0" />
              )}
            </button>

            {/* Other methods */}
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Or pay with
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {methods.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setMethod(value);
                      setError('');
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 transition text-sm font-medium ${
                      method === value
                        ? 'border-savanna-500 bg-savanna-50 text-savanna-900'
                        : 'border-savanna-200 hover:border-savanna-300 text-slate-700'
                    }`}
                  >
                    <Icon size={16} /> {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reference input for non-wallet */}
            {method !== 'wallet' && (
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  {method === 'cash'
                    ? 'Cash Receipt Note (optional)'
                    : `${
                        methods.find((m) => m.value === method)?.label
                      } Reference`}
                </label>
                <input
                  value={reference}
                  onChange={(e) => {
                    setReference(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. QK42H8XYZ"
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 ${
                    error ? 'border-red-300' : 'border-savanna-200'
                  }`}
                />
              </div>
            )}

            {method !== 'wallet' && (
              <div className="bg-savanna-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
                <Info size={14} className="text-savanna-600 shrink-0 mt-0.5" />
                <div>
                  {method === 'cash' && (
                    <>Pay at our Arusha office. A receipt will be issued.</>
                  )}
                  {method === 'mpesa' && (
                    <>
                      Pay to <strong>0754 123 456</strong>. Enter the transaction
                      code above.
                    </>
                  )}
                  {method === 'tigopesa' && (
                    <>
                      Pay to <strong>0754 123 456</strong>. Enter the transaction
                      code above.
                    </>
                  )}
                  {method === 'airtel' && (
                    <>
                      Pay to <strong>0785 123 456</strong>. Enter the transaction
                      code above.
                    </>
                  )}
                  {method === 'halopesa' && (
                    <>
                      Pay to <strong>0625 123 456</strong>. Enter the transaction
                      code above.
                    </>
                  )}
                  {method === 'bank' && (
                    <>
                      CRDB Bank, Account <strong>0150-XXXX-XXXX-1234</strong>.
                      Enter the transfer reference above.
                    </>
                  )}
                  {method === 'card' && (
                    <>Enter the last 4 digits of your card.</>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============ RIGHT — Booking summary ============ */}
        <div className="lg:sticky lg:top-6 h-fit">
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5 shadow-sm">
            <h3 className="font-bold text-base text-savanna-900 mb-4">
              Booking Summary
            </h3>

            {guide && (
              <div className="flex items-center gap-3 pb-4 border-b border-savanna-100">
                <img
                  src={guide.photo}
                  alt={guide.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-savanna-900 truncate">
                    {guide.name}
                  </div>
                  <div className="text-xs text-slate-500">Tour Guide</div>
                </div>
              </div>
            )}

            <div className="space-y-2 text-sm pt-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar size={14} /> Date
                </span>
                <span className="font-semibold">{booking.date}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Users size={14} /> People
                </span>
                <span className="font-semibold">{booking.people}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock size={14} /> Duration
                </span>
                <span className="font-semibold">1 day</span>
              </div>
            </div>

            {/* Price breakdown */}
            <div className="mt-4 pt-4 border-t border-savanna-200 space-y-2 text-sm">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Guide fee</span>
                <span className="font-semibold text-savanna-900">
                  {formatMoney(grossTotal, currency)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Platform fee (3%)</span>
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
              <div className="flex justify-between pt-2 border-t border-savanna-200 font-bold text-base text-savanna-900">
                <span>You pay</span>
                <span>{formatMoney(grossTotal, currency)}</span>
              </div>
            </div>

            {/* Pay button */}
            <button
              type="button"
              onClick={handlePay}
              disabled={paying || (method === 'wallet' && balance < grossTotal)}
              className={`w-full mt-4 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 ${
                method === 'wallet' && balance < grossTotal
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-savanna-600 text-white hover:bg-savanna-700'
              }`}
            >
              {paying ? (
                <>
                  <Sparkles size={16} className="animate-pulse" /> Processing...
                </>
              ) : (
                <>
                  <CreditCard size={16} /> Pay{' '}
                  {formatMoney(grossTotal, currency)}
                </>
              )}
            </button>

            {method === 'wallet' && balance < grossTotal && (
              <Link
                to="/tourist/payments"
                className="mt-2 block text-center text-xs text-savanna-700 font-semibold hover:underline"
              >
                Top up your wallet
              </Link>
            )}

            <p className="text-[10px] text-slate-400 text-center mt-3">
              Secure payment · Instant confirmation
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}