/* ================================================================== */
/*  GUIDE PAYMENTS                                                     */
/*  All payments received from visitors                                */
/* ================================================================== */

import { useState, useMemo } from 'react';
import {
  DollarSign, TrendingUp, Wallet, ArrowDownLeft, ArrowUpRight,
  Calendar, Search, Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useGuideBilling } from '../../context/GuideBillingContext';
import { guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';
import GuidePage from './GuidePage';

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function GuidePayments() {
  const { user } = useAuth();
  const { currency } = useApp();
  const {
    myBilling,
    getTotalEarned,
    getTotalCommissionPaid,
    getYears,
  } = useGuideBilling();

  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const allBilling = myBilling(guide.id);
  const years = getYears(guide.id);

  const [selectedYear, setSelectedYear] = useState<number>(
    years[0] ?? new Date().getFullYear()
  );
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return allBilling
      .filter((b) => b.year === selectedYear)
      .filter(
        (b) =>
          !searchQuery ||
          b.touristName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.touristEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [allBilling, selectedYear, searchQuery]);

  const yearBilling = allBilling.filter((b) => b.year === selectedYear);
  const totalGross = yearBilling.reduce((s, b) => s + b.grossAmount, 0);
  const totalNet = yearBilling.reduce((s, b) => s + b.netAmount, 0);

  return (
    <GuidePage
      title="Payments"
      description="All payments received from your visitors"
      icon={DollarSign}
    >
      <div className="space-y-5">
        {/* ============ YEAR TABS ============ */}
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

        {/* ============ STATS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total Earnings"
            value={formatMoney(getTotalEarned(guide.id), currency)}
            icon={TrendingUp}
            color="bg-emerald-100 text-emerald-700"
            sub="All-time net"
          />
          <StatCard
            label="Commission Paid"
            value={formatMoney(getTotalCommissionPaid(guide.id), currency)}
            icon={ArrowUpRight}
            color="bg-red-100 text-red-700"
            sub="To Oppulant Travellers"
          />
          <StatCard
            label="Gross Revenue"
            value={formatMoney(totalGross, currency)}
            icon={DollarSign}
            color="bg-ocean-100 text-ocean-700"
            sub={`${yearBilling.length} transactions in ${selectedYear}`}
          />
          <StatCard
            label="Net This Year"
            value={formatMoney(totalNet, currency)}
            icon={Wallet}
            color="bg-savanna-100 text-savanna-700"
            sub="After commission"
          />
        </div>

        {/* ============ SEARCH ============ */}
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by guest name, email, or invoice..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 bg-white"
          />
        </div>

        {/* ============ PAYMENTS LIST ============ */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <DollarSign size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No payments for {selectedYear}.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-savanna-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-savanna-900">
                Payments ({filtered.length})
              </h3>
              <span className="text-xs text-slate-500">{selectedYear}</span>
            </div>
            <div className="divide-y divide-savanna-100">
              {filtered.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 hover:bg-savanna-50 transition"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <ArrowDownLeft size={18} />
                    </div>

                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-savanna-900 truncate">
                            {entry.touristName}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {entry.touristEmail}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-base text-emerald-700">
                            +{formatMoney(entry.netAmount, currency)}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Net earned
                          </div>
                        </div>
                      </div>

                      {/* Breakdown */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-[11px] sm:text-xs">
                        <div>
                          <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                            Date
                          </div>
                          <div className="text-slate-700 font-medium flex items-center gap-1 mt-0.5">
                            <Calendar size={11} /> {entry.date}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                            Gross
                          </div>
                          <div className="text-slate-700 font-semibold mt-0.5">
                            {formatMoney(entry.grossAmount, currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                            Commission
                          </div>
                          <div className="text-red-600 font-semibold mt-0.5">
                            −{formatMoney(entry.commission, currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                            Invoice
                          </div>
                          <div className="text-slate-700 font-mono text-[11px] mt-0.5">
                            {entry.invoiceNumber}
                          </div>
                        </div>
                      </div>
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
  icon: typeof Users;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}
      >
        <Icon size={20} />
      </div>
      <div className="text-lg sm:text-2xl font-extrabold text-savanna-900 leading-tight">
        {value}
      </div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
      {sub && <div className="text-[10px] text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}