/* ================================================================== */
/*  GUIDE EARNINGS PER TRIP                                            */
/*  Detailed breakdown of earnings per booking                         */
/* ================================================================== */

import { useState, useMemo } from 'react';
import {
  TrendingUp, Calendar, Users, DollarSign, Receipt, ChevronDown,
  ChevronUp, Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useGuideBilling } from '../../context/GuideBillingContext';
import { guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';
import { formatCommissionRate } from '../../lib/commission';
import GuidePage from './GuidePage';

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function GuideEarnings() {
  const { user } = useAuth();
  const { currency } = useApp();
  const { myBilling } = useGuideBilling();

  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const allBilling = myBilling(guide.id);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totals = useMemo(
    () => ({
      gross: allBilling.reduce((s, b) => s + b.grossAmount, 0),
      commission: allBilling.reduce((s, b) => s + b.commission, 0),
      net: allBilling.reduce((s, b) => s + b.netAmount, 0),
      count: allBilling.length,
    }),
    [allBilling]
  );

  return (
    <GuidePage
      title="Earnings per Trip"
      description="Detailed breakdown of your earnings per booking"
      icon={TrendingUp}
    >
      <div className="space-y-5">
        {/* ============ TOTALS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total Gross"
            value={formatMoney(totals.gross, currency)}
            icon={DollarSign}
            color="bg-savanna-100 text-savanna-700"
            sub={`${totals.count} trips`}
          />
          <StatCard
            label="Commission Paid"
            value={formatMoney(totals.commission, currency)}
            icon={Receipt}
            color="bg-red-100 text-red-700"
            sub={formatCommissionRate()}
          />
          <StatCard
            label="Total Net Earnings"
            value={formatMoney(totals.net, currency)}
            icon={TrendingUp}
            color="bg-emerald-100 text-emerald-700"
            sub="After commission"
          />
          <StatCard
            label="Avg per Trip"
            value={formatMoney(
              totals.count > 0 ? totals.net / totals.count : 0,
              currency
            )}
            icon={Users}
            color="bg-ocean-100 text-ocean-700"
            sub="Net average"
          />
        </div>

        {/* ============ TRIPS LIST ============ */}
        {allBilling.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <TrendingUp size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No earnings yet. Complete trips to see earnings per trip.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {allBilling.map((entry) => {
              const isExpanded = expandedId === entry.id;
              const dt = new Date(entry.timestamp);

              return (
                <div
                  key={entry.id}
                  className="bg-white rounded-2xl border border-savanna-200 overflow-hidden"
                >
                  {/* Header */}
                  <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold shrink-0">
                      <DollarSign size={20} />
                    </div>

                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-savanna-900 truncate">
                            {entry.touristName}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Calendar size={11} /> {entry.date}
                            </span>
                            <span className="font-mono">
                              {entry.invoiceNumber}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-extrabold text-base text-emerald-700">
                            +{formatMoney(entry.netAmount, currency)}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            net earnings
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : entry.id)
                      }
                      className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-600 shrink-0"
                      aria-label="Toggle details"
                    >
                      {isExpanded ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>

                  {/* Expanded breakdown */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-savanna-100 space-y-3">
                      {/* Breakdown table */}
                      <div className="bg-savanna-50 rounded-xl p-3 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Guest paid</span>
                          <span className="font-semibold text-savanna-900">
                            {formatMoney(entry.grossAmount, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600 flex items-center gap-1">
                            <Info size={11} /> Platform commission (
                            {formatCommissionRate()})
                          </span>
                          <span className="font-semibold text-red-600">
                            −{formatMoney(entry.commission, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-savanna-200 font-bold text-savanna-900">
                          <span>Your earnings</span>
                          <span className="text-emerald-700">
                            {formatMoney(entry.netAmount, currency)}
                          </span>
                        </div>
                      </div>

                      {/* Meta grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Invoice
                          </div>
                          <div className="text-slate-700 font-mono text-[11px] mt-0.5">
                            {entry.invoiceNumber}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Reference
                          </div>
                          <div className="text-slate-700 font-mono text-[11px] mt-0.5">
                            {entry.reference}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Method
                          </div>
                          <div className="text-slate-700 capitalize text-[11px] mt-0.5">
                            {entry.method}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Date
                          </div>
                          <div className="text-slate-700 text-[11px] mt-0.5">
                            {dt.toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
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
  icon: typeof TrendingUp;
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