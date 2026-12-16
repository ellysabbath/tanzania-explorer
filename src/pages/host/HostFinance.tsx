import { useState } from 'react';
import { Receipt } from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../lib/utils';

export default function HostFinance() {
  const { properties, bookings, workers } = useHost();
  const { currency } = useApp();
  const [period, setPeriod] = useState<'month' | 'year'>('month');

  const confirmedOrCompleted = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed'
  );

  const revenue = confirmedOrCompleted.reduce((s, b) => s + b.total, 0);
  const net = confirmedOrCompleted.reduce((s, b) => s + b.netEarning, 0);
  const commission = revenue - net;

  const costs = properties.reduce(
    (acc, p) => ({
      staff: acc.staff + p.monthlyCosts.staff,
      utilities: acc.utilities + p.monthlyCosts.utilities,
      maintenance: acc.maintenance + p.monthlyCosts.maintenance,
      supplies: acc.supplies + p.monthlyCosts.supplies,
      marketing: acc.marketing + p.monthlyCosts.marketing,
      other: acc.other + p.monthlyCosts.other,
    }),
    { staff: 0, utilities: 0, maintenance: 0, supplies: 0, marketing: 0, other: 0 }
  );

  const workerSalaries = workers
    .filter((w) => w.status === 'active')
    .reduce((s, w) => s + w.salary, 0);

  const totalCosts = Object.values(costs).reduce((a, b) => a + b, 0);
  const profit = net - totalCosts;
  const margin = net > 0 ? ((profit / net) * 100).toFixed(1) : '0.0';

  const costLabels: Record<keyof typeof costs, string> = {
    staff: 'Staff Salaries',
    utilities: 'Utilities (Water, Power)',
    maintenance: 'Maintenance',
    supplies: 'Food & Supplies',
    marketing: 'Marketing',
    other: 'Other',
  };

  return (
    <div className="space-y-6">
      {/* Period switch */}
      <div className="flex items-center gap-2">
        <span className="text-xs sm:text-sm font-semibold text-slate-600">View:</span>
        {(['month', 'year'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
              period === p
                ? 'bg-savanna-600 text-white'
                : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            {p === 'month' ? 'Monthly' : 'Yearly'}
          </button>
        ))}
      </div>

      {/* P&L Statement */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-4 flex items-center gap-2">
          <Receipt size={20} className="text-savanna-600" /> Profit & Loss Statement
        </h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-savanna-100">
            <span className="text-sm font-semibold text-savanna-900">Gross Revenue</span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-700">
              +{formatMoney(revenue, currency)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-savanna-100">
            <span className="text-sm text-slate-600">Platform Commission (10%)</span>
            <span className="text-sm font-semibold text-red-600">
              −{formatMoney(commission, currency)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 bg-savanna-50 rounded-lg px-3">
            <span className="text-sm font-bold text-savanna-900">Net Earnings</span>
            <span className="text-base font-extrabold text-savanna-900">
              {formatMoney(net, currency)}
            </span>
          </div>

          <div className="pt-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Operating Costs ({period === 'month' ? 'Monthly' : 'Yearly'})
            </div>
            <div className="space-y-2">
              {(Object.keys(costs) as Array<keyof typeof costs>).map((key) => (
                <div key={key} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{costLabels[key]}</span>
                  <span className="font-semibold text-red-600">
                    −{formatMoney(period === 'year' ? costs[key] * 12 : costs[key], currency)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-savanna-200 font-bold">
                <span className="text-savanna-900">Total Costs</span>
                <span className="text-red-700">
                  −{formatMoney(period === 'year' ? totalCosts * 12 : totalCosts, currency)}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`flex items-center justify-between py-3 px-4 rounded-xl mt-3 ${
              profit >= 0
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <span className="font-bold text-sm sm:text-base text-savanna-900">
              {profit >= 0 ? '💰 Net Profit' : '⚠️ Net Loss'}
            </span>
            <div className="text-right">
              <div
                className={`text-lg sm:text-2xl font-extrabold ${
                  profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {profit >= 0 ? '+' : '−'}
                {formatMoney(Math.abs(period === 'year' ? profit * 12 : profit), currency)}
              </div>
              <div className="text-xs text-slate-500">Margin: {margin}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Worker salaries summary */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">
          Staff Salary Summary
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-savanna-50 rounded-xl p-3">
            <div className="text-xs text-slate-500">Active workers</div>
            <div className="font-bold text-savanna-900">
              {workers.filter((w) => w.status === 'active').length}
            </div>
          </div>
          <div className="bg-savanna-50 rounded-xl p-3">
            <div className="text-xs text-slate-500">Monthly salaries</div>
            <div className="font-bold text-savanna-900">
              {formatMoney(workerSalaries, currency)}
            </div>
          </div>
          <div className="bg-savanna-50 rounded-xl p-3">
            <div className="text-xs text-slate-500">Yearly salaries</div>
            <div className="font-bold text-savanna-900">
              {formatMoney(workerSalaries * 12, currency)}
            </div>
          </div>
          <div className="bg-savanna-50 rounded-xl p-3">
            <div className="text-xs text-slate-500">Avg salary</div>
            <div className="font-bold text-savanna-900">
              {formatMoney(
                workers.length > 0
                  ? workerSalaries / workers.filter((w) => w.status === 'active').length
                  : 0,
                currency
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Per-property breakdown */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-4">
          Cost Breakdown by Property
        </h2>
        <div className="space-y-3">
          {properties.map((p) => {
            const propCost =
              p.monthlyCosts.staff +
              p.monthlyCosts.utilities +
              p.monthlyCosts.maintenance +
              p.monthlyCosts.supplies +
              p.monthlyCosts.marketing +
              p.monthlyCosts.other;
            const propRev = confirmedOrCompleted
              .filter((b) => b.propertyId === p.id)
              .reduce((s, b) => s + b.netEarning, 0);
            const propProfit = propRev - propCost;

            return (
              <div key={p.id} className="border border-savanna-100 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-sm text-savanna-900">
                    {p.name}
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      propProfit >= 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {propProfit >= 0 ? '+' : '−'}
                    {formatMoney(Math.abs(propProfit), currency)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-emerald-50 rounded-lg p-2">
                    <div className="text-slate-500">Revenue</div>
                    <div className="font-bold text-emerald-700">
                      {formatMoney(propRev, currency)}
                    </div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-2">
                    <div className="text-slate-500">Costs</div>
                    <div className="font-bold text-red-700">
                      {formatMoney(propCost, currency)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}