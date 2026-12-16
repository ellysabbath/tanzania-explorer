/* ================================================================== */
/*  TOURIST BILLING HISTORY                                            */
/*  Filter, search, preview & download invoices                        */
/* ================================================================== */

import { useState, useMemo } from 'react';
import {
  Receipt, ArrowDownLeft, ArrowUpRight, Calendar, Search, Eye,
  Download, X, FileText, CreditCard, Banknote, Smartphone, Building2,
  CheckCircle, Clock, XCircle, Wallet, TrendingUp, Printer,
  User as UserIcon,
} from 'lucide-react';
import { useTouristPayments } from '../../context/TouristPaymentContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../lib/utils';
import type { TouristTransaction, PaymentMethod } from '../../types';
import TouristPage from './TouristPage';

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

const typeLabels: Record<TouristTransaction['type'], string> = {
  topup: 'Top-Up',
  booking: 'Booking',
  refund: 'Refund',
  fee: 'Fee',
};

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function TouristBillingHistory() {
  const { myTransactions, getYears } = useTouristPayments();
  const { user } = useAuth();
  const { currency } = useApp();

  const years = getYears();
  const [selectedYear, setSelectedYear] = useState<number>(
    years[0] ?? new Date().getFullYear()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'in' | 'out'>(
    'all'
  );
  const [typeFilter, setTypeFilter] = useState<
    'all' | TouristTransaction['type']
  >('all');
  const [invoiceToView, setInvoiceToView] =
    useState<TouristTransaction | null>(null);

  const userName = user?.name ?? 'Guest';
  const userEmail = user?.email ?? '';

  const filtered = useMemo(() => {
    return myTransactions
      .filter((t) => t.year === selectedYear)
      .filter(
        (t) => directionFilter === 'all' || t.direction === directionFilter
      )
      .filter((t) => typeFilter === 'all' || t.type === typeFilter)
      .filter(
        (t) =>
          !searchQuery ||
          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [myTransactions, selectedYear, directionFilter, typeFilter, searchQuery]);

  const yearBilling = myTransactions.filter((t) => t.year === selectedYear);
  const totalIn = yearBilling
    .filter((t) => t.direction === 'in' && t.status === 'paid')
    .reduce((s, t) => s + t.amount, 0);
  const totalOut = yearBilling
    .filter((t) => t.direction === 'out' && t.status === 'paid')
    .reduce((s, t) => s + t.amount, 0);
  const netYear = totalIn - totalOut;

  const filteredIn = filtered
    .filter((t) => t.direction === 'in' && t.status === 'paid')
    .reduce((s, t) => s + t.amount, 0);
  const filteredOut = filtered
    .filter((t) => t.direction === 'out' && t.status === 'paid')
    .reduce((s, t) => s + t.amount, 0);

  /* ---- download a single transaction as text ---- */
  const downloadInvoice = (tx: TouristTransaction) => {
    const content = buildInvoiceText(tx, currency, userName, userEmail);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tx.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <TouristPage
      title="Billing History"
      description="View all your payments, top-ups, and invoices"
      icon={Receipt}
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

        {/* ============ SUMMARY CARDS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Total In"
            value={formatMoney(totalIn, currency)}
            icon={ArrowDownLeft}
            color="bg-emerald-100 text-emerald-700"
            sub={`${
              yearBilling.filter((t) => t.direction === 'in').length
            } transactions`}
          />
          <StatCard
            label="Total Out"
            value={formatMoney(totalOut, currency)}
            icon={ArrowUpRight}
            color="bg-red-100 text-red-700"
            sub={`${
              yearBilling.filter((t) => t.direction === 'out').length
            } transactions`}
          />
          <StatCard
            label="Net Balance"
            value={formatMoney(netYear, currency)}
            icon={TrendingUp}
            color={
              netYear >= 0
                ? 'bg-ocean-100 text-ocean-700'
                : 'bg-amber-100 text-amber-700'
            }
            sub={netYear >= 0 ? 'Positive' : 'Negative'}
          />
          <StatCard
            label="Transactions"
            value={String(yearBilling.length)}
            icon={Wallet}
            color="bg-savanna-100 text-savanna-700"
            sub={`Year ${selectedYear}`}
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
              placeholder="Search by description, reference, invoice..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Direction
              </label>
              <div className="flex gap-2">
                {(['all', 'in', 'out'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDirectionFilter(d)}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold capitalize transition ${
                      directionFilter === d
                        ? 'bg-savanna-600 text-white'
                        : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
                    }`}
                  >
                    {d === 'all'
                      ? 'All'
                      : d === 'in'
                      ? 'Money In'
                      : 'Money Out'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(
                    e.target.value as 'all' | TouristTransaction['type']
                  )
                }
                className="w-full px-3 py-2 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                <option value="all">All Types</option>
                <option value="topup">Top-ups</option>
                <option value="booking">Bookings</option>
                <option value="refund">Refunds</option>
                <option value="fee">Fees</option>
              </select>
            </div>
          </div>

          {/* Filtered summary */}
          {(directionFilter !== 'all' ||
            typeFilter !== 'all' ||
            searchQuery) && (
            <div className="pt-3 border-t border-savanna-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                <strong className="text-savanna-900">{filtered.length}</strong>{' '}
                transaction{filtered.length === 1 ? '' : 's'}
              </span>
              <span>
                In:{' '}
                <strong className="text-emerald-700">
                  +{formatMoney(filteredIn, currency)}
                </strong>
              </span>
              <span>
                Out:{' '}
                <strong className="text-red-700">
                  −{formatMoney(filteredOut, currency)}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* ============ TRANSACTIONS ============ */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <Receipt size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No transactions found for {selectedYear}.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-savanna-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-savanna-900">
                Transactions ({filtered.length})
              </h3>
              <span className="text-xs text-slate-500">{selectedYear}</span>
            </div>
            <div className="divide-y divide-savanna-100">
              {filtered.map((tx) => (
                <BillingRow
                  key={tx.id}
                  tx={tx}
                  currency={currency}
                  userName={userName}
                  onViewInvoice={() => setInvoiceToView(tx)}
                  onDownload={() => downloadInvoice(tx)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ============ INVOICE MODAL ============ */}
      {invoiceToView && (
        <InvoiceModal
          tx={invoiceToView}
          currency={currency}
          userName={userName}
          userEmail={userEmail}
          onClose={() => setInvoiceToView(null)}
          onDownload={() => downloadInvoice(invoiceToView)}
        />
      )}
    </TouristPage>
  );
}

/* ================================================================== */
/*  BILLING ROW                                                        */
/* ================================================================== */

function BillingRow({
  tx,
  currency,
  userName,
  onViewInvoice,
  onDownload,
}: {
  tx: TouristTransaction;
  currency: string;
  userName: string;
  onViewInvoice: () => void;
  onDownload: () => void;
}) {
  const isIn = tx.direction === 'in';
  const MethodIcon =
    methods.find((m) => m.value === tx.method)?.icon ?? Banknote;

  const dt = new Date(tx.timestamp);
  const dateStr = dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const timeStr = dt.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="px-4 py-4 hover:bg-savanna-50 transition">
      <div className="flex flex-col sm:flex-row items-start gap-3">
        {/* Direction icon */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isIn ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isIn ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
        </div>

        <div className="flex-1 min-w-0 w-full">
          {/* Top row */}
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <div className="font-semibold text-sm text-savanna-900 flex items-center gap-1.5 flex-wrap">
                {tx.description}
                <span className="text-[10px] bg-savanna-100 text-savanna-800 px-1.5 py-0.5 rounded-full">
                  {typeLabels[tx.type]}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <UserIcon size={11} className="text-slate-400" />
                <span className="font-medium text-savanna-800">{userName}</span>
                <span className="text-slate-300">·</span>
                <span>
                  {isIn ? 'Received by' : 'Paid by'}{' '}
                  <span className="font-medium text-savanna-800">
                    {userName}
                  </span>
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div
                className={`font-bold text-base ${
                  isIn ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {isIn ? '+' : '−'}
                {formatMoney(tx.amount, currency)}
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  tx.status === 'paid'
                    ? 'bg-emerald-100 text-emerald-700'
                    : tx.status === 'pending'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {tx.status}
              </span>
            </div>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-[11px] sm:text-xs">
            <div>
              <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                Date
              </div>
              <div className="text-slate-700 font-medium flex items-center gap-1 mt-0.5">
                <Calendar size={11} /> {dateStr}
              </div>
              <div className="text-slate-500 text-[10px]">{timeStr}</div>
            </div>
            <div>
              <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                Method
              </div>
              <div className="text-slate-700 font-medium flex items-center gap-1 mt-0.5 capitalize">
                <MethodIcon size={11} /> {tx.method}
              </div>
            </div>
            <div>
              <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                Reference
              </div>
              <div className="text-slate-700 font-mono text-[11px] mt-0.5 truncate">
                {tx.reference}
              </div>
            </div>
            <div>
              <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                Invoice
              </div>
              <div className="text-slate-700 font-mono text-[11px] mt-0.5">
                {tx.invoiceNumber}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-3 flex-wrap">
            <button
              type="button"
              onClick={onViewInvoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs font-semibold hover:bg-savanna-100 transition"
            >
              <Eye size={13} /> Preview Invoice
            </button>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-savanna-200 text-savanna-800 text-xs font-semibold hover:bg-savanna-50 transition"
            >
              <Download size={13} /> Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  INVOICE MODAL                                                      */
/* ================================================================== */

function InvoiceModal({
  tx,
  currency,
  userName,
  userEmail,
  onClose,
  onDownload,
}: {
  tx: TouristTransaction;
  currency: string;
  userName: string;
  userEmail: string;
  onClose: () => void;
  onDownload: () => void;
}) {
  const isIn = tx.direction === 'in';
  const MethodIcon =
    methods.find((m) => m.value === tx.method)?.icon ?? Banknote;
  const dt = new Date(tx.timestamp);

  /* print-to-PDF */
  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return;
    printWindow.document.write(
      buildInvoiceHtml(tx, currency, userName, userEmail)
    );
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 300);
  };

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
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={20} className="text-savanna-600 shrink-0" />
            <h2 className="font-extrabold text-base sm:text-lg text-savanna-900 truncate">
              Invoice {tx.invoiceNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-savanna-50/50">
          <div className="bg-white rounded-2xl border border-savanna-200 p-5 sm:p-8">
            {/* ============ INVOICE HEADER ============ */}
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
                  {tx.invoiceNumber}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {dt.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="text-xs text-slate-500">
                  {dt.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>

            {/* ============ BILL TO / FROM ============ */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-savanna-50 rounded-xl p-4">
                <div className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mb-1">
                  {isIn ? 'Received By' : 'Paid By'}
                </div>
                <div className="font-bold text-savanna-900 text-sm">
                  {userName}
                </div>
                <div className="text-xs text-slate-500">{userEmail}</div>
                <div className="text-xs text-slate-500">
                  Oppulant Travellers account
                </div>
              </div>
              <div className="bg-savanna-50 rounded-xl p-4">
                <div className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mb-1">
                  {isIn ? 'Received From' : 'Paid To'}
                </div>
                <div className="font-bold text-savanna-900 text-sm">
                  Oppulant Travellers
                </div>
                <div className="text-xs text-slate-500">Arusha, Tanzania</div>
                <div className="text-xs text-slate-500">
                  billing@oppulanttravellers.com
                </div>
              </div>
            </div>

            {/* ============ DIRECTION BANNER ============ */}
            <div
              className={`mt-5 p-4 rounded-xl flex items-center gap-3 ${
                isIn
                  ? 'bg-emerald-50 border border-emerald-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isIn
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {isIn ? (
                  <ArrowDownLeft size={20} />
                ) : (
                  <ArrowUpRight size={20} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs uppercase font-bold tracking-wide text-slate-600">
                  {isIn ? 'Money In · Received' : 'Money Out · Paid'}
                </div>
                <div
                  className={`text-lg font-extrabold ${
                    isIn ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {isIn ? '+' : '−'}
                  {formatMoney(tx.amount, currency)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">
                  Direction
                </div>
                <div
                  className={`text-xs font-bold uppercase ${
                    isIn ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {isIn ? 'IN' : 'OUT'}
                </div>
              </div>
            </div>

            {/* ============ DETAILS ============ */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailRow label="Description" value={tx.description} />
              <DetailRow label="Type" value={typeLabels[tx.type]} />
              <DetailRow
                label="Method"
                value={
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <MethodIcon size={14} />
                    {tx.method}
                  </span>
                }
              />
              <DetailRow
                label="Reference"
                value={<span className="font-mono">{tx.reference}</span>}
              />
              <DetailRow
                label="Status"
                value={
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      tx.status === 'paid'
                        ? 'bg-emerald-100 text-emerald-700'
                        : tx.status === 'pending'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {tx.status === 'paid' && <CheckCircle size={11} />}
                    {tx.status === 'pending' && <Clock size={11} />}
                    {tx.status === 'failed' && <XCircle size={11} />}
                    {tx.status}
                  </span>
                }
              />
              <DetailRow
                label="Timestamp"
                value={
                  <span className="text-xs">
                    {dt.toLocaleString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                }
              />
              {tx.notes && <DetailRow label="Notes" value={tx.notes} />}
            </div>

            {/* ============ TOTAL ============ */}
            <div className="mt-6 pt-5 border-t-2 border-savanna-200 flex items-center justify-between">
              <span className="font-bold text-sm sm:text-base text-savanna-900">
                Total {isIn ? 'Received' : 'Paid'}
              </span>
              <span
                className={`font-extrabold text-xl sm:text-2xl ${
                  isIn ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {isIn ? '+' : '−'}
                {formatMoney(tx.amount, currency)}
              </span>
            </div>

            <div className="mt-6 pt-4 border-t border-savanna-100 text-center text-[11px] text-slate-400">
              Thank you for using Oppulant Travellers.
              <br />
              Questions? Contact billing@oppulanttravellers.com
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={onDownload}
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Download size={16} /> Download .txt
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-600 text-white text-sm font-semibold hover:bg-ocean-700 transition"
          >
            <Printer size={16} /> Download PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-w-[100px] px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  SMALL HELPERS                                                      */
/* ================================================================== */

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

function buildInvoiceText(
  tx: TouristTransaction,
  currency: string,
  userName: string,
  userEmail: string
): string {
  const isIn = tx.direction === 'in';
  const dt = new Date(tx.timestamp);
  return `OPPULANT TRAVELLERS — INVOICE
================================

Invoice: ${tx.invoiceNumber}
Date: ${dt.toLocaleString()}
Status: ${tx.status.toUpperCase()}

CUSTOMER
--------
Name:  ${userName}
Email: ${userEmail}

BILLING
-------
Direction: ${isIn ? 'MONEY IN · RECEIVED' : 'MONEY OUT · PAID'}
Type:      ${typeLabels[tx.type]}
Description: ${tx.description}
Method:    ${tx.method.toUpperCase()}
Reference: ${tx.reference}

TOTAL ${isIn ? 'RECEIVED' : 'PAID'}: ${isIn ? '+' : '-'}${formatMoney(
    tx.amount,
    currency
  )}

Thank you for using Oppulant Travellers.
Questions? billing@oppulanttravellers.com
`;
}

function buildInvoiceHtml(
  tx: TouristTransaction,
  currency: string,
  userName: string,
  userEmail: string
): string {
  const isIn = tx.direction === 'in';
  const dt = new Date(tx.timestamp);
  const color = isIn ? '#059669' : '#dc2626';
  const bgColor = isIn ? '#ecfdf5' : '#fef2f2';

  return `<!DOCTYPE html>
<html>
<head>
  <title>Invoice ${tx.invoiceNumber}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, system-ui, sans-serif; padding: 40px; color: #1f2937; }
    .container { max-width: 700px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
    .logo { font-size: 20px; font-weight: 800; color: #6a361a; }
    .logo span { color: #0e7490; }
    .sub { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .meta { text-align: right; }
    .meta-label { font-size: 10px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em; }
    .meta-value { font-family: monospace; font-weight: 700; font-size: 14px; margin-top: 2px; }
    .section { margin-top: 24px; }
    .section-label { font-size: 10px; text-transform: uppercase; color: #6b7280; font-weight: 600; letter-spacing: 0.05em; margin-bottom: 8px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .card { background: #f9fafb; border-radius: 8px; padding: 14px; }
    .card-label { font-size: 10px; text-transform: uppercase; color: #6b7280; font-weight: 600; }
    .card-name { font-weight: 700; font-size: 14px; margin-top: 4px; color: #111827; }
    .card-detail { font-size: 12px; color: #6b7280; margin-top: 2px; }
    .banner { background: ${bgColor}; border: 1px solid ${color}33; border-radius: 10px; padding: 16px; margin-top: 20px; }
    .banner-label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #374151; letter-spacing: 0.05em; }
    .banner-amount { font-size: 24px; font-weight: 800; color: ${color}; margin-top: 4px; }
    .details { margin-top: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .detail-label { font-size: 10px; text-transform: uppercase; color: #6b7280; font-weight: 600; letter-spacing: 0.05em; }
    .detail-value { font-size: 14px; color: #111827; font-weight: 500; margin-top: 2px; }
    .total { margin-top: 24px; padding-top: 20px; border-top: 2px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
    .total-label { font-size: 15px; font-weight: 700; color: #111827; }
    .total-amount { font-size: 28px; font-weight: 800; color: ${color}; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 11px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="logo">Oppulant<span>Travellers</span></div>
        <div class="sub">Arusha, Tanzania</div>
        <div class="sub">billing@oppulanttravellers.com</div>
      </div>
      <div class="meta">
        <div class="meta-label">Invoice Number</div>
        <div class="meta-value">${tx.invoiceNumber}</div>
        <div class="sub">${dt.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}</div>
        <div class="sub">${dt.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })}</div>
      </div>
    </div>

    <div class="section">
      <div class="grid">
        <div class="card">
          <div class="card-label">${isIn ? 'Received By' : 'Paid By'}</div>
          <div class="card-name">${userName}</div>
          <div class="card-detail">${userEmail}</div>
        </div>
        <div class="card">
          <div class="card-label">${isIn ? 'Received From' : 'Paid To'}</div>
          <div class="card-name">Oppulant Travellers</div>
          <div class="card-detail">Arusha, Tanzania</div>
        </div>
      </div>
    </div>

    <div class="banner">
      <div class="banner-label">${
        isIn ? 'MONEY IN — AMOUNT RECEIVED' : 'MONEY OUT — AMOUNT PAID'
      }</div>
      <div class="banner-amount">${
        isIn ? '+' : '−'
      }${formatMoney(tx.amount, currency)}</div>
    </div>

    <div class="details">
      <div>
        <div class="detail-label">Description</div>
        <div class="detail-value">${tx.description}</div>
      </div>
      <div>
        <div class="detail-label">Type</div>
        <div class="detail-value">${typeLabels[tx.type]}</div>
      </div>
      <div>
        <div class="detail-label">Method</div>
        <div class="detail-value">${tx.method.toUpperCase()}</div>
      </div>
      <div>
        <div class="detail-label">Reference</div>
        <div class="detail-value">${tx.reference}</div>
      </div>
      <div>
        <div class="detail-label">Status</div>
        <div class="detail-value">${tx.status.toUpperCase()}</div>
      </div>
      <div>
        <div class="detail-label">Timestamp</div>
        <div class="detail-value">${dt.toLocaleString()}</div>
      </div>
    </div>

    <div class="total">
      <div class="total-label">Total ${isIn ? 'Received' : 'Paid'}</div>
      <div class="total-amount">${
        isIn ? '+' : '−'
      }${formatMoney(tx.amount, currency)}</div>
    </div>

    <div class="footer">
      Thank you for using Oppulant Travellers.<br />
      Questions? billing@oppulanttravellers.com
    </div>
  </div>
</body>
</html>`;
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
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