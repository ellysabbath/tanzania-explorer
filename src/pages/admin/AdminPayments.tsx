import { useState, useMemo } from 'react';
import {
  DollarSign, CheckCircle, Clock, XCircle, Filter, Download,
  HandCoins, Users, Building2, Receipt, TrendingUp, Banknote,
  Smartphone, CreditCard, Search, ArrowDownLeft, ArrowUpRight,
  Calendar,
} from 'lucide-react';
import { usePayments } from '../../context/PaymentContext';
import { useApp } from '../../context/AppContext';
import { useHost } from '../../context/HostContext';
import { guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';

/* ================================================================== */
/*  UNIFIED PAYMENT SOURCES                                            */
/* ================================================================== */

interface UnifiedPayment {
  id: string;
  source: 'property-fee' | 'guide-commission' | 'stay-commission';
  displayName: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  method: string;
  reference: string;
  timestamp: string;
  hostName?: string;
  guestName?: string;
  guideName?: string;
  propertyName?: string;
}

export default function AdminPayments() {
  const { payments, updatePayment } = usePayments();
  const { properties } = useHost();
  const { bookings: appBookings, currency } = useApp();

  const [filter, setFilter] = useState<'all' | 'paid' | 'pending' | 'failed'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | UnifiedPayment['source']>('all');
  const [searchQuery, setSearchQuery] = useState('');

  /* ---- build unified list ---- */
  const unified = useMemo<UnifiedPayment[]>(() => {
    const list: UnifiedPayment[] = [];

    /* property fee payments */
    payments.forEach((p) => {
      const prop = properties.find((x) => x.id === p.propertyId);
      list.push({
        id: `pf-${p.id}`,
        source: 'property-fee',
        displayName: prop?.name ?? 'Property fee',
        amount: p.amount,
        status: p.status as UnifiedPayment['status'],
        method: p.method,
        reference: p.reference,
        timestamp: p.paidAt ?? p.createdAt,
        propertyName: prop?.name,
      });
    });

    /* guide booking commissions */
    appBookings
      .filter((b) => b.guideId && b.commission)
      .forEach((b) => {
        const guide = guides.find((g) => g.id === b.guideId);
        list.push({
          id: `gc-${b.id}`,
          source: 'guide-commission',
          displayName: `3% commission · ${guide?.name ?? 'Guide'}`,
          amount: b.commission,
          status:
            b.status === 'cancelled'
              ? 'failed'
              : b.status === 'pending'
              ? 'pending'
              : 'paid',
          method: 'bank',
          reference: `COMM-${b.id.slice(0, 8).toUpperCase()}`,
          timestamp: b.createdAt ?? b.date,
          guestName: b.touristName,
          guideName: guide?.name,
        });
      });

    return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [payments, properties, appBookings]);

  /* ---- filter ---- */
  const filtered = useMemo(() => {
    return unified
      .filter((p) => filter === 'all' || p.status === filter)
      .filter((p) => sourceFilter === 'all' || p.source === sourceFilter)
      .filter(
        (p) =>
          !searchQuery ||
          p.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.guideName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.guestName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.propertyName ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [unified, filter, sourceFilter, searchQuery]);

  /* ---- stats ---- */
  const totalPaid = unified
    .filter((p) => p.status === 'paid')
    .reduce((s, p) => s + p.amount, 0);
  const totalPending = unified
    .filter((p) => p.status === 'pending')
    .reduce((s, p) => s + p.amount, 0);
  const totalCommissions = unified
    .filter((p) => p.source === 'guide-commission' && p.status === 'paid')
    .reduce((s, p) => s + p.amount, 0);
  const totalPropertyFees = unified
    .filter((p) => p.source === 'property-fee' && p.status === 'paid')
    .reduce((s, p) => s + p.amount, 0);

  const markPaid = (payId: string) => {
    /* only for property fee entries */
    if (!payId.startsWith('pf-')) return;
    const rawId = payId.slice(3);
    const pay = payments.find((p) => p.id === rawId);
    if (pay) updatePayment({ ...pay, status: 'paid', paidAt: new Date().toISOString() });
  };

  const markFailed = (payId: string) => {
    if (!payId.startsWith('pf-')) return;
    const rawId = payId.slice(3);
    const pay = payments.find((p) => p.id === rawId);
    if (pay) updatePayment({ ...pay, status: 'failed' });
  };

  /* source meta */
  const sourceMeta: Record<
    UnifiedPayment['source'],
    { label: string; icon: typeof HandCoins; color: string }
  > = {
    'property-fee': {
      label: 'Property Fee',
      icon: Building2,
      color: 'bg-savanna-100 text-savanna-700',
    },
    'guide-commission': {
      label: 'Guide Commission',
      icon: Users,
      color: 'bg-pink-100 text-pink-700',
    },
    'stay-commission': {
      label: 'Stay Commission',
      icon: Receipt,
      color: 'bg-emerald-100 text-emerald-700',
    },
  };

  return (
    <div className="space-y-5">
      {/* ============ STAT CARDS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total Payments"
          value={String(unified.length)}
          icon={DollarSign}
          color="bg-savanna-100 text-savanna-700"
        />
        <StatCard
          label="Paid Amount"
          value={formatMoney(totalPaid, currency)}
          icon={CheckCircle}
          color="bg-emerald-100 text-emerald-700"
          sub={`${unified.filter((p) => p.status === 'paid').length} transactions`}
        />
        <StatCard
          label="Pending"
          value={formatMoney(totalPending, currency)}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
          sub={`${unified.filter((p) => p.status === 'pending').length} waiting`}
        />
        <StatCard
          label="From Commissions"
          value={formatMoney(totalCommissions, currency)}
          icon={Users}
          color="bg-pink-100 text-pink-700"
          sub="3% from guide bookings"
        />
      </div>

      {/* ============ SECONDARY STATS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Property Fees"
          value={formatMoney(totalPropertyFees, currency)}
          icon={Building2}
          color="bg-savanna-100 text-savanna-700"
        />
        <StatCard
          label="Success Rate"
          value={`${
            unified.length > 0
              ? Math.round(
                  (unified.filter((p) => p.status === 'paid').length /
                    unified.length) *
                    100
                )
              : 0
          }%`}
          icon={TrendingUp}
          color="bg-ocean-100 text-ocean-700"
        />
        <StatCard
          label="Guide Bookings"
          value={String(
            appBookings.filter((b) => b.guideId && b.commission).length
          )}
          icon={Users}
          color="bg-pink-100 text-pink-700"
        />
        <StatCard
          label="Stay Bookings"
          value={String(
            appBookings.filter((b) => b.stayId && b.commission).length
          )}
          icon={Building2}
          color="bg-emerald-100 text-emerald-700"
        />
      </div>

      {/* ============ FILTERS ============ */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 space-y-3">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, reference, guest..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Status */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Status
            </label>
            <div className="flex gap-2">
              {(['all', 'paid', 'pending', 'failed'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`flex-1 px-2 py-2 rounded-xl text-xs font-semibold capitalize transition ${
                    filter === f
                      ? 'bg-savanna-600 text-white'
                      : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Source */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Source
            </label>
            <select
              value={sourceFilter}
              onChange={(e) =>
                setSourceFilter(e.target.value as 'all' | UnifiedPayment['source'])
              }
              className="w-full px-3 py-2 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            >
              <option value="all">All Sources</option>
              <option value="property-fee">Property Fees</option>
              <option value="guide-commission">Guide Commissions</option>
              <option value="stay-commission">Stay Commissions</option>
            </select>
          </div>
        </div>
      </div>

      {/* ============ PAYMENTS LIST ============ */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <DollarSign size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">
            No payments match this filter.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-savanna-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-savanna-900">
              Payments ({filtered.length})
            </h3>
            <span className="text-xs text-slate-500">
              Total: {formatMoney(filtered.reduce((s, p) => s + p.amount, 0), currency)}
            </span>
          </div>
          <div className="divide-y divide-savanna-100">
            {filtered.map((p) => {
              const meta = sourceMeta[p.source];
              const SourceIcon = meta.icon;
              const dt = new Date(p.timestamp);
              return (
                <div
                  key={p.id}
                  className="px-4 py-4 hover:bg-savanna-50 transition"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}
                    >
                      <SourceIcon size={18} />
                    </div>

                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-savanna-900">
                          {p.displayName}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-savanna-100 text-savanna-800">
                          {meta.label}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            p.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        {p.guideName && (
                          <div>
                            Guide: <strong>{p.guideName}</strong>
                          </div>
                        )}
                        {p.guestName && (
                          <div>
                            Guest: <strong>{p.guestName}</strong>
                          </div>
                        )}
                        {p.propertyName && (
                          <div>
                            Property: <strong>{p.propertyName}</strong>
                          </div>
                        )}
                        <div className="flex items-center gap-2 flex-wrap mt-1">
                          <span className="font-mono">{p.reference}</span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Calendar size={10} />
                            {dt.toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1 capitalize">
                            {p.method}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-3">
                      <div className="font-extrabold text-base text-savanna-900">
                        {formatMoney(p.amount, currency)}
                      </div>
                      {p.source === 'property-fee' && p.status === 'pending' && (
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => markPaid(p.id)}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                            title="Mark as paid"
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => markFailed(p.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                            title="Mark as failed"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  STAT CARD                                                          */
/* ================================================================== */

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string;
  icon: typeof DollarSign;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${color}`}
      >
        <Icon size={18} />
      </div>
      <div className="text-lg font-extrabold text-savanna-900 leading-tight">
        {value}
      </div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
      {sub && <div className="text-[10px] text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}