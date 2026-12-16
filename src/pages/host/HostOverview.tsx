import { Link } from 'react-router-dom';
import {
  DollarSign, Wallet, Receipt, TrendingUp, Building2, Star, Users,
  Clock, Plus, ArrowRight, BedDouble,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../lib/utils';

function StatCard({
  label, value, icon: Icon, color, sub,
}: {
  label: string;
  value: string | number;
  icon: typeof DollarSign;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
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

export default function HostOverview() {
  const { properties, bookings, workers } = useHost();
  const { currency } = useApp();

  const confirmedOrCompleted = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed'
  );

  const totalRevenue = confirmedOrCompleted.reduce((s, b) => s + b.total, 0);
  const totalNet = confirmedOrCompleted.reduce((s, b) => s + b.netEarning, 0);
  const totalCommission = confirmedOrCompleted.reduce((s, b) => s + b.commission, 0);

  const monthlyCostsTotal = properties.reduce(
    (s, p) =>
      s +
      p.monthlyCosts.staff +
      p.monthlyCosts.utilities +
      p.monthlyCosts.maintenance +
      p.monthlyCosts.supplies +
      p.monthlyCosts.marketing +
      p.monthlyCosts.other,
    0
  );

  const workerSalaries = workers
    .filter((w) => w.status === 'active')
    .reduce((s, w) => s + w.salary, 0);

  const netProfit = totalNet - monthlyCostsTotal;
  const avgRating =
    properties.length > 0
      ? (properties.reduce((s, p) => s + p.rating, 0) / properties.length).toFixed(1)
      : '0.0';

  const pendingBookings = bookings.filter((b) => b.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Revenue"
          value={formatMoney(totalRevenue, currency)}
          icon={DollarSign}
          color="bg-emerald-100 text-emerald-700"
          sub={`${bookings.length} bookings`}
        />
        <StatCard
          label="Net Earnings"
          value={formatMoney(totalNet, currency)}
          icon={Wallet}
          color="bg-savanna-100 text-savanna-700"
          sub={`After ${formatMoney(totalCommission, currency)} commission`}
        />
        <StatCard
          label="Monthly Costs"
          value={formatMoney(monthlyCostsTotal, currency)}
          icon={Receipt}
          color="bg-red-100 text-red-700"
          sub={`${properties.length} properties`}
        />
        <StatCard
          label="Net Profit"
          value={formatMoney(netProfit, currency)}
          icon={TrendingUp}
          color={netProfit >= 0 ? 'bg-ocean-100 text-ocean-700' : 'bg-red-100 text-red-700'}
          sub="Revenue − Costs"
        />
      </div>

      {/* Pending alert */}
      {pendingBookings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <Clock size={22} className="text-amber-600 shrink-0" />
          <div className="flex-1">
            <div className="font-bold text-amber-900 text-sm">
              You have {pendingBookings.length} pending booking
              {pendingBookings.length > 1 ? 's' : ''}
            </div>
            <p className="text-xs text-amber-700">Review and confirm or cancel</p>
          </div>
          <Link
            to="/host/bookings"
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition shrink-0"
          >
            View
          </Link>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 sm:gap-4">
        <Link to="/host/properties" className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
          <div className="flex items-center gap-2 mb-2">
            <Building2 size={18} className="text-savanna-600" />
            <span className="text-xs font-semibold text-slate-500">Properties</span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">{properties.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {properties.filter((p) => p.status === 'approved').length} approved ·{' '}
            {properties.filter((p) => p.status === 'pending').length} pending
          </div>
        </Link>
        <Link to="/host/workers" className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
          <div className="flex items-center gap-2 mb-2">
            <Users size={18} className="text-ocean-600" />
            <span className="text-xs font-semibold text-slate-500">Workers</span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">{workers.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {workers.filter((w) => w.status === 'active').length} active ·{' '}
            {formatMoney(workerSalaries, currency)}/mo salaries
          </div>
        </Link>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Star size={18} className="text-amber-500" />
            <span className="text-xs font-semibold text-slate-500">Rating</span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">{avgRating} ⭐</div>
          <div className="text-xs text-slate-500 mt-1">
            {properties.reduce((s, p) => s + p.reviews, 0)} total reviews
          </div>
        </div>
        <Link to="/host/bookings" className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
          <div className="flex items-center gap-2 mb-2">
            <Users size={18} className="text-savanna-600" />
            <span className="text-xs font-semibold text-slate-500">Guests</span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">
            {bookings.reduce((s, b) => s + b.guests, 0)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {bookings.reduce((s, b) => s + b.nights, 0)} nights booked
          </div>
        </Link>
      </div>

      {/* Quick actions */}
      <div className="bg-gradient-to-br from-savanna-500 to-amber-600 rounded-2xl p-5 sm:p-6 text-white">
        <h2 className="font-bold text-lg sm:text-xl mb-2">Grow your business 🚀</h2>
        <p className="text-savanna-100 text-xs sm:text-sm mb-4">
          Manage properties, workers, and view financials
        </p>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <Link
            to="/host/properties"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            <Plus size={16} /> Add Property
          </Link>
          <Link
            to="/host/workers"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition"
          >
            <Users size={16} /> Manage Workers
          </Link>
          <Link
            to="/host/finance"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition"
          >
            <DollarSign size={16} /> View Finances
          </Link>
        </div>
      </div>

      {/* Workers snapshot */}
      {workers.length > 0 && (
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-sm sm:text-base text-savanna-900">
              Team Snapshot
            </h2>
            <Link
              to="/host/workers"
              className="text-xs sm:text-sm text-savanna-700 font-semibold hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {workers.slice(0, 6).map((w) => (
              <div
                key={w.id}
                className="flex flex-col items-center text-center p-2 rounded-xl bg-savanna-50"
              >
                <img
                  src={w.photo ?? `https://i.pravatar.cc/150?u=${w.id}`}
                  alt={w.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white mb-1.5"
                />
                <div className="text-[11px] font-semibold text-savanna-900 truncate w-full">
                  {w.name.split(' ')[0]}
                </div>
                <div className="text-[10px] text-slate-500 capitalize">{w.role}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}