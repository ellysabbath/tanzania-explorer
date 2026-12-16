import { DollarSign, CheckCircle, Clock, XCircle, Filter, Download } from 'lucide-react';
import { usePayments } from '../../context/PaymentContext';
import { useApp } from '../../context/AppContext';
import { useHost } from '../../context/HostContext';
import { formatMoney } from '../../lib/utils';
import { useState } from 'react';

export default function AdminPayments() {
  const { payments, updatePayment } = usePayments();
  const { properties } = useHost();
  const { currency } = useApp();
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending' | 'failed'>('all');

  const filtered = payments.filter((p) => filter === 'all' || p.status === filter);
  const totalPaid = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);

  const markPaid = (id: string) => {
    const pay = payments.find((p) => p.id === id);
    if (pay) updatePayment({ ...pay, status: 'paid', paidAt: new Date().toISOString() });
  };

  const markFailed = (id: string) => {
    const pay = payments.find((p) => p.id === id);
    if (pay) updatePayment({ ...pay, status: 'failed' });
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Total Payments</div>
          <div className="text-xl font-extrabold text-savanna-900">{payments.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Paid Amount</div>
          <div className="text-lg font-extrabold text-emerald-700">{formatMoney(totalPaid, currency)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Pending</div>
          <div className="text-lg font-extrabold text-amber-700">{formatMoney(totalPending, currency)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Success Rate</div>
          <div className="text-xl font-extrabold text-savanna-900">
            {payments.length > 0
              ? Math.round(
                  (payments.filter((p) => p.status === 'paid').length / payments.length) * 100
                )
              : 0}
            %
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={16} className="text-slate-500" />
        {(['all', 'paid', 'pending', 'failed'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
              filter === f
                ? 'bg-savanna-600 text-white'
                : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Payments list */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <DollarSign size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">No payments match this filter.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((pay) => {
            const prop = properties.find((p) => p.id === pay.propertyId);
            return (
              <div key={pay.id} className="bg-white rounded-2xl border border-savanna-200 p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      pay.status === 'paid'
                        ? 'bg-emerald-100 text-emerald-700'
                        : pay.status === 'pending'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {pay.status === 'paid' ? (
                      <CheckCircle size={18} />
                    ) : pay.status === 'pending' ? (
                      <Clock size={18} />
                    ) : (
                      <XCircle size={18} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-savanna-900">
                        {pay.receiptNumber}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-savanna-100 text-savanna-800">
                        {pay.method}
                      </span>
                      <span className="text-xs text-slate-500">· {pay.period}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {prop?.name ?? 'Unknown property'} · Ref: {pay.reference}
                    </div>
                    {pay.paidAt && (
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Paid {new Date(pay.paidAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-3">
                    <div className="font-extrabold text-base text-savanna-900">
                      {formatMoney(pay.amount, currency)}
                    </div>
                    {pay.status === 'pending' && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => markPaid(pay.id)}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                          title="Mark as paid"
                        >
                          <CheckCircle size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => markFailed(pay.id)}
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
      )}
    </div>
  );
}