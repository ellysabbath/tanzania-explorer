import { useState } from 'react';
import {
  CreditCard, DollarSign, CheckCircle, Clock, XCircle, Receipt,
  Banknote, Smartphone, Building2, Info, AlertTriangle, X, ArrowRight,
  Sparkles, PartyPopper,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import { useApp } from '../../context/AppContext';
import { formatMoney, uid } from '../../lib/utils';
import type { PaymentMethod, PropertyPayment } from '../../types';
import Container from '../../components/Container';

const PAYMENT_FEE = 150;

const methods: { value: PaymentMethod; label: string; icon: typeof Banknote }[] = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'mpesa', label: 'M-Pesa', icon: Smartphone },
  { value: 'tigopesa', label: 'Tigo Pesa', icon: Smartphone },
  { value: 'airtel', label: 'Airtel Money', icon: Smartphone },
  { value: 'halopesa', label: 'Halo Pesa', icon: Smartphone },
  { value: 'bank', label: 'Bank Transfer', icon: Building2 },
  { value: 'card', label: 'Card', icon: CreditCard },
];

export default function HostPayments() {
  const { properties } = useHost();
  const { payments, addPayment, isPropertyPaid } = usePayments();
  const { currency } = useApp();

  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('mpesa');
  const [reference, setReference] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [successPayment, setSuccessPayment] = useState<PropertyPayment | null>(null);

  const currentPeriod = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  })();

  const openPayment = (propertyId: string) => {
    setSelectedProperty(propertyId);
    setShowForm(true);
    setReference('');
    setError('');
    setMethod('mpesa');
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedProperty(null);
    setError('');
    setReference('');
  };

  const handlePay = () => {
    if (!selectedProperty) return;

    if (method !== 'cash' && !reference.trim()) {
      setError(
        `Please enter the ${methods.find((m) => m.value === method)?.label} reference`
      );
      return;
    }

    const property = properties.find((p) => p.id === selectedProperty);
    if (!property) {
      setError('Property not found');
      return;
    }

    const newPayment = addPayment({
      propertyId: selectedProperty,
      hostId: 'host1',
      amount: PAYMENT_FEE,
      method,
      reference: reference || `CASH-${uid().toUpperCase().slice(0, 6)}`,
      status: 'paid',
      paidAt: new Date().toISOString(),
      period: currentPeriod,
      purpose: 'registration',
    });

    // Close form + open success modal
    setShowForm(false);
    setSelectedProperty(null);
    setError('');
    setReference('');
    setSuccessPayment(newPayment);
  };

  const selectedProp = properties.find((p) => p.id === selectedProperty);

  return (
    <Container className="py-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <CreditCard className="text-savanna-600" size={28} /> Property Payments
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Pay {formatMoney(PAYMENT_FEE, currency)} per property per month to keep it active
        </p>
      </div>

      <div className="space-y-5">
        {/* Property payment status */}
        <div className="space-y-3">
          {properties.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Receipt size={40} className="mx-auto text-savanna-300 mb-3" />
              <p className="text-slate-500 text-sm">No properties to pay for.</p>
            </div>
          ) : (
            properties.map((p) => {
              const paid = isPropertyPaid(p.id);
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-savanna-200 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full sm:w-16 h-32 sm:h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-savanna-900">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slate-500 capitalize">{p.type}</p>
                      </div>
                      {paid ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 bg-emerald-100 text-emerald-700">
                          <CheckCircle size={11} /> Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 bg-red-100 text-red-700">
                          <AlertTriangle size={11} /> Unpaid
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-2">
                      Period: <strong>{currentPeriod}</strong> · Amount:{' '}
                      <strong>{formatMoney(PAYMENT_FEE, currency)}</strong>
                    </div>
                  </div>
                  {!paid && (
                    <button
                      type="button"
                      onClick={() => openPayment(p.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition shrink-0 w-full sm:w-auto justify-center"
                    >
                      <DollarSign size={16} /> Pay Now
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Payment history */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
          <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-3">
            Payment History ({payments.length})
          </h3>
          {payments.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">
              No payments yet.
            </p>
          ) : (
            <div className="space-y-2">
              {payments.map((pay) => {
                const prop = properties.find((p) => p.id === pay.propertyId);
                const Icon =
                  methods.find((m) => m.value === pay.method)?.icon ?? Banknote;
                return (
                  <div
                    key={pay.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        pay.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : pay.status === 'pending'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {pay.status === 'paid' ? (
                        <CheckCircle size={16} />
                      ) : pay.status === 'pending' ? (
                        <Clock size={16} />
                      ) : (
                        <XCircle size={16} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs sm:text-sm text-savanna-900 truncate">
                        {prop?.name ?? 'Unknown property'}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Icon size={11} />
                        {pay.method} · {pay.reference} · {pay.period}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-sm text-savanna-900">
                        {formatMoney(pay.amount, currency)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {pay.receiptNumber}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============ PAYMENT MODAL ============ */}
      {showForm && selectedProp && (
        <div
          className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4"
          onClick={closeForm}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="font-extrabold text-lg text-savanna-900 flex items-center gap-2">
                  <CreditCard size={20} className="text-savanna-600" />
                  Pay for {selectedProp.name}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Amount due:{' '}
                  <strong className="text-savanna-800">
                    {formatMoney(PAYMENT_FEE, currency)}
                  </strong>{' '}
                  ({currentPeriod})
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="p-1.5 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Method selector */}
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

              {/* Reference input */}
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
                  placeholder={
                    method === 'mpesa'
                      ? 'e.g. QK42H8XYZ'
                      : method === 'bank'
                      ? 'e.g. CRDB-2025-001'
                      : method === 'card'
                      ? 'Last 4 digits'
                      : 'Reference number'
                  }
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

              {/* Info box */}
              <div className="bg-savanna-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
                <Info size={14} className="text-savanna-600 shrink-0 mt-0.5" />
                <div>
                  {method === 'cash' && (
                    <>Pay at our Arusha office. A receipt will be issued.</>
                  )}
                  {method === 'mpesa' && (
                    <>
                      Pay to <strong>0754 123 456</strong> (Kilimanjaro
                      Hospitality). Enter the transaction code above.
                    </>
                  )}
                  {method === 'tigopesa' && (
                    <>
                      Pay to <strong>0754 123 456</strong> (Tigo Pesa). Enter the
                      transaction code above.
                    </>
                  )}
                  {method === 'airtel' && (
                    <>
                      Pay to <strong>0785 123 456</strong> (Airtel Money). Enter
                      the transaction code above.
                    </>
                  )}
                  {method === 'halopesa' && (
                    <>
                      Pay to <strong>0625 123 456</strong> (Halo Pesa). Enter
                      the transaction code above.
                    </>
                  )}
                  {method === 'bank' && (
                    <>
                      CRDB Bank, Account <strong>0150-XXXX-XXXX-1234</strong>.
                      Enter the transfer reference above.
                    </>
                  )}
                  {method === 'card' && (
                    <>Enter the last 4 digits of your card for verification.</>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePay}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
                >
                  <CheckCircle size={16} /> Confirm Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ SUCCESS MODAL ============ */}
      {successPayment && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setSuccessPayment(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 sm:p-8 text-center relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Decorative background circles */}
            <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-emerald-100/60" />
            <div className="absolute -bottom-20 -left-16 w-48 h-48 rounded-full bg-savanna-100/50" />

            {/* Close button */}
            <button
              type="button"
              onClick={() => setSuccessPayment(null)}
              className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-savanna-50 text-savanna-700"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="relative">
              {/* Success icon */}
              <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 relative">
                <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-50" />
                <CheckCircle
                  size={44}
                  className="text-emerald-600 relative z-10"
                />
              </div>

              {/* Heading */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-savanna-900 flex items-center justify-center gap-2">
                <PartyPopper size={22} className="text-amber-500" />
                Payment Successful
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Your property is now active for {successPayment.period}
              </p>

              {/* Payment summary */}
              <div className="mt-5 bg-savanna-50 rounded-2xl p-4 text-left space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Amount</span>
                  <span className="font-bold text-savanna-900">
                    {formatMoney(successPayment.amount, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Method</span>
                  <span className="font-semibold text-savanna-900 capitalize inline-flex items-center gap-1.5">
                    {(() => {
                      const Icon =
                        methods.find((m) => m.value === successPayment.method)
                          ?.icon ?? Banknote;
                      return <Icon size={14} />;
                    })()}
                    {successPayment.method}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Reference</span>
                  <span className="font-mono text-xs font-semibold text-savanna-900">
                    {successPayment.reference}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-savanna-200">
                  <span className="text-slate-500">Receipt</span>
                  <span className="font-mono text-xs font-bold text-savanna-900">
                    {successPayment.receiptNumber}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => setSuccessPayment(null)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
                >
                  <CheckCircle size={16} /> Done
                </button>
              </div>

              {/* Subtle footer note */}
              <p className="text-[11px] text-slate-400 mt-4 flex items-center justify-center gap-1">
                <Sparkles size={11} />
                Receipt sent to your email
              </p>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}