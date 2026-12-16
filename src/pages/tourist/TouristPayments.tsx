/* ================================================================== */
/*  TOURIST PAYMENTS — wallet, top-up & recent activity                */
/* ================================================================== */

import { useState } from 'react';
import {
  Wallet, Plus, DollarSign, ArrowDownLeft, ArrowUpRight,
  CreditCard, Banknote, Smartphone, Building2, Info, AlertTriangle,
  X, CheckCircle, Sparkles, Receipt, Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTouristPayments } from '../../context/TouristPaymentContext';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../lib/utils';
import type { PaymentMethod } from '../../types';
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

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function TouristPayments() {
  const { balance, myTransactions, getTotalSpent, getTotalToppedUp } =
    useTouristPayments();
  const { currency } = useApp();

  const [showTopUp, setShowTopUp] = useState(false);
  const [successData, setSuccessData] = useState<{
    amount: number;
    method: PaymentMethod;
    reference: string;
    invoiceNumber: string;
  } | null>(null);

  const totalToppedUp = getTotalToppedUp();
  const totalSpent = getTotalSpent();

  return (
    <TouristPage
      title="My Wallet"
      description="Top up your balance and view spending"
      icon={Wallet}
    >
      <div className="space-y-5">
        {/* ============ WALLET BALANCE ============ */}
        <div className="bg-white rounded-2xl border-2 border-savanna-300 p-5 sm:p-6 relative overflow-hidden">
          <div className="absolute top-3 right-3 opacity-10 pointer-events-none">
            <Wallet size={80} className="text-savanna-600" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-savanna-100 text-savanna-700 flex items-center justify-center">
                <Wallet size={20} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Available Balance
              </span>
            </div>

            <div className="text-4xl sm:text-5xl font-extrabold text-savanna-900 leading-tight">
              {formatMoney(balance, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-2">
              Ready to spend on tours, guides & stays
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowTopUp(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
              >
                <Plus size={16} /> Top Up Wallet
              </button>
              <Link
                to="/guides"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
              >
                <DollarSign size={16} /> Spend on Tours
              </Link>
            </div>

            {/* Breakdown */}
            <div className="mt-5 pt-4 border-t border-savanna-100 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold">
                  Total Topped Up
                </div>
                <div className="text-base font-extrabold text-emerald-700 mt-0.5">
                  {formatMoney(totalToppedUp, currency)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold">
                  Total Spent
                </div>
                <div className="text-base font-extrabold text-red-700 mt-0.5">
                  {formatMoney(totalSpent, currency)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ QUICK STATS ============ */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Transactions"
            value={myTransactions.length}
            icon={Receipt}
            color="bg-savanna-100 text-savanna-700"
          />
          <StatCard
            label="Top-ups"
            value={myTransactions.filter((t) => t.type === 'topup').length}
            icon={ArrowDownLeft}
            color="bg-emerald-100 text-emerald-700"
          />
          <StatCard
            label="Bookings Paid"
            value={myTransactions.filter((t) => t.type === 'booking').length}
            icon={ArrowUpRight}
            color="bg-red-100 text-red-700"
          />
          <StatCard
            label="Refunds"
            value={myTransactions.filter((t) => t.type === 'refund').length}
            icon={Sparkles}
            color="bg-ocean-100 text-ocean-700"
          />
        </div>

        {/* ============ RECENT TRANSACTIONS ============ */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 flex items-center gap-2">
              <Clock size={18} className="text-savanna-600" />
              Recent Activity
            </h2>
            <Link
              to="/tourist/billing"
              className="text-xs sm:text-sm text-savanna-700 font-semibold hover:underline inline-flex items-center gap-1"
            >
              View full history
            </Link>
          </div>

          {myTransactions.length === 0 ? (
            <div className="text-center py-8">
              <Receipt size={36} className="mx-auto text-savanna-300 mb-2" />
              <p className="text-sm text-slate-500">No transactions yet.</p>
              <p className="text-xs text-slate-400 mt-1">
                Top up your wallet to start.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {myTransactions.slice(0, 5).map((tx) => {
                const isIn = tx.direction === 'in';
                const MethodIcon =
                  methods.find((m) => m.value === tx.method)?.icon ?? Banknote;
                const dt = new Date(tx.timestamp);

                return (
                  <div
                    key={tx.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isIn
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {isIn ? (
                        <ArrowDownLeft size={16} />
                      ) : (
                        <ArrowUpRight size={16} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-savanna-900 truncate">
                        {tx.description}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="flex items-center gap-1 capitalize">
                          <MethodIcon size={11} /> {tx.method}
                        </span>
                        <span>·</span>
                        <span>
                          {dt.toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`font-bold text-sm ${
                          isIn ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isIn ? '+' : '−'}
                        {formatMoney(tx.amount, currency)}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {tx.invoiceNumber}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============ TOP-UP MODAL ============ */}
      {showTopUp && (
        <TopUpModal
          onClose={() => setShowTopUp(false)}
          onSuccess={(data) => {
            setSuccessData(data);
            setShowTopUp(false);
          }}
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
    </TouristPage>
  );
}

/* ================================================================== */
/*  TOP-UP MODAL                                                       */
/* ================================================================== */

function TopUpModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (data: {
    amount: number;
    method: PaymentMethod;
    reference: string;
    invoiceNumber: string;
  }) => void;
}) {
  const { topUp } = useTouristPayments();
  const [amount, setAmount] = useState(50);
  const [method, setMethod] = useState<PaymentMethod>('mpesa');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');

  const quickAmounts = [25, 50, 100, 250, 500];

  const handleTopUp = () => {
    if (amount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }
    if (method !== 'cash' && !reference.trim()) {
      setError(
        `Please enter the ${
          methods.find((m) => m.value === method)?.label
        } reference`
      );
      return;
    }

    const tx = topUp({
      amount,
      method,
      reference:
        reference || `CASH-${Date.now().toString(36).toUpperCase().slice(0, 6)}`,
    });

    onSuccess({
      amount,
      method,
      reference: tx.reference,
      invoiceNumber: tx.invoiceNumber,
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
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-savanna-100 text-savanna-700 flex items-center justify-center">
              <Plus size={18} />
            </div>
            <h2 className="font-extrabold text-lg text-savanna-900">
              Top Up Wallet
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
          {/* Amount */}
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
            <div className="flex gap-2 mt-2 flex-wrap">
              {quickAmounts.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  className={`flex-1 min-w-[60px] px-2 py-1.5 rounded-lg text-xs font-semibold transition ${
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

          {/* Method */}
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

          {/* Reference */}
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

          {/* Info */}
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
/*  SUCCESS MODAL                                                      */
/* ================================================================== */

function SuccessModal({
  data,
  currency,
  onClose,
}: {
  data: {
    amount: number;
    method: PaymentMethod;
    reference: string;
    invoiceNumber: string;
  };
  currency: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 sm:p-8 text-center relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative circles */}
        <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-emerald-100/60 pointer-events-none" />
        <div className="absolute -bottom-20 -left-16 w-48 h-48 rounded-full bg-savanna-100/50 pointer-events-none" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-savanna-50 text-savanna-700 z-10"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="relative">
          {/* Success icon */}
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-50" />
            <CheckCircle size={44} className="text-emerald-600 relative z-10" />
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-savanna-900 flex items-center justify-center gap-2">
            <Sparkles size={22} className="text-amber-500" />
            Top-Up Successful
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Your wallet has been topped up
          </p>

          {/* Receipt */}
          <div className="mt-5 bg-savanna-50 rounded-2xl p-4 text-left space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Amount</span>
              <span className="font-bold text-emerald-700">
                +{formatMoney(data.amount, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Method</span>
              <span className="font-semibold text-savanna-900 capitalize">
                {data.method}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Reference</span>
              <span className="font-mono text-xs font-semibold text-savanna-900">
                {data.reference}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-savanna-200">
              <span className="text-slate-500">Invoice</span>
              <span className="font-mono text-xs font-bold text-savanna-900">
                {data.invoiceNumber}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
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
/*  STAT CARD                                                          */
/* ================================================================== */

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: typeof Wallet;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${color}`}
      >
        <Icon size={20} />
      </div>
      <div className="text-lg sm:text-2xl font-extrabold text-savanna-900">
        {value}
      </div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}