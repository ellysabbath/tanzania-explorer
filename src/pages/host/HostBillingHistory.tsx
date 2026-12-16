/* ================================================================== */
/*  HOST BILLING HISTORY                                               */
/*  Invoices, payment directions, top-ups                              */
/* ================================================================== */

import { useState, useMemo } from 'react';
import {
  Receipt, DollarSign, ArrowDownLeft, ArrowUpRight, Calendar,
  Search, Eye, Download, X, FileText, CreditCard, Banknote,
  Smartphone, Building2, CheckCircle, Clock, XCircle, Filter,
  TrendingUp, Wallet, Plus,
} from 'lucide-react';
import { usePayments } from '../../context/PaymentContext';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { formatMoney, uid } from '../../lib/utils';
import type { BillingEntry, PaymentMethod } from '../../types';
import HostPage from './HostPage';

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

export default function HostBillingHistory() {
  const { billing, getBillingYears } = usePayments();
  const { properties } = useHost();
  const { currency } = useApp();

  const years = getBillingYears();
  const [selectedYear, setSelectedYear] = useState<number>(
    years[0] ?? new Date().getFullYear()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'in' | 'out'>(
    'all'
  );
  const [invoiceToView, setInvoiceToView] = useState<BillingEntry | null>(null);
  const [showTopUp, setShowTopUp] = useState(false);

  const filtered = useMemo(() => {
    return billing
      .filter((b) => b.year === selectedYear)
      .filter((b) => directionFilter === 'all' || b.direction === directionFilter)
      .filter(
        (b) =>
          !searchQuery ||
          b.forWhat.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [billing, selectedYear, directionFilter, searchQuery]);

  const yearBilling = billing.filter((b) => b.year === selectedYear);
  const totalIn = yearBilling
    .filter((b) => b.direction === 'in' && b.status === 'paid')
    .reduce((s, b) => s + b.amount, 0);
  const totalOut = yearBilling
    .filter((b) => b.direction === 'out' && b.status === 'paid')
    .reduce((s, b) => s + b.amount, 0);
  const netYear = totalIn - totalOut;

  return (
    <HostPage
      title="Billing History"
      description="View invoices, payment directions, and manage top-ups"
      icon={Receipt}
    >
      <div className="space-y-5">
        {/* ============ YEAR TABS + TOP-UP BUTTON ============ */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {years.length === 0 ? (
              <span className="text-sm text-slate-500">
                No billing records yet
              </span>
            ) : (
              years.map((y) => (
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
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowTopUp(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition shrink-0 self-start sm:self-auto"
          >
            <Plus size={16} /> Top Up
          </button>
        </div>

        {/* ============ SUMMARY CARDS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Total In"
            value={formatMoney(totalIn, currency)}
            icon={ArrowDownLeft}
            color="bg-emerald-100 text-emerald-700"
            sub={`${
              yearBilling.filter((b) => b.direction === 'in').length
            } payouts`}
          />
          <StatCard
            label="Total Out"
            value={formatMoney(totalOut, currency)}
            icon={ArrowUpRight}
            color="bg-red-100 text-red-700"
            sub={`${
              yearBilling.filter((b) => b.direction === 'out').length
            } payments`}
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

          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-slate-500" />
            {(['all', 'in', 'out'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDirectionFilter(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  directionFilter === d
                    ? 'bg-savanna-600 text-white'
                    : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
                }`}
              >
                {d === 'all' ? 'All' : d === 'in' ? 'Money In' : 'Money Out'}
              </button>
            ))}
          </div>
        </div>

        {/* ============ TRANSACTIONS LIST ============ */}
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
              {filtered.map((entry) => (
                <BillingRow
                  key={entry.id}
                  entry={entry}
                  currency={currency}
                  propertyName={
                    entry.propertyId
                      ? properties.find((p) => p.id === entry.propertyId)?.name
                      : undefined
                  }
                  onViewInvoice={() => setInvoiceToView(entry)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ============ INVOICE MODAL ============ */}
      {invoiceToView && (
        <InvoiceModal
          entry={invoiceToView}
          currency={currency}
          propertyName={
            invoiceToView.propertyId
              ? properties.find((p) => p.id === invoiceToView.propertyId)?.name
              : undefined
          }
          onClose={() => setInvoiceToView(null)}
        />
      )}

      {/* ============ TOP-UP MODAL ============ */}
      {showTopUp && (
        <TopUpModal
          onClose={() => setShowTopUp(false)}
          onSuccess={() => setShowTopUp(false)}
        />
      )}
    </HostPage>
  );
}

/* ================================================================== */
/*  BILLING ROW                                                        */
/* ================================================================== */

function BillingRow({
  entry,
  currency,
  propertyName,
  onViewInvoice,
}: {
  entry: BillingEntry;
  currency: string;
  propertyName?: string;
  onViewInvoice: () => void;
}) {
  const isIn = entry.direction === 'in';
  const MethodIcon =
    methods.find((m) => m.value === entry.method)?.icon ?? Banknote;

  const dt = new Date(entry.timestamp);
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

        {/* Main info */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <div className="font-semibold text-sm text-savanna-900 flex items-center gap-1.5 flex-wrap">
                {entry.forWhat}
                {propertyName && (
                  <span className="text-[10px] bg-savanna-100 text-savanna-800 px-1.5 py-0.5 rounded-full">
                    {propertyName}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span className="font-semibold">From:</span> {entry.from}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div
                className={`font-bold text-base ${
                  isIn ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {isIn ? '+' : '−'}
                {formatMoney(entry.amount, currency)}
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  entry.status === 'paid'
                    ? 'bg-emerald-100 text-emerald-700'
                    : entry.status === 'pending'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {entry.status}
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
                <Calendar size={11} />
                {dateStr}
              </div>
              <div className="text-slate-500 text-[10px]">{timeStr}</div>
            </div>
            <div>
              <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                Method
              </div>
              <div className="text-slate-700 font-medium flex items-center gap-1 mt-0.5 capitalize">
                <MethodIcon size={11} />
                {entry.method}
              </div>
            </div>
            <div>
              <div className="text-slate-400 uppercase tracking-wide text-[10px] font-semibold">
                Reference
              </div>
              <div className="text-slate-700 font-mono text-[11px] mt-0.5 truncate">
                {entry.reference}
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

          {/* Actions */}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={onViewInvoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs font-semibold hover:bg-savanna-100 transition"
            >
              <Eye size={13} /> View Invoice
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
  entry,
  currency,
  propertyName,
  onClose,
}: {
  entry: BillingEntry;
  currency: string;
  propertyName?: string;
  onClose: () => void;
}) {
  const isIn = entry.direction === 'in';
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
            <h2 className="font-extrabold text-lg text-savanna-900">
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
            {/* Invoice header */}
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
                <div className="text-xs text-slate-500">
                  {dt.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>

            {/* Direction banner */}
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
                  {isIn ? 'Money In · You Received' : 'Money Out · You Paid'}
                </div>
                <div
                  className={`text-lg font-extrabold ${
                    isIn ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {isIn ? '+' : '−'}
                  {formatMoney(entry.amount, currency)}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailRow label="For" value={entry.forWhat} />
              <DetailRow label="From" value={entry.from} />
              {propertyName && (
                <DetailRow label="Property" value={propertyName} />
              )}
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
              <DetailRow label="Segment" value={entry.segment ?? '—'} />
              <DetailRow
                label="Status"
                value={
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      entry.status === 'paid'
                        ? 'bg-emerald-100 text-emerald-700'
                        : entry.status === 'pending'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {entry.status === 'paid' && <CheckCircle size={11} />}
                    {entry.status === 'pending' && <Clock size={11} />}
                    {entry.status === 'failed' && <XCircle size={11} />}
                    {entry.status}
                  </span>
                }
              />
            </div>

            {/* Total row */}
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
                {formatMoney(entry.amount, currency)}
              </span>
            </div>

            {/* Notes */}
            {entry.notes && (
              <div className="mt-4 bg-savanna-50 rounded-xl p-3 text-xs text-slate-600">
                <div className="font-semibold text-savanna-900 mb-1">
                  Notes
                </div>
                {entry.notes}
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-savanna-100 text-center text-[11px] text-slate-400">
              Thank you for working with Oppulant Travellers.
              <br />
              Questions? Contact billing@oppulanttravellers.com
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="flex gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              const content = buildInvoiceText(entry, currency, propertyName);
              const blob = new Blob([content], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${entry.invoiceNumber}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Download size={16} /> Download Invoice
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

function buildInvoiceText(
  entry: BillingEntry,
  currency: string,
  propertyName?: string
): string {
  const isIn = entry.direction === 'in';
  return `OPPULANT TRAVELLERS — INVOICE
================================
Invoice: ${entry.invoiceNumber}
Date: ${new Date(entry.timestamp).toLocaleString()}
Status: ${entry.status.toUpperCase()}

${isIn ? 'RECEIVED FROM' : 'PAID BY'}: ${entry.from}
FOR: ${entry.forWhat}
${propertyName ? `PROPERTY: ${propertyName}\n` : ''}METHOD: ${entry.method.toUpperCase()}
REFERENCE: ${entry.reference}
SEGMENT: ${entry.segment ?? '-'}

${isIn ? 'TOTAL RECEIVED' : 'TOTAL PAID'}: ${isIn ? '+' : '-'}${formatMoney(
    entry.amount,
    currency
  )}

Thank you for using Oppulant Travellers.
`;
}

/* ================================================================== */
/*  TOP-UP MODAL                                                       */
/* ================================================================== */

function TopUpModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { properties } = useHost();
  const { topUp } = usePayments();

  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const [amount, setAmount] = useState(150);
  const [method, setMethod] = useState<PaymentMethod>('mpesa');
  const [reference, setReference] = useState('');
  const [segment, setSegment] = useState('Quarterly');
  const [error, setError] = useState('');

  const segments = ['Quarterly', 'Monthly', 'Half-year', 'Custom'];

  const handleTopUp = () => {
    if (!propertyId) return setError('Select a property');
    if (amount <= 0) return setError('Amount must be greater than 0');
    if (method !== 'cash' && !reference.trim()) {
      return setError(
        `Enter the ${methods.find((m) => m.value === method)?.label} reference`
      );
    }

    topUp({
      propertyId,
      amount,
      method,
      reference: reference || `CASH-${uid().toUpperCase().slice(0, 6)}`,
      segment,
    });
    onSuccess();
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
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="flex items-center gap-2">
            <Plus size={20} className="text-savanna-600" />
            <h2 className="font-extrabold text-lg text-savanna-900">
              Top Up Payment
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Property
            </label>
            <select
              value={propertyId}
              onChange={(e) => {
                setPropertyId(e.target.value);
                setError('');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Amount (USD)
            </label>
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => {
                setAmount(Number(e.target.value));
                setError('');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
            <div className="flex gap-2 mt-2">
              {[150, 450, 900, 1800].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition ${
                    amount === v
                      ? 'bg-savanna-600 text-white'
                      : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'
                  }`}
                >
                  ${v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Segment
            </label>
            <div className="grid grid-cols-2 gap-2">
              {segments.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSegment(s)}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-semibold transition ${
                    segment === s
                      ? 'border-savanna-500 bg-savanna-50 text-savanna-900'
                      : 'border-savanna-200 hover:border-savanna-300 text-slate-700'
                  }`}
                >
                  {s}
                </button>
              ))}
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
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition text-xs font-medium ${
                    method === value
                      ? 'border-savanna-500 bg-savanna-50 text-savanna-900'
                      : 'border-savanna-200 hover:border-savanna-300 text-slate-700'
                  }`}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              {method === 'cash' ? 'Cash Note (optional)' : 'Reference'}
            </label>
            <input
              value={reference}
              onChange={(e) => {
                setReference(e.target.value);
                setError('');
              }}
              placeholder="e.g. MPESA code"
              className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 ${
                error ? 'border-red-300' : 'border-savanna-200'
              }`}
            />
            {error && (
              <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                <XCircle size={12} /> {error}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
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
            onClick={handleTopUp}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <CheckCircle size={16} /> Confirm Top-Up
          </button>
        </div>
      </div>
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