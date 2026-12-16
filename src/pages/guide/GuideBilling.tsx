import { useState, useMemo } from 'react';
import {
  Receipt, ArrowDownLeft, ArrowUpRight, Calendar, Search, Eye,
  X, FileText, CreditCard, Banknote, Smartphone, Building2,
  CheckCircle, Clock, XCircle, Wallet, TrendingUp, Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useGuideBilling } from '../../context/GuideBillingContext';
import { guides } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';
import { formatCommissionRate } from '../../lib/commission';
import type { GuideBillingEntry, PaymentMethod } from '../../types';
import GuidePage from './GuidePage';

const methods: { value: PaymentMethod; label: string; icon: typeof Banknote }[] = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'mpesa', label: 'M-Pesa', icon: Smartphone },
  { value: 'tigopesa', label: 'Tigo Pesa', icon: Smartphone },
  { value: 'airtel', label: 'Airtel Money', icon: Smartphone },
  { value: 'halopesa', label: 'Halo Pesa', icon: Smartphone },
  { value: 'bank', label: 'Bank Transfer', icon: Building2 },
  { value: 'card', label: 'Card', icon: CreditCard },
];

export default function GuideBilling() {
  const { user } = useAuth();
  const { currency } = useApp();
  const { myBilling, getYears } = useGuideBilling();

  const guide = guides.find((g) => g.name === user?.name) || guides[0];
  const allBilling = myBilling(guide.id);
  const years = getYears(guide.id);

  const [selectedYear, setSelectedYear] = useState<number>(
    years[0] ?? new Date().getFullYear()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [invoiceToView, setInvoiceToView] = useState<GuideBillingEntry | null>(
    null
  );

  const filtered = useMemo(() => {
    return allBilling
      .filter((b) => b.year === selectedYear)
      .filter(
        (b) =>
          !searchQuery ||
          b.touristName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [allBilling, selectedYear, searchQuery]);

  const yearBilling = allBilling.filter((b) => b.year === selectedYear);
  const totalGross = yearBilling.reduce((s, b) => s + b.grossAmount, 0);
  const totalCommission = yearBilling.reduce((s, b) => s + b.commission, 0);
  const totalNet = yearBilling.reduce((s, b) => s + b.netAmount, 0);

  return (
    <GuidePage
      title="Billing History"
      description="Your billing records with Tanzania Explorer"
      icon={Receipt}
    >
      <div className="space-y-5">
        {/* Year tabs */}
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

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total In"
            value={formatMoney(totalNet, currency)}
            icon={ArrowDownLeft}
            color="bg-emerald-100 text-emerald-700"
            sub={`${yearBilling.length} trips`}
          />
          <StatCard
            label="Commission Paid Out"
            value={formatMoney(totalCommission, currency)}
            icon={ArrowUpRight}
            color="bg-red-100 text-red-700"
            sub="To Tanzania Explorer"
          />
          <StatCard
            label="Gross Revenue"
            value={formatMoney(totalGross, currency)}
            icon={Wallet}
            color="bg-savanna-100 text-savanna-700"
            sub={`${selectedYear}`}
          />
          <StatCard
            label="Transactions"
            value={String(yearBilling.length)}
            icon={TrendingUp}
            color="bg-ocean-100 text-ocean-700"
            sub={`Year ${selectedYear}`}
          />
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by guest name or invoice..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 bg-white"
          />
        </div>

        {/* Transactions list */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <Receipt size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No billing records for {selectedYear}.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-savanna-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-savanna-900">
                Billing Records ({filtered.length})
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
                          <div className="font-semibold text-sm text-savanna-900">
                            {entry.description}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {entry.touristName} · {entry.touristEmail}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-base text-emerald-700">
                            +{formatMoney(entry.netAmount, currency)}
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-100 text-emerald-700">
                            Paid
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Date
                          </div>
                          <div className="text-slate-700 font-medium flex items-center gap-1 mt-0.5">
                            <Calendar size={11} /> {entry.date}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Gross
                          </div>
                          <div className="text-slate-700 font-semibold mt-0.5">
                            {formatMoney(entry.grossAmount, currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Commission
                          </div>
                          <div className="text-red-600 font-semibold mt-0.5">
                            −{formatMoney(entry.commission, currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            Invoice
                          </div>
                          <div className="text-slate-700 font-mono text-[11px] mt-0.5">
                            {entry.invoiceNumber}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => setInvoiceToView(entry)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs font-semibold hover:bg-savanna-100 transition"
                        >
                          <Eye size={13} /> View Invoice
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Invoice modal */}
      {invoiceToView && (
        <InvoiceModal
          entry={invoiceToView}
          currency={currency}
          onClose={() => setInvoiceToView(null)}
        />
      )}
    </GuidePage>
  );
}

/* ================================================================== */
/*  INVOICE MODAL                                                      */
/* ================================================================== */

function InvoiceModal({
  entry, currency, onClose,
}: {
  entry: GuideBillingEntry;
  currency: string;
  onClose: () => void;
}) {
  const MethodIcon =
    methods.find((m) => m.value === entry.method)?.icon ?? Banknote;
  const dt = new Date(entry.timestamp);

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="flex items-center gap-2">
            <FileText size={20} className="text-savanna-600" />
            <h2 className="font-extrabold text-base sm:text-lg text-savanna-900">
              Invoice {entry.invoiceNumber}
            </h2>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-savanna-50/50">
          <div className="bg-white rounded-2xl border border-savanna-200 p-5 sm:p-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 pb-5 border-b border-savanna-200">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white font-bold">
                    O
                  </div>
                  <span className="font-extrabold text-base text-savanna-900">
                    Oppulant<span className="text-ocean-600">Travellers</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500">Arusha, Tanzania</p>
                <p className="text-xs text-slate-500">
                  billing@oppulanttravellers.com
                </p>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">
                  Invoice Number
                </div>
                <div className="font-mono font-bold text-savanna-900">
                  {entry.invoiceNumber}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {dt.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            </div>

            {/* Direction banner */}
            <div className="mt-5 p-4 rounded-xl flex items-center gap-3 bg-emerald-50 border border-emerald-200">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-100 text-emerald-700">
                <ArrowDownLeft size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs uppercase font-bold tracking-wide text-slate-600">
                  Money In · Your Earnings
                </div>
                <div className="text-lg font-extrabold text-emerald-700">
                  +{formatMoney(entry.netAmount, currency)}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailRow
                label="Guide"
                value={<span className="font-bold">{entry.guideName}</span>}
              />
              <DetailRow
                label="Guest"
                value={
                  <div>
                    <div className="font-semibold">{entry.touristName}</div>
                    <div className="text-xs text-slate-500">
                      {entry.touristEmail}
                    </div>
                  </div>
                }
              />
              <DetailRow label="Trip Date" value={entry.date} />
              <DetailRow
                label="Method"
                value={
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <MethodIcon size={14} />
                    {entry.method}
                  </span>
                }
              />
              <DetailRow
                label="Reference"
                value={<span className="font-mono">{entry.reference}</span>}
              />
              <DetailRow
                label="Status"
                value={
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-100 text-emerald-700">
                    <CheckCircle size={11} /> {entry.status}
                  </span>
                }
              />
            </div>

            {/* Financial breakdown */}
            <div className="mt-6 bg-savanna-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Guest paid (gross)</span>
                <span className="font-semibold text-savanna-900">
                  {formatMoney(entry.grossAmount, currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">
                  Platform commission ({formatCommissionRate()})
                </span>
                <span className="font-semibold text-red-600">
                  −{formatMoney(entry.commission, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t-2 border-savanna-200 font-extrabold text-lg text-savanna-900">
                <span>Your earnings</span>
                <span className="text-emerald-700">
                  {formatMoney(entry.netAmount, currency)}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-savanna-100 text-center text-[11px] text-slate-400">
              Thank you for working with Oppulant Travellers.
              <br />
              Questions? Contact billing@oppulanttravellers.com
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Download size={16} /> Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">
        {label}
      </div>
      <div className="text-sm text-savanna-900 font-medium mt-0.5">{value}</div>
    </div>
  );
}

function StatCard({
  label, value, icon: Icon, color, sub,
}: {
  label: string;
  value: string;
  icon: typeof Receipt;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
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