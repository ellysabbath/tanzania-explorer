/* ================================================================== */
/*  ADMIN TITHES & OFFERINGS                                           */
/*  Weekly 10% tithe + 10% offering on platform profit                 */
/* ================================================================== */

import { useState, useMemo } from 'react';
import {
  HandCoins, Users, Building2, UserCheck, TrendingUp,
  Calendar, Search, Trophy, Medal, Award, Percent,
  PieChart as PieIcon, Gift, Sparkles, Wallet, Banknote,
  Landmark, CheckCircle, X, CreditCard,
  Smartphone, Info, AlertTriangle, Receipt, Filter,
  BarChart3, LineChart as LineIcon,
} from 'lucide-react';
import { useContributions } from '../../context/ContributionContext';
import { useApp } from '../../context/AppContext';
import { useTithePayments } from '../../context/TithePaymentContext';
import { usePayments } from '../../context/PaymentContext';
import { formatMoney } from '../../lib/utils';
import AdminPage from './AdminPage';
import type { ContributionRecord, PaymentMethod, BillingEntry } from '../../types';

/* ================================================================== */
/*  PAYMENT METHODS                                                    */
/* ================================================================== */

const methods: {
  value: PaymentMethod;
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
/*  WEEK HELPERS                                                       */
/* ================================================================== */

function computeWeeklyProfit(billing: BillingEntry[]): number {
  const now = new Date();
  const day = now.getDay() || 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day - 1));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return billing
    .filter((b) => {
      const ts = new Date(b.timestamp).getTime();
      return (
        b.status === 'paid' &&
        ts >= monday.getTime() &&
        ts <= sunday.getTime()
      );
    })
    .reduce((s, b) => s + b.amount, 0);
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function AdminTithes() {
  const { currency } = useApp();
  const { isPaidThisWeek, getByYear, getWeekKey } = useTithePayments();
  const { billing } = usePayments();

  const {
    totalProfit = 0,
    tithe = 0,
    offering = 0,
    netProfit = 0,
    byHost = [],
    byGuide = [],
    byTourist = [],
    bySource = [],
    byMonth = [],
  } = useContributions();

  /* filters */
  const [tab, setTab] = useState<
    'overview' | 'hosts' | 'guides' | 'tourists' | 'payments'
  >('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterHost, setFilterHost] = useState<string>('all');
  const [filterDirection, setFilterDirection] = useState<'all' | 'in' | 'out'>(
    'all'
  );

  /* payment modal state */
  const [payModal, setPayModal] = useState<{
    open: boolean;
    type: 'tithe' | 'offering';
    amount: number;
  }>({ open: false, type: 'tithe', amount: 0 });
  const [successData, setSuccessData] = useState<{
    type: 'tithe' | 'offering';
    amount: number;
    receiptNumber: string;
    reference: string;
  } | null>(null);

  const grandTotal = totalProfit || 1;
  const currentWeekKey = getWeekKey();
  const tithePaid = isPaidThisWeek('tithe');
  const offeringPaid = isPaidThisWeek('offering');
  const weeklyProfit = computeWeeklyProfit(billing);
  const weeklyTithe = weeklyProfit * 0.1;
  const weeklyOffering = weeklyProfit * 0.1;

  const currentYear = new Date().getFullYear();
  const yearPayments = getByYear(currentYear);

  /* unique hosts for filter */
  const uniqueHosts = useMemo(
    () => Array.from(new Set(byHost.map((r) => r.name))),
    [byHost]
  );

  /* unique years from billing */
  const billingYears = useMemo(
    () =>
      Array.from(
        new Set(billing.map((b) => new Date(b.timestamp).getFullYear()))
      ).sort((a, b) => b - a),
    [billing]
  );

  /* filtered billing for charts */
  const filteredBilling = useMemo(() => {
    return billing
      .filter((b) => {
        const y = new Date(b.timestamp).getFullYear();
        if (filterYear !== 'all' && y !== Number(filterYear)) return false;
        if (filterHost !== 'all' && b.from !== filterHost) return false;
        if (filterDirection !== 'all' && b.direction !== filterDirection)
          return false;
        return true;
      })
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }, [billing, filterYear, filterHost, filterDirection]);

  const filteredTotalIn = filteredBilling
    .filter((b) => b.direction === 'in' && b.status === 'paid')
    .reduce((s, b) => s + b.amount, 0);
  const filteredTotalOut = filteredBilling
    .filter((b) => b.direction === 'out' && b.status === 'paid')
    .reduce((s, b) => s + b.amount, 0);

  /* modal handlers */
  const openPayModal = (type: 'tithe' | 'offering', amount: number) => {
    setPayModal({ open: true, type, amount });
  };
  const closePayModal = () =>
    setPayModal({ open: false, type: 'tithe', amount: 0 });

  const handlePaid = (data: {
    type: 'tithe' | 'offering';
    amount: number;
    receiptNumber: string;
    reference: string;
  }) => {
    setSuccessData(data);
    closePayModal();
  };

  return (
    <AdminPage
      title="Tithes & Offerings"
      description="Weekly 10% tithe + 10% offering on platform profit"
      icon={HandCoins}
    >
      <div className="space-y-5">
        {/* ============ TOP STAT CARDS ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <HeroCard
            label="Total Profit"
            amount={totalProfit}
            currency={currency}
            icon={TrendingUp}
            color="savanna"
            sub="All hosts, guides & tourists"
            breakdown={[
              {
                label: 'Net after deductions',
                value: netProfit,
                color: 'text-emerald-700',
              },
              {
                label: 'Total deducted',
                value: tithe + offering,
                color: 'text-slate-700',
              },
            ]}
          />

          <PayCard
            label="Weekly Tithe"
            weeklyAmount={weeklyTithe}
            yearlyAmount={tithe}
            currency={currency}
            weekKey={currentWeekKey}
            icon={Landmark}
            color="emerald"
            percent={10}
            paid={tithePaid}
            onPay={() => openPayModal('tithe', weeklyTithe)}
          />

          <PayCard
            label="Weekly Offering"
            weeklyAmount={weeklyOffering}
            yearlyAmount={offering}
            currency={currency}
            weekKey={currentWeekKey}
            icon={Gift}
            color="amber"
            percent={10}
            paid={offeringPaid}
            onPay={() => openPayModal('offering', weeklyOffering)}
          />
        </div>

        {/* ============ FILTER BAR ============ */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter size={14} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Filters
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Year
              </label>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                <option value="all">All Years</option>
                {billingYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Host
              </label>
              <select
                value={filterHost}
                onChange={(e) => setFilterHost(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                <option value="all">All Hosts</option>
                {uniqueHosts.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Direction
              </label>
              <div className="flex gap-2">
                {(['all', 'in', 'out'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setFilterDirection(d)}
                    className={`flex-1 px-2 py-2 rounded-xl text-xs font-semibold capitalize transition ${
                      filterDirection === d
                        ? 'bg-savanna-600 text-white'
                        : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
                    }`}
                  >
                    {d === 'all' ? 'All' : d === 'in' ? 'In' : 'Out'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filtered summary */}
          {(filterYear !== 'all' ||
            filterHost !== 'all' ||
            filterDirection !== 'all') && (
            <div className="mt-3 pt-3 border-t border-savanna-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                <strong className="text-savanna-900">
                  {filteredBilling.length}
                </strong>{' '}
                transactions
              </span>
              <span>
                In:{' '}
                <strong className="text-emerald-700">
                  +{formatMoney(filteredTotalIn, currency)}
                </strong>
              </span>
              <span>
                Out:{' '}
                <strong className="text-red-700">
                  −{formatMoney(filteredTotalOut, currency)}
                </strong>
              </span>
              <span>
                Net:{' '}
                <strong
                  className={
                    filteredTotalIn - filteredTotalOut >= 0
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }
                >
                  {formatMoney(filteredTotalIn - filteredTotalOut, currency)}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* ============ TABS ============ */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-1.5 flex gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview' as const, label: 'Overview', icon: PieIcon },
            { id: 'hosts' as const, label: 'By Host', icon: Building2 },
            { id: 'guides' as const, label: 'By Guide', icon: UserCheck },
            { id: 'tourists' as const, label: 'By Tourist', icon: Users },
            {
              id: 'payments' as const,
              label: `Payments (${yearPayments.length})`,
              icon: Receipt,
            },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                tab === id
                  ? 'bg-savanna-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-savanna-50'
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* ============ TAB CONTENT ============ */}
        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ProfitDistributionChart
                netProfit={netProfit}
                tithe={tithe}
                offering={offering}
                currency={currency}
              />
              <WeeklyBarChart
                billing={filteredBilling}
                currency={currency}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <MonthlyTrendChart byMonth={byMonth} currency={currency} />
              <PaymentMethodsChart
                billing={filteredBilling}
                currency={currency}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SourcePieChart bySource={bySource} currency={currency} />
              <RoleBarsChart
                byHostTotal={byHost.reduce((s, r) => s + r.amount, 0)}
                byGuideTotal={byGuide.reduce((s, r) => s + r.amount, 0)}
                byTouristTotal={byTourist.reduce((s, r) => s + r.amount, 0)}
                currency={currency}
              />
            </div>
          </div>
        )}

        {tab === 'hosts' && (
          <ContributorList
            title="Host Contributions"
            description="How each host contributes via property fees and booking commissions"
            records={byHost}
            total={grandTotal}
            currency={currency}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            icon={Building2}
          />
        )}

        {tab === 'guides' && (
          <ContributorList
            title="Guide Contributions"
            description="How each tour guide contributes to the platform"
            records={byGuide}
            total={grandTotal}
            currency={currency}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            icon={UserCheck}
            emptyMessage="No guide contributions yet."
          />
        )}

        {tab === 'tourists' && (
          <ContributorList
            title="Tourist Contributions"
            description="How each tourist contributes via booking service fees"
            records={byTourist}
            total={grandTotal}
            currency={currency}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            icon={Users}
          />
        )}

        {tab === 'payments' && <WeeklyPaymentsHistory currency={currency} />}
      </div>

      {/* ============ PAY MODAL ============ */}
      {payModal.open && (
        <TithePaymentModal
          type={payModal.type}
          amount={payModal.amount}
          currency={currency}
          weekKey={currentWeekKey}
          onClose={closePayModal}
          onPaid={handlePaid}
        />
      )}

      {/* ============ SUCCESS MODAL ============ */}
      {successData && (
        <SuccessModal
          data={successData}
          currency={currency}
          onClose={() => setSuccessData(null)}
        />
      )}
    </AdminPage>
  );
}

/* ================================================================== */
/*  HERO CARD                                                          */
/* ================================================================== */

function HeroCard({
  label,
  amount,
  currency,
  icon: Icon,
  color,
  sub,
  breakdown,
}: {
  label: string;
  amount: number;
  currency: string;
  icon: typeof TrendingUp;
  color: 'savanna' | 'emerald' | 'amber';
  sub: string;
  breakdown: { label: string; value: number; color: string }[];
}) {
  const colorMap = {
    savanna: {
      border: 'border-savanna-300',
      bg: 'bg-savanna-100',
      text: 'text-savanna-700',
      bgIcon: 'text-savanna-600',
    },
    emerald: {
      border: 'border-emerald-300',
      bg: 'bg-emerald-100',
      text: 'text-emerald-700',
      bgIcon: 'text-emerald-600',
    },
    amber: {
      border: 'border-amber-300',
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      bgIcon: 'text-amber-600',
    },
  };
  const c = colorMap[color];

  return (
    <div
      className={`bg-white rounded-2xl border-2 ${c.border} p-5 sm:p-6 relative overflow-hidden`}
    >
      <div className="absolute top-3 right-3 opacity-10">
        <Icon size={80} className={c.bgIcon} />
      </div>
      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <div
            className={`w-9 h-9 rounded-xl ${c.bg} ${c.text} flex items-center justify-center`}
          >
            <Icon size={18} />
          </div>
          <span
            className={`text-xs font-bold uppercase tracking-wide ${c.text}`}
          >
            {label}
          </span>
        </div>
        <div
          className={`text-3xl sm:text-4xl font-extrabold ${c.text} leading-tight`}
        >
          {formatMoney(amount, currency)}
        </div>
        <div className="text-xs text-slate-500 mt-2">{sub}</div>

        <div className="mt-4 pt-4 border-t border-savanna-100 grid grid-cols-2 gap-3">
          {breakdown.map((b) => (
            <div key={b.label}>
              <div className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold">
                {b.label}
              </div>
              <div className={`text-base font-extrabold ${b.color} mt-0.5`}>
                {formatMoney(b.value, currency)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PAY CARD                                                           */
/* ================================================================== */

function PayCard({
  label,
  weeklyAmount,
  yearlyAmount,
  currency,
  weekKey,
  icon: Icon,
  color,
  percent,
  paid,
  onPay,
}: {
  label: string;
  weeklyAmount: number;
  yearlyAmount: number;
  currency: string;
  weekKey: string;
  icon: typeof Landmark;
  color: 'emerald' | 'amber';
  percent: number;
  paid: boolean;
  onPay: () => void;
}) {
  const colorMap = {
    emerald: {
      border: 'border-emerald-200',
      bg: 'bg-emerald-100',
      text: 'text-emerald-700',
      barBg: 'bg-emerald-100',
      barFill: 'bg-emerald-500',
      button: 'bg-emerald-600 hover:bg-emerald-700',
      paidBg: 'bg-emerald-100',
      paidText: 'text-emerald-700',
    },
    amber: {
      border: 'border-amber-200',
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      barBg: 'bg-amber-100',
      barFill: 'bg-amber-500',
      button: 'bg-amber-600 hover:bg-amber-700',
      paidBg: 'bg-amber-100',
      paidText: 'text-amber-700',
    },
  };
  const c = colorMap[color];

  return (
    <div
      className={`bg-white rounded-2xl border-2 ${c.border} p-5 sm:p-6 relative overflow-hidden`}
    >
      <div className="absolute top-3 right-3 opacity-10">
        <Icon size={80} className={c.text} />
      </div>
      <div className="relative">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div
              className={`w-9 h-9 rounded-xl ${c.bg} ${c.text} flex items-center justify-center`}
            >
              <Icon size={18} />
            </div>
            <span
              className={`text-xs font-bold uppercase tracking-wide ${c.text}`}
            >
              {label}
            </span>
          </div>
          {paid && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${c.paidBg} ${c.paidText}`}
            >
              <CheckCircle size={11} /> Paid
            </span>
          )}
        </div>

        <div
          className={`text-3xl sm:text-4xl font-extrabold ${c.text} leading-tight`}
        >
          {formatMoney(weeklyAmount, currency)}
        </div>
        <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500 flex-wrap">
          <Percent size={12} /> {percent}% of weekly profit
          <span className="ml-auto text-[10px] font-mono bg-savanna-100 text-savanna-800 px-1.5 py-0.5 rounded">
            {weekKey}
          </span>
        </div>

        <div className="mt-3 text-[10px] text-slate-400">
          Annual total: {formatMoney(yearlyAmount, currency)}
        </div>

        <div className="mt-4">
          <div className={`w-full h-2 rounded-full ${c.barBg} overflow-hidden`}>
            <div
              className={`h-full ${c.barFill} rounded-full transition-all`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-1.5">
            <span>
              {percent}% {color === 'emerald' ? 'tithe' : 'offering'}
            </span>
            <span>{100 - percent}% retained</span>
          </div>
        </div>

        {weeklyAmount > 0 && (
          <button
            type="button"
            onClick={onPay}
            disabled={paid}
            className={`mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              paid
                ? `${c.paidBg} ${c.paidText} cursor-not-allowed`
                : `${c.button} text-white`
            }`}
          >
            {paid ? (
              <>
                <CheckCircle size={16} /> Already Paid This Week
              </>
            ) : (
              <>
                <HandCoins size={16} /> Pay This Week's{' '}
                {color === 'emerald' ? 'Tithe' : 'Offering'}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  CHART 1: Profit Distribution (Donut)                               */
/* ================================================================== */

function ProfitDistributionChart({
  netProfit,
  tithe,
  offering,
  currency,
}: {
  netProfit: number;
  tithe: number;
  offering: number;
  currency: string;
}) {
  const total = netProfit + tithe + offering || 1;
  const netPct = (netProfit / total) * 100;
  const tithePct = (tithe / total) * 100;
  const offPct = (offering / total) * 100;

  const radius = 70;
  const circ = 2 * Math.PI * radius;

  const segments = [
    { value: netProfit, pct: netPct, color: '#dd8327', label: 'Net Retained' },
    { value: tithe, pct: tithePct, color: '#059669', label: 'Tithe' },
    { value: offering, pct: offPct, color: '#d97706', label: 'Offering' },
  ];

  let offset = 0;

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
      <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
        <PieIcon size={18} className="text-savanna-600" />
        Profit Distribution
      </h3>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-40 h-40 shrink-0">
          <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
            {segments.map((seg, i) => {
              const dashLen = (seg.pct / 100) * circ;
              const dashOffset = -(offset / 100) * circ;
              offset += seg.pct;
              return (
                <circle
                  key={i}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="20"
                  strokeDasharray={`${dashLen} ${circ - dashLen}`}
                  strokeDashoffset={dashOffset}
                  className="transition-all"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-[10px] text-slate-500 uppercase">Total</div>
            <div className="text-sm font-extrabold text-savanna-900">
              {formatMoney(total, currency)}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2 w-full">
          {segments.map((s) => (
            <div key={s.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ background: s.color }}
                />
                <span className="text-xs text-slate-700">{s.label}</span>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-savanna-900">
                  {formatMoney(s.value, currency)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {s.pct.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  CHART 2: Weekly Bar Chart                                          */
/* ================================================================== */

function WeeklyBarChart({
  billing,
  currency,
}: {
  billing: BillingEntry[];
  currency: string;
}) {
  const weeklyData = useMemo(() => {
    const map = new Map<string, { in: number; out: number; weekKey: string }>();
    billing
      .filter((b) => b.status === 'paid')
      .forEach((b) => {
        const d = new Date(b.timestamp);
        const day = d.getDay() || 7;
        const monday = new Date(d);
        monday.setDate(d.getDate() - (day - 1));
        monday.setHours(0, 0, 0, 0);
        const year = monday.getFullYear();
        const startOfYear = new Date(year, 0, 1);
        const weekNum = Math.ceil(
          ((monday.getTime() - startOfYear.getTime()) / 86400000 +
            startOfYear.getDay() +
            1) /
            7
        );
        const weekKey = `${year}-W${String(weekNum).padStart(2, '0')}`;
        const existing = map.get(weekKey) ?? { in: 0, out: 0, weekKey };
        if (b.direction === 'in') existing.in += b.amount;
        else existing.out += b.amount;
        map.set(weekKey, existing);
      });
    return Array.from(map.values()).sort((a, b) =>
      a.weekKey.localeCompare(b.weekKey)
    );
  }, [billing]);

  const maxVal = Math.max(...weeklyData.flatMap((w) => [w.in, w.out]), 1);

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
      <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
        <BarChart3 size={18} className="text-savanna-600" />
        Weekly Money Flow
      </h3>

      {weeklyData.length === 0 ? (
        <div className="text-center py-8">
          <BarChart3 size={32} className="mx-auto text-savanna-300 mb-2" />
          <p className="text-xs text-slate-500">
            No data for the current filters.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-end gap-2 h-40 overflow-x-auto no-scrollbar">
            {weeklyData.map((w) => {
              const inH = (w.in / maxVal) * 100;
              const outH = (w.out / maxVal) * 100;
              return (
                <div
                  key={w.weekKey}
                  className="flex-1 flex items-end justify-center gap-0.5 min-w-[30px]"
                  title={`${w.weekKey} · In: ${formatMoney(
                    w.in,
                    currency
                  )}, Out: ${formatMoney(w.out, currency)}`}
                >
                  <div
                    className="bg-emerald-500 rounded-t w-2 sm:w-3 transition-all hover:bg-emerald-600"
                    style={{ height: `${Math.max(inH, 2)}%`, minHeight: '4px' }}
                  />
                  <div
                    className="bg-red-500 rounded-t w-2 sm:w-3 transition-all hover:bg-red-600"
                    style={{ height: `${Math.max(outH, 2)}%`, minHeight: '4px' }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Money In
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-500" />
              Money Out
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ================================================================== */
/*  CHART 3: Monthly Trend                                             */
/* ================================================================== */

function MonthlyTrendChart({
  byMonth,
  currency,
}: {
  byMonth: { period: string; amount: number }[];
  currency: string;
}) {
  const maxVal = Math.max(...byMonth.map((m) => m.amount), 1);
  const total = byMonth.reduce((s, m) => s + m.amount, 0);

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm sm:text-base text-savanna-900 flex items-center gap-2">
          <LineIcon size={18} className="text-savanna-600" />
          Monthly Profit Trend
        </h3>
        <span className="text-xs text-slate-500">
          Total:{' '}
          <strong className="text-savanna-900">
            {formatMoney(total, currency)}
          </strong>
        </span>
      </div>

      {byMonth.length === 0 ? (
        <div className="text-center py-8">
          <LineIcon size={32} className="mx-auto text-savanna-300 mb-2" />
          <p className="text-xs text-slate-500">No monthly data yet.</p>
        </div>
      ) : (
        <>
          <div className="h-40">
            <svg
              viewBox="0 0 400 160"
              className="w-full h-full"
              preserveAspectRatio="none"
            >
              <line
                x1="0"
                y1="40"
                x2="400"
                y2="40"
                stroke="#f4d9ab"
                strokeWidth="0.5"
              />
              <line
                x1="0"
                y1="80"
                x2="400"
                y2="80"
                stroke="#f4d9ab"
                strokeWidth="0.5"
              />
              <line
                x1="0"
                y1="120"
                x2="400"
                y2="120"
                stroke="#f4d9ab"
                strokeWidth="0.5"
              />

              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dd8327" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#dd8327" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                points={`0,160 ${byMonth
                  .map(
                    (m, i) =>
                      `${(i / Math.max(byMonth.length - 1, 1)) * 400},${
                        160 - (m.amount / maxVal) * 120
                      }`
                  )
                  .join(' ')} 400,160`}
                fill="url(#areaGrad)"
              />

              <polyline
                points={byMonth
                  .map(
                    (m, i) =>
                      `${(i / Math.max(byMonth.length - 1, 1)) * 400},${
                        160 - (m.amount / maxVal) * 120
                      }`
                  )
                  .join(' ')}
                fill="none"
                stroke="#dd8327"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {byMonth.map((m, i) => (
                <circle
                  key={i}
                  cx={(i / Math.max(byMonth.length - 1, 1)) * 400}
                  cy={160 - (m.amount / maxVal) * 120}
                  r="4"
                  fill="white"
                  stroke="#dd8327"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>

          <div className="flex justify-between mt-2 text-[10px] text-slate-500">
            {byMonth.map((m, i) => (
              <span key={i} className="text-center">
                {m.period.slice(5)}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ================================================================== */
/*  CHART 4: Payment Methods Bar                                       */
/* ================================================================== */

function PaymentMethodsChart({
  billing,
  currency,
}: {
  billing: BillingEntry[];
  currency: string;
}) {
  const data = useMemo(() => {
    const map = new Map<PaymentMethod, { amount: number; count: number }>();
    billing
      .filter((b) => b.status === 'paid')
      .forEach((b) => {
        const existing = map.get(b.method) ?? { amount: 0, count: 0 };
        existing.amount += b.amount;
        existing.count += 1;
        map.set(b.method, existing);
      });
    return Array.from(map.entries())
      .map(([method, d]) => ({ method, ...d }))
      .sort((a, b) => b.amount - a.amount);
  }, [billing]);

  const total = data.reduce((s, d) => s + d.amount, 0) || 1;
  const max = Math.max(...data.map((d) => d.amount), 1);

  const colorForMethod = (method: PaymentMethod): string => {
    const map: Record<PaymentMethod, string> = {
      wallet: 'bg-savanna-500',
      cash: 'bg-savanna-500',
      mpesa: 'bg-emerald-500',
      tigopesa: 'bg-blue-500',
      airtel: 'bg-red-500',
      halopesa: 'bg-orange-500',
      bank: 'bg-violet-500',
      card: 'bg-pink-500',
    };
    return map[method] ?? 'bg-slate-500';
  };

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
      <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
        <Wallet size={18} className="text-savanna-600" />
        Payments by Method
      </h3>

      {data.length === 0 ? (
        <div className="text-center py-8">
          <Wallet size={32} className="mx-auto text-savanna-300 mb-2" />
          <p className="text-xs text-slate-500">No payments yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((d) => {
            const pct = (d.amount / total) * 100;
            const Icon =
              methods.find((m) => m.value === d.method)?.icon ?? Banknote;
            return (
              <div key={d.method}>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className="text-savanna-600" />
                    <span className="text-sm font-semibold text-savanna-900 capitalize">
                      {d.method}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      ({d.count}×)
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-savanna-900">
                      {formatMoney(d.amount, currency)}
                    </div>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-savanna-100 overflow-hidden">
                  <div
                    className={`h-full ${colorForMethod(
                      d.method
                    )} rounded-full transition-all`}
                    style={{ width: `${(d.amount / max) * 100}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-500 mt-1 text-right">
                  {pct.toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  CHART 5: Source Pie                                                */
/* ================================================================== */

function SourcePieChart({
  bySource,
  currency,
}: {
  bySource: { source: string; amount: number; count: number }[];
  currency: string;
}) {
  const total = bySource.reduce((s, d) => s + d.amount, 0) || 1;
  const colors = [
    '#dd8327',
    '#059669',
    '#0891b2',
    '#8b5cf6',
    '#ec4899',
    '#f59e0b',
  ];

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
      <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
        <Percent size={18} className="text-savanna-600" />
        Contribution by Source
      </h3>

      {bySource.length === 0 ? (
        <div className="text-center py-8">
          <Percent size={32} className="mx-auto text-savanna-300 mb-2" />
          <p className="text-xs text-slate-500">No source data yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex w-full h-4 rounded-full overflow-hidden">
            {bySource.map((s, i) => (
              <div
                key={s.source}
                className="transition-all"
                style={{
                  width: `${(s.amount / total) * 100}%`,
                  background: colors[i % colors.length],
                }}
                title={`${s.source}: ${formatMoney(s.amount, currency)}`}
              />
            ))}
          </div>

          <div className="space-y-2 mt-4">
            {bySource.map((s, i) => (
              <div
                key={s.source}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-sm shrink-0"
                    style={{ background: colors[i % colors.length] }}
                  />
                  <span className="text-xs text-slate-700 capitalize truncate">
                    {s.source.replace('-', ' ')}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({s.count}×)
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-savanna-900">
                    {formatMoney(s.amount, currency)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {((s.amount / total) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  CHART 6: Role Bars                                                 */
/* ================================================================== */

function RoleBarsChart({
  byHostTotal,
  byGuideTotal,
  byTouristTotal,
  currency,
}: {
  byHostTotal: number;
  byGuideTotal: number;
  byTouristTotal: number;
  currency: string;
}) {
  const total = byHostTotal + byGuideTotal + byTouristTotal || 1;
  const items = [
    {
      label: 'Hosts',
      value: byHostTotal,
      color: 'bg-savanna-500',
      icon: Building2,
    },
    {
      label: 'Tour Guides',
      value: byGuideTotal,
      color: 'bg-pink-500',
      icon: UserCheck,
    },
    {
      label: 'Tourists',
      value: byTouristTotal,
      color: 'bg-ocean-500',
      icon: Users,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
      <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
        <Users size={18} className="text-savanna-600" />
        Contribution by Role
      </h3>

      <div className="space-y-4">
        {items.map(({ label, value, color, icon: Icon }) => {
          const pct = (value / total) * 100;
          return (
            <div key={label}>
              <div className="flex items-center justify-between mb-2 gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-lg ${color} text-white flex items-center justify-center shrink-0`}
                  >
                    <Icon size={16} />
                  </div>
                  <span className="font-semibold text-sm text-savanna-900">
                    {label}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm text-savanna-900">
                    {formatMoney(value, currency)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {pct.toFixed(1)}%
                  </div>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-savanna-100 overflow-hidden">
                <div
                  className={`h-full ${color} rounded-full transition-all`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PAYMENT MODAL                                                      */
/* ================================================================== */

function TithePaymentModal({
  type,
  amount,
  currency,
  weekKey,
  onClose,
  onPaid,
}: {
  type: 'tithe' | 'offering';
  amount: number;
  currency: string;
  weekKey: string;
  onClose: () => void;
  onPaid: (data: {
    type: 'tithe' | 'offering';
    amount: number;
    receiptNumber: string;
    reference: string;
  }) => void;
}) {
  const { addPayment } = useTithePayments();
  const [method, setMethod] = useState<PaymentMethod>('mpesa');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');

  const isTithe = type === 'tithe';
  const Icon = isTithe ? Landmark : Gift;
  const title = isTithe ? 'Pay Weekly Tithe' : 'Pay Weekly Offering';

  const handlePay = () => {
    if (method !== 'cash' && !reference.trim()) {
      setError(
        `Please enter the ${
          methods.find((m) => m.value === method)?.label
        } reference`
      );
      return;
    }

    const payment = addPayment({
      type,
      amount,
      method,
      reference:
        reference || `CASH-${Date.now().toString(36).toUpperCase().slice(0, 6)}`,
    });

    onPaid({
      type,
      amount,
      receiptNumber: payment.receiptNumber,
      reference: payment.reference,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="flex items-center gap-2">
            <div
              className={`w-9 h-9 rounded-xl ${
                isTithe
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-700'
              } flex items-center justify-center`}
            >
              <Icon size={18} />
            </div>
            <h2 className="font-extrabold text-lg text-savanna-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div
            className={`p-4 rounded-xl ${
              isTithe
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-amber-50 border border-amber-200'
            }`}
          >
            <div className="text-[10px] uppercase font-bold tracking-wide text-slate-600 flex items-center justify-between">
              <span>Amount to pay</span>
              <span className="font-mono text-savanna-800">{weekKey}</span>
            </div>
            <div
              className={`text-2xl font-extrabold ${
                isTithe ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {formatMoney(amount, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {isTithe
                ? '10% of weekly profit — tithe'
                : '10% of weekly profit — offering'}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2">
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

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              {method === 'cash'
                ? 'Cash Receipt Note (optional)'
                : `${methods.find((m) => m.value === method)?.label} Reference`}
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
            {error && (
              <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                <AlertTriangle size={12} /> {error}
              </p>
            )}
          </div>

          <div className="bg-savanna-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
            <Info size={14} className="text-savanna-600 shrink-0 mt-0.5" />
            <div>
              {method === 'cash' && (
                <>Pay at our Arusha office. A receipt will be issued.</>
              )}
              {method === 'mpesa' && (
                <>
                  Pay to <strong>0754 123 456</strong>. Enter the transaction code
                  above.
                </>
              )}
              {method === 'tigopesa' && (
                <>
                  Pay to <strong>0754 123 456</strong>. Enter the transaction code
                  above.
                </>
              )}
              {method === 'airtel' && (
                <>
                  Pay to <strong>0785 123 456</strong>. Enter the transaction code
                  above.
                </>
              )}
              {method === 'halopesa' && (
                <>
                  Pay to <strong>0625 123 456</strong>. Enter the transaction code
                  above.
                </>
              )}
              {method === 'bank' && (
                <>
                  CRDB Bank, Account <strong>0150-XXXX-XXXX-1234</strong>. Enter
                  the transfer reference above.
                </>
              )}
              {method === 'card' && <>Enter the last 4 digits of your card.</>}
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePay}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition ${
              isTithe
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            <CheckCircle size={16} /> Confirm Payment
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  SUCCESS MODAL                                                      */
/* ================================================================== */

function SuccessModal({
  data,
  currency,
  onClose,
}: {
  data: {
    type: 'tithe' | 'offering';
    amount: number;
    receiptNumber: string;
    reference: string;
  };
  currency: string;
  onClose: () => void;
}) {
  const isTithe = data.type === 'tithe';
  const Icon = isTithe ? Landmark : Gift;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 sm:p-8 text-center relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`absolute -top-16 -right-16 w-40 h-40 rounded-full ${
            isTithe ? 'bg-emerald-100/60' : 'bg-amber-100/60'
          }`}
        />
        <div className="absolute -bottom-20 -left-16 w-48 h-48 rounded-full bg-savanna-100/50" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-savanna-50 text-savanna-700 z-10"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="relative">
          <div
            className={`w-20 h-20 rounded-full ${
              isTithe ? 'bg-emerald-100' : 'bg-amber-100'
            } flex items-center justify-center mx-auto mb-4 relative`}
          >
            <div
              className={`absolute inset-0 rounded-full animate-ping opacity-50 ${
                isTithe ? 'bg-emerald-100' : 'bg-amber-100'
              }`}
            />
            <CheckCircle
              size={44}
              className={`relative z-10 ${
                isTithe ? 'text-emerald-600' : 'text-amber-600'
              }`}
            />
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-savanna-900 flex items-center justify-center gap-2">
            <Sparkles size={22} className="text-amber-500" />
            Payment Successful
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Your weekly {isTithe ? 'tithe' : 'offering'} has been recorded
            <br />
            <span className="text-xs font-mono">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </p>

          <div className="mt-5 bg-savanna-50 rounded-2xl p-4 text-left space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Type</span>
              <span className="font-semibold text-savanna-900 capitalize inline-flex items-center gap-1.5">
                <Icon size={14} />
                {data.type}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Amount</span>
              <span className="font-bold text-savanna-900">
                {formatMoney(data.amount, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Reference</span>
              <span className="font-mono text-xs font-semibold text-savanna-900">
                {data.reference}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-savanna-200">
              <span className="text-slate-500">Receipt</span>
              <span className="font-mono text-xs font-bold text-savanna-900">
                {data.receiptNumber}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition ${
              isTithe
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            <CheckCircle size={16} /> Done
          </button>

          <p className="text-[11px] text-slate-400 mt-4 flex items-center justify-center gap-1">
            <Sparkles size={11} />
            Receipt sent to your email
          </p>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  WEEKLY PAYMENTS HISTORY                                            */
/* ================================================================== */

function WeeklyPaymentsHistory({ currency }: { currency: string }) {
  const { payments, getByYear } = useTithePayments();
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear()
  );

  const years = useMemo(
    () =>
      Array.from(new Set(payments.map((p) => p.year))).sort((a, b) => b - a),
    [payments]
  );

  const yearPayments = getByYear(selectedYear);

  const grouped = useMemo(() => {
    return yearPayments.reduce<Record<string, typeof yearPayments>>((acc, p) => {
      const key = p.weekKey ?? `${p.year}-W??`;
      acc[key] = acc[key] ?? [];
      acc[key].push(p);
      return acc;
    }, {});
  }, [yearPayments]);

  const sortedKeys = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
          <Receipt size={20} className="text-savanna-600" />
          Weekly Payment History
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Weekly tithe and offering payments
        </p>
      </div>

      {years.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setSelectedYear(y)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition whitespace-nowrap ${
                selectedYear === y
                  ? 'bg-savanna-600 text-white shadow-sm'
                  : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      {yearPayments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <Receipt size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">
            No payments for {selectedYear}.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedKeys.map((weekKey) => {
            const weekEntries = grouped[weekKey];
            const weekTotal = weekEntries.reduce((s, p) => s + p.amount, 0);
            return (
              <div
                key={weekKey}
                className="bg-white rounded-2xl border border-savanna-200 overflow-hidden"
              >
                <div className="px-4 py-3 bg-savanna-50 border-b border-savanna-100 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="font-bold text-sm text-savanna-900 flex items-center gap-2">
                      <Calendar size={14} className="text-savanna-600" />
                      {weekKey}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">
                      Week total
                    </div>
                    <div className="font-extrabold text-savanna-900">
                      {formatMoney(weekTotal, currency)}
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-savanna-100">
                  {weekEntries.map((p) => {
                    const isTithe = p.type === 'tithe';
                    const MethodIcon =
                      methods.find((m) => m.value === p.method)?.icon ??
                      Banknote;
                    const dt = new Date(p.paidAt);
                    return (
                      <div
                        key={p.id}
                        className="px-4 py-3 hover:bg-savanna-50 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                              isTithe
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {isTithe ? (
                              <Landmark size={16} />
                            ) : (
                              <Gift size={16} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-savanna-900 capitalize">
                              {p.type} payment
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className="flex items-center gap-1">
                                <MethodIcon size={12} /> {p.method}
                              </span>
                              <span>·</span>
                              <span className="font-mono">{p.reference}</span>
                              <span>·</span>
                              <span className="font-mono">
                                {p.receiptNumber}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {dt.toLocaleDateString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}{' '}
                              ·{' '}
                              {dt.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-extrabold text-sm text-savanna-900">
                              {formatMoney(p.amount, currency)}
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase inline-flex items-center gap-1 ${
                                isTithe
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              <CheckCircle size={10} /> Paid
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  CONTRIBUTOR LIST                                                   */
/* ================================================================== */

function ContributorList({
  title,
  description,
  records,
  total,
  currency,
  searchQuery,
  setSearchQuery,
  icon: Icon,
  emptyMessage = 'No contributions yet.',
}: {
  title: string;
  description: string;
  records: ContributionRecord[];
  total: number;
  currency: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  icon: typeof Users;
  emptyMessage?: string;
}) {
  const filtered = useMemo(
    () =>
      records.filter(
        (r) =>
          !searchQuery ||
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.email.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [records, searchQuery]
  );

  const ranked = [...filtered].sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
          <Icon size={20} className="text-savanna-600" />
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{description}</p>
      </div>

      {records.length > 0 && (
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <Icon size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-sm text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <>
          {ranked.length >= 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ranked.slice(0, 3).map((r, i) => (
                <LeaderCard
                  key={r.id}
                  rank={i + 1}
                  record={r}
                  currency={currency}
                />
              ))}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-savanna-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-savanna-900">
                All Contributors ({filtered.length})
              </h3>
              <span className="text-xs text-slate-500">
                Total:{' '}
                {formatMoney(
                  filtered.reduce((s, r) => s + r.amount, 0),
                  currency
                )}
              </span>
            </div>
            <div className="divide-y divide-savanna-100">
              {ranked.map((r, idx) => (
                <ContributorRow
                  key={r.id}
                  record={r}
                  rank={idx + 1}
                  total={total}
                  currency={currency}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function LeaderCard({
  rank,
  record,
  currency,
}: {
  rank: number;
  record: ContributionRecord;
  currency: string;
}) {
  const medalColor =
    rank === 1
      ? 'bg-amber-100 text-amber-700 border-amber-300'
      : rank === 2
      ? 'bg-slate-100 text-slate-700 border-slate-300'
      : 'bg-orange-100 text-orange-700 border-orange-300';

  const MedalIcon = rank === 1 ? Trophy : rank === 2 ? Medal : Award;

  return (
    <div className={`bg-white rounded-2xl border-2 ${medalColor} p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${medalColor}`}
        >
          <MedalIcon size={20} />
        </div>
        <span className="text-xs font-bold text-slate-500">#{rank}</span>
      </div>
      <div className="font-bold text-sm text-savanna-900 truncate">
        {record.name}
      </div>
      <div className="text-[11px] text-slate-500 truncate mb-2">
        {record.email}
      </div>
      <div className="font-extrabold text-lg text-savanna-900">
        {formatMoney(record.amount, currency)}
      </div>
      <div className="text-[11px] text-slate-500 mt-0.5">
        {record.count} transaction{record.count === 1 ? '' : 's'}
      </div>
    </div>
  );
}

function ContributorRow({
  record,
  rank,
  total,
  currency,
}: {
  record: ContributionRecord;
  rank: number;
  total: number;
  currency: string;
}) {
  const pct = total > 0 ? (record.amount / total) * 100 : 0;

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-savanna-50 transition">
      <div className="w-7 h-7 rounded-lg bg-savanna-100 text-savanna-800 font-bold text-xs flex items-center justify-center shrink-0">
        {rank}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm text-savanna-900 truncate">
          {record.name}
        </div>
        <div className="text-[11px] text-slate-500 truncate">
          {record.email}
        </div>
      </div>
      <div className="hidden sm:block text-right shrink-0">
        <div className="text-xs font-medium text-slate-600 capitalize">
          {record.source.replace('-', ' ')}
        </div>
        <div className="text-[10px] text-slate-400">{record.period}</div>
      </div>
      <div className="text-right shrink-0 min-w-[80px]">
        <div className="font-bold text-sm text-savanna-900">
          {formatMoney(record.amount, currency)}
        </div>
        <div className="text-[10px] text-slate-500">{pct.toFixed(1)}%</div>
      </div>
    </div>
  );
}