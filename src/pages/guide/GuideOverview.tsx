/* ================================================================== */
/*  GUIDE OVERVIEW                                                     */
/*  Guide dashboard — bookings, visitors & earnings                    */
/* ================================================================== */

import { Link } from 'react-router-dom';
import {
  Users, Ticket, DollarSign, TrendingUp, Calendar,
  ArrowRight, Clock, CheckCircle, XCircle, Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useGuideBilling } from '../../context/GuideBillingContext';
import { guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';
import { formatCommissionRate } from '../../lib/commission';
import GuidePage from './GuidePage';

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function GuideOverview() {
  const { user } = useAuth();
  const { bookings, currency } = useApp();
  const { myBilling, getTotalEarned, getTotalCommissionPaid, getVisitorCount } =
    useGuideBilling();

  /* find the current guide based on logged-in user */
  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const guideBilling = myBilling(guide.id);
  const myBookings = bookings.filter((b) => b.guideId === guide.id);

  const pendingBookings = myBookings.filter((b) => b.status === 'pending');

  const totalEarned = getTotalEarned(guide.id);
  const totalCommission = getTotalCommissionPaid(guide.id);
  const visitorCount = getVisitorCount(guide.id);

  return (
    <GuidePage
      title={`Hello, ${guide.name.split(' ')[0]}`}
      description="Your guide dashboard — bookings, visitors & earnings"
      icon={TrendingUp}
    >
      <div className="space-y-6">
        {/* ============ STATS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Total Bookings"
            value={myBookings.length}
            icon={Ticket}
            color="bg-pink-100 text-pink-700"
            sub={`${pendingBookings.length} pending`}
          />
          <StatCard
            label="Visitors"
            value={visitorCount}
            icon={Users}
            color="bg-ocean-100 text-ocean-700"
            sub="Unique tourists"
          />
          <StatCard
            label="Total Earned"
            value={formatMoney(totalEarned, currency)}
            icon={DollarSign}
            color="bg-emerald-100 text-emerald-700"
            sub={`${formatCommissionRate()} commission deducted`}
          />
          <StatCard
            label="Commission Paid"
            value={formatMoney(totalCommission, currency)}
            icon={Wallet}
            color="bg-amber-100 text-amber-700"
            sub="To Oppulant Travellers"
          />
        </div>

        {/* ============ QUICK LINKS ============ */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickLink
            to="/guide/visitors"
            label="My Visitors"
            icon={Users}
            color="bg-ocean-100 text-ocean-700"
          />
          <QuickLink
            to="/guide/requests"
            label="Trip Requests"
            icon={Ticket}
            color="bg-pink-100 text-pink-700"
          />
          <QuickLink
            to="/guide/payments"
            label="Payments"
            icon={DollarSign}
            color="bg-emerald-100 text-emerald-700"
          />
          <QuickLink
            to="/guide/billing"
            label="Billing"
            icon={Wallet}
            color="bg-amber-100 text-amber-700"
          />
        </div>

        {/* ============ RECENT BOOKINGS ============ */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
              <Ticket size={18} className="text-savanna-600" />
              Recent Bookings
            </h2>
            <Link
              to="/guide/requests"
              className="text-xs sm:text-sm text-savanna-700 font-semibold hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {myBookings.length === 0 ? (
            <div className="text-center py-8">
              <Ticket size={36} className="mx-auto text-savanna-300 mb-2" />
              <p className="text-sm text-slate-500">No bookings yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myBookings.slice(0, 5).map((b) => (
                <BookingRow key={b.id} booking={b} currency={currency} />
              ))}
            </div>
          )}
        </div>

        {/* ============ BILLING SNAPSHOT ============ */}
        {guideBilling.length > 0 && (
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
                <DollarSign size={18} className="text-savanna-600" />
                Earnings Breakdown
              </h2>
            </div>
            <div className="space-y-2">
              {guideBilling.slice(0, 3).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50"
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <DollarSign size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-savanna-900 truncate">
                      {entry.touristName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {entry.date} · {entry.invoiceNumber}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-sm text-emerald-700">
                      +{formatMoney(entry.netAmount, currency)}
                    </div>
                    <div className="text-[10px] text-red-500">
                      −{formatMoney(entry.commission, currency)} fee
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </GuidePage>
  );
}

/* ================================================================== */
/*  HELPERS                                                            */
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
  icon: typeof Users;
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
  icon: typeof Users;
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

function BookingRow({
  booking,
  currency,
}: {
  booking: import('../../types').Booking;
  currency: string;
}) {
  const isConfirmed =
    booking.status === 'confirmed' || booking.status === 'completed';

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          isConfirmed
            ? 'bg-emerald-100 text-emerald-700'
            : booking.status === 'pending'
            ? 'bg-amber-100 text-amber-700'
            : 'bg-red-100 text-red-700'
        }`}
      >
        {isConfirmed ? (
          <CheckCircle size={18} />
        ) : booking.status === 'pending' ? (
          <Clock size={18} />
        ) : (
          <XCircle size={18} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm text-savanna-900 truncate">
          {booking.touristName || 'Guest'}
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="flex items-center gap-1">
            <Calendar size={11} /> {booking.date}
          </span>
          <span className="flex items-center gap-1">
            <Users size={11} /> {booking.people} people
          </span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="font-bold text-sm text-savanna-900">
          {formatMoney(booking.total, currency)}
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
            isConfirmed
              ? 'bg-emerald-100 text-emerald-700'
              : booking.status === 'pending'
              ? 'bg-amber-100 text-amber-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {booking.status}
        </span>
      </div>
    </div>
  );
}