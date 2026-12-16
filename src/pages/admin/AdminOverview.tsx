/* ================================================================== */
/*  ADMIN OVERVIEW — dashboard                                         */
/* ================================================================== */

import { Link } from 'react-router-dom';
import {
  Users, Building2, Calendar, DollarSign,
  FileCheck, Star, Bell, ArrowRight, Banknote, Map,
  Smartphone, CreditCard, ChevronRight,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import { useApp } from '../../context/AppContext';
import { places, guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function AdminOverview() {
  const { properties, bookings, workers } = useHost();
  const { payments, getTotalRevenue } = usePayments();
  const { currency } = useApp();

  const totalRevenue = getTotalRevenue();
  const paidPayments = payments.filter((p) => p.status === 'paid').length;
  const pendingProperties = properties.filter(
    (p) => p.status === 'pending'
  ).length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const approvedProperties = properties.filter(
    (p) => p.status === 'approved'
  ).length;

  return (
    <div className="space-y-6">
      {/* ============ PAGE TITLE ============ */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">
          Dashboard Overview
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Manage hosts, verify properties, and track payments across Oppulant
          Travellers
        </p>
      </div>

      {/* ============ MAIN STATS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Hosts"
          value="1"
          icon={Building2}
          color="bg-savanna-100 text-savanna-700"
        />
        <StatCard
          label="Properties"
          value={properties.length}
          icon={FileCheck}
          color="bg-emerald-100 text-emerald-700"
          sub={`${approvedProperties} approved, ${pendingProperties} pending`}
        />
        <StatCard
          label="Bookings"
          value={bookings.length}
          icon={Calendar}
          color="bg-ocean-100 text-ocean-700"
          sub={`${pendingBookings} pending`}
        />
        <StatCard
          label="Revenue"
          value={formatMoney(totalRevenue, currency)}
          icon={DollarSign}
          color="bg-amber-100 text-amber-700"
          sub={`${paidPayments} payments`}
        />
      </div>

      {/* ============ SECONDARY STATS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Workers"
          value={workers.length}
          icon={Users}
          color="bg-ocean-100 text-ocean-700"
        />
        <StatCard
          label="Places"
          value={places.length}
          icon={Map}
          color="bg-violet-100 text-violet-700"
        />
        <StatCard
          label="Guides"
          value={guides.length}
          icon={Users}
          color="bg-pink-100 text-pink-700"
        />
        <StatCard
          label="Avg Rating"
          value="4.8"
          icon={Star}
          color="bg-yellow-100 text-yellow-700"
        />
      </div>

      {/* ============ PENDING ALERT ============ */}
      {pendingProperties > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Bell size={20} />
          </div>
          <div className="flex-1">
            <div className="font-bold text-sm text-savanna-900">
              {pendingProperties} propert
              {pendingProperties === 1 ? 'y' : 'ies'} pending verification
            </div>
            <p className="text-xs text-slate-500">
              Review attached government documents
            </p>
          </div>
          <Link
            to="/admin/properties"
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition shrink-0"
          >
            Review
          </Link>
        </div>
      )}

      {/* ============ QUICK ACTIONS ============ */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <ActionCard
            to="/admin/hosts"
            label="Hosts"
            desc="View all hosts"
            icon={Building2}
            color="bg-savanna-100 text-savanna-700"
          />
          <ActionCard
            to="/admin/properties"
            label="Properties"
            desc="Verify & approve"
            icon={FileCheck}
            color="bg-emerald-100 text-emerald-700"
            badge={pendingProperties}
          />
          <ActionCard
            to="/admin/bookings"
            label="Bookings"
            desc="All reservations"
            icon={Calendar}
            color="bg-ocean-100 text-ocean-700"
            badge={pendingBookings}
          />
          <ActionCard
            to="/admin/payments"
            label="Payments"
            desc="Transactions"
            icon={DollarSign}
            color="bg-amber-100 text-amber-700"
          />
          <ActionCard
            to="/admin/guides"
            label="Guides"
            desc="Manage guides"
            icon={Users}
            color="bg-pink-100 text-pink-700"
          />
          <ActionCard
            to="/admin/places"
            label="Places"
            desc="Destinations"
            icon={Map}
            color="bg-violet-100 text-violet-700"
          />
        </div>
      </div>

      {/* ============ RECENT PAYMENTS ============ */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
            <Banknote size={18} className="text-savanna-600" />
            Recent Payments
          </h2>
          <Link
            to="/admin/payments"
            className="text-xs sm:text-sm text-savanna-700 font-semibold hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {payments.length === 0 ? (
          <div className="text-center py-8">
            <Banknote size={36} className="mx-auto text-savanna-300 mb-2" />
            <p className="text-sm text-slate-500">No payments yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {payments.slice(0, 5).map((pay) => (
              <PaymentRow key={pay.id} payment={pay} currency={currency} />
            ))}
          </div>
        )}
      </div>
    </div>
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

function ActionCard({
  to,
  label,
  desc,
  icon: Icon,
  color,
  badge,
}: {
  to: string;
  label: string;
  desc: string;
  icon: typeof Users;
  color: string;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col items-start gap-2 p-4 rounded-xl border border-savanna-200 hover:border-savanna-400 hover:bg-savanna-50 transition"
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}
      >
        <Icon size={20} />
      </div>
      <div className="w-full">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-sm text-savanna-900">{label}</span>
          {badge && badge > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {badge}
            </span>
          )}
        </div>
        <div className="text-xs text-slate-500 mt-0.5 flex items-center justify-between">
          <span>{desc}</span>
          <ChevronRight
            size={14}
            className="text-slate-400 group-hover:text-savanna-700 group-hover:translate-x-0.5 transition"
          />
        </div>
      </div>
    </Link>
  );
}

function PaymentRow({
  payment,
  currency,
}: {
  payment: import('../../types').PropertyPayment;
  currency: string;
}) {
  const methodIcon =
    {
      wallet: Banknote,
      cash: Banknote,
      mpesa: Smartphone,
      tigopesa: Smartphone,
      airtel: Smartphone,
      halopesa: Smartphone,
      bank: Building2,
      card: CreditCard,
    }[payment.method] ?? Banknote;

  const Icon = methodIcon;

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50 hover:bg-savanna-100 transition">
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          payment.status === 'paid'
            ? 'bg-emerald-100 text-emerald-700'
            : payment.status === 'pending'
            ? 'bg-amber-100 text-amber-700'
            : 'bg-red-100 text-red-700'
        }`}
      >
        <Icon size={16} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-xs sm:text-sm font-semibold text-savanna-900 truncate">
          {payment.receiptNumber} · {payment.method.toUpperCase()}
        </div>
        <div className="text-[11px] text-slate-500 truncate">
          {payment.period} · {payment.reference}
        </div>
      </div>

      <div className="text-right shrink-0">
        <div className="font-bold text-sm text-savanna-900">
          {formatMoney(payment.amount, currency)}
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
            payment.status === 'paid'
              ? 'bg-emerald-100 text-emerald-700'
              : payment.status === 'pending'
              ? 'bg-amber-100 text-amber-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {payment.status}
        </span>
      </div>
    </div>
  );
}