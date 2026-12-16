/* ================================================================== */
/*  HOST DASHBOARD — legacy tab-based version                          */
/*  Overview, Finance, Properties, Bookings, Host Info                 */
/* ================================================================== */

import { useState, useRef } from 'react';
import {
  BedDouble, Calendar, DollarSign, Star, Plus, Edit, Trash2,
  CheckCircle, Clock, XCircle, TrendingUp, MapPin, Receipt,
  Wallet, User, Building2, X, Save, FileText, Phone, Mail,
  CreditCard, Home, Users, Upload, Image as ImageIcon,
  Paperclip, Eye,  AlertTriangle, Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useHost } from '../../context/HostContext';
import { places } from '../../data/demoData';
import {
  propertyTypes,
  amenityOptions,
  featureOptions,
  govDocTypes,
} from '../../data/hostData';
import {
  fileToDataUrl,
  formatBytes,
  MAX_IMAGE_MB,
  MAX_DOC_MB,
  validateFileSize,
} from '../../lib/fileUpload';
import { formatMoney, uid } from '../../lib/utils';
import type { HostProperty, GovDocument } from '../../types';
import Container from '../../components/Container';

/* ================================================================== */
/*  TABS                                                               */
/* ================================================================== */

const tabs = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'finance', label: 'Revenue & Costs', icon: DollarSign },
  { id: 'properties', label: 'My Properties', icon: BedDouble },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'profile', label: 'Host Info', icon: User },
] as const;

type TabId = (typeof tabs)[number]['id'];

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */

export default function HostDashboard() {
  const { user } = useAuth();
  const { currency } = useApp();
  const {
    profile,
    updateProfile,
    properties,
    addProperty,
    updateProperty,
    deleteProperty,
    bookings,
    updateBooking,
  } = useHost();

  const [tab, setTab] = useState<TabId>('overview');
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [editingProperty, setEditingProperty] = useState<HostProperty | null>(
    null
  );

  if (!user) return null;

  const pendingBookings = bookings.filter((b) => b.status === 'pending');

  return (
    <Container className="py-6 sm:py-8">
      {/* ============ HEADER ============ */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
              <Building2 className="text-savanna-600" size={28} />
              Host Dashboard
            </h1>
            <p className="text-slate-500 text-sm sm:text-base mt-1">
              {profile.businessName} — manage revenue, costs, properties &
              bookings
            </p>
          </div>
          <div className="flex items-center gap-2">
            {profile.verified && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                <CheckCircle size={14} /> Verified Host
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ============ TABS ============ */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition relative ${
              tab === id
                ? 'bg-savanna-600 text-white shadow-sm'
                : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            <Icon size={15} /> {label}
            {id === 'bookings' && pendingBookings.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingBookings.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ============ TAB CONTENT ============ */}
      {tab === 'overview' && (
        <OverviewTab
          properties={properties}
          bookings={bookings}
          currency={currency}
          onSwitchTab={setTab}
        />
      )}

      {tab === 'finance' && (
        <FinanceTab
          properties={properties}
          bookings={bookings}
          currency={currency}
        />
      )}

      {tab === 'properties' && (
        <PropertiesTab
          properties={properties}
          currency={currency}
          onAdd={() => setShowAddProperty(true)}
          onEdit={(p) => setEditingProperty(p)}
          onDelete={(id) => {
            if (confirm('Delete this property?')) deleteProperty(id);
          }}
        />
      )}

      {tab === 'bookings' && (
        <BookingsTab
          properties={properties}
          bookings={bookings}
          currency={currency}
          onUpdate={updateBooking}
        />
      )}

      {tab === 'profile' && (
        <HostProfileTab profile={profile} onUpdate={updateProfile} />
      )}

      {/* ============ ADD / EDIT PROPERTY MODAL ============ */}
      {(showAddProperty || editingProperty) && (
        <PropertyFormModal
          property={editingProperty}
          onClose={() => {
            setShowAddProperty(false);
            setEditingProperty(null);
          }}
          onSave={(p) => {
            if (editingProperty) updateProperty(p);
            else addProperty(p);
            setShowAddProperty(false);
            setEditingProperty(null);
          }}
        />
      )}
    </Container>
  );
}

/* ================================================================== */
/*  OVERVIEW TAB                                                       */
/* ================================================================== */

function OverviewTab({
  properties,
  bookings,
  currency,
  onSwitchTab,
}: {
  properties: HostProperty[];
  bookings: import('../../types').HostBooking[];
  currency: string;
  onSwitchTab: (t: TabId) => void;
}) {
  const confirmedOrCompleted = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed'
  );

  const totalRevenue = confirmedOrCompleted.reduce((s, b) => s + b.total, 0);
  const totalNet = confirmedOrCompleted.reduce((s, b) => s + b.netEarning, 0);
  const totalCommission = confirmedOrCompleted.reduce(
    (s, b) => s + b.commission,
    0
  );

  const monthlyCostsTotal = properties.reduce(
    (s, p) =>
      s +
      p.monthlyCosts.staff +
      p.monthlyCosts.utilities +
      p.monthlyCosts.maintenance +
      p.monthlyCosts.supplies +
      p.monthlyCosts.marketing +
      p.monthlyCosts.other,
    0
  );

  const netProfit = totalNet - monthlyCostsTotal;

  const avgRating =
    properties.length > 0
      ? (
          properties.reduce((s, p) => s + p.rating, 0) / properties.length
        ).toFixed(1)
      : '0.0';

  const pendingBookings = bookings.filter((b) => b.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Revenue"
          value={formatMoney(totalRevenue, currency)}
          icon={DollarSign}
          color="bg-emerald-100 text-emerald-700"
          sub={`${bookings.length} bookings`}
        />
        <StatCard
          label="Net Earnings"
          value={formatMoney(totalNet, currency)}
          icon={Wallet}
          color="bg-savanna-100 text-savanna-700"
          sub={`After ${formatMoney(totalCommission, currency)} commission`}
        />
        <StatCard
          label="Monthly Costs"
          value={formatMoney(monthlyCostsTotal, currency)}
          icon={Receipt}
          color="bg-red-100 text-red-700"
          sub={`${properties.length} properties`}
        />
        <StatCard
          label="Net Profit"
          value={formatMoney(netProfit, currency)}
          icon={TrendingUp}
          color={
            netProfit >= 0
              ? 'bg-ocean-100 text-ocean-700'
              : 'bg-red-100 text-red-700'
          }
          sub="Revenue − Costs"
        />
      </div>

      {/* Pending bookings alert */}
      {pendingBookings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <Clock size={22} className="text-amber-600 shrink-0" />
          <div className="flex-1">
            <div className="font-bold text-amber-900 text-sm">
              You have {pendingBookings.length} pending booking
              {pendingBookings.length > 1 ? 's' : ''}
            </div>
            <p className="text-xs text-amber-700">
              Review and confirm or cancel
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab('bookings')}
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition shrink-0"
          >
            View
          </button>
        </div>
      )}

      {/* Quick stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building2 size={18} className="text-savanna-600" />
            <span className="text-xs font-semibold text-slate-500">
              Properties
            </span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">
            {properties.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {properties.filter((p) => p.status === 'approved').length} approved,{' '}
            {properties.filter((p) => p.status === 'pending').length} pending
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Star size={18} className="text-amber-500" />
            <span className="text-xs font-semibold text-slate-500">
              Average Rating
            </span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">
            {avgRating}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {properties.reduce((s, p) => s + p.reviews, 0)} total reviews
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users size={18} className="text-ocean-600" />
            <span className="text-xs font-semibold text-slate-500">
              Total Guests
            </span>
          </div>
          <div className="text-2xl font-extrabold text-savanna-900">
            {bookings.reduce((s, b) => s + b.guests, 0)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {bookings.reduce((s, b) => s + b.nights, 0)} nights booked
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-gradient-to-br from-savanna-500 to-amber-600 rounded-2xl p-5 sm:p-6 text-white">
        <h2 className="font-bold text-lg sm:text-xl mb-2">Grow your business</h2>
        <p className="text-savanna-100 text-xs sm:text-sm mb-4">
          Add new properties, track finances, and manage bookings
        </p>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onSwitchTab('properties')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            <Plus size={16} /> Manage Properties
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('finance')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition"
          >
            <DollarSign size={16} /> View Finances
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  FINANCE TAB                                                        */
/* ================================================================== */

function FinanceTab({
  properties,
  bookings,
  currency,
}: {
  properties: HostProperty[];
  bookings: import('../../types').HostBooking[];
  currency: string;
}) {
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
    {
      staff: 0,
      utilities: 0,
      maintenance: 0,
      supplies: 0,
      marketing: 0,
      other: 0,
    }
  );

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
        <span className="text-xs sm:text-sm font-semibold text-slate-600">
          View:
        </span>
        {(['month', 'year'] as const).map((p) => (
          <button
            key={p}
            type="button"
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

      {/* P&L Summary */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-4 flex items-center gap-2">
          <Receipt size={20} className="text-savanna-600" /> Profit & Loss
          Statement
        </h2>

        <div className="space-y-3">
          {/* Revenue */}
          <div className="flex items-center justify-between py-2 border-b border-savanna-100">
            <span className="text-sm font-semibold text-savanna-900">
              Gross Revenue
            </span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-700">
              +{formatMoney(revenue, currency)}
            </span>
          </div>

          {/* Commission */}
          <div className="flex items-center justify-between py-2 border-b border-savanna-100">
            <span className="text-sm text-slate-600">
              Platform Commission (10%)
            </span>
            <span className="text-sm font-semibold text-red-600">
              −{formatMoney(commission, currency)}
            </span>
          </div>

          {/* Net */}
          <div className="flex items-center justify-between py-2 bg-savanna-50 rounded-lg px-3">
            <span className="text-sm font-bold text-savanna-900">
              Net Earnings
            </span>
            <span className="text-base font-extrabold text-savanna-900">
              {formatMoney(net, currency)}
            </span>
          </div>

          {/* Costs breakdown */}
          <div className="pt-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Operating Costs ({period === 'month' ? 'Monthly' : 'Yearly'})
            </div>
            <div className="space-y-2">
              {(Object.keys(costs) as Array<keyof typeof costs>).map((key) => (
                <div
                  key={key}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-slate-600">{costLabels[key]}</span>
                  <span className="font-semibold text-red-600">
                    −
                    {formatMoney(
                      period === 'year' ? costs[key] * 12 : costs[key],
                      currency
                    )}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-savanna-200 font-bold">
                <span className="text-savanna-900">Total Costs</span>
                <span className="text-red-700">
                  −
                  {formatMoney(
                    period === 'year' ? totalCosts * 12 : totalCosts,
                    currency
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Profit */}
          <div
            className={`flex items-center justify-between py-3 px-4 rounded-xl mt-3 ${
              profit >= 0
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <span className="font-bold text-sm sm:text-base text-savanna-900 flex items-center gap-2">
              {profit >= 0 ? (
                <>
                  <TrendingUp size={18} className="text-emerald-600" /> Net
                  Profit
                </>
              ) : (
                <>
                  <XCircle size={18} className="text-red-600" /> Net Loss
                </>
              )}
            </span>
            <div className="text-right">
              <div
                className={`text-lg sm:text-2xl font-extrabold ${
                  profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {profit >= 0 ? '+' : '−'}
                {formatMoney(
                  Math.abs(period === 'year' ? profit * 12 : profit),
                  currency
                )}
              </div>
              <div className="text-xs text-slate-500">Margin: {margin}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cost breakdown per property */}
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

/* ================================================================== */
/*  PROPERTIES TAB                                                     */
/* ================================================================== */

function PropertiesTab({
  properties,
  currency,
  onAdd,
  onEdit,
  onDelete,
}: {
  properties: HostProperty[];
  currency: string;
  onAdd: () => void;
  onEdit: (p: HostProperty) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900">
          My Properties ({properties.length})
        </h2>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-savanna-600 text-white text-xs sm:text-sm font-semibold hover:bg-savanna-700 transition"
        >
          <Plus size={16} /> Add Property
        </button>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <BedDouble size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm mb-3">No properties yet.</p>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Plus size={16} /> Register First Property
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((p) => {
            const place = places.find((pl) => pl.id === p.placeId);
            const propCost =
              p.monthlyCosts.staff +
              p.monthlyCosts.utilities +
              p.monthlyCosts.maintenance +
              p.monthlyCosts.supplies +
              p.monthlyCosts.marketing +
              p.monthlyCosts.other;

            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4"
              >
                <div className="flex flex-col sm:flex-row gap-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full sm:w-24 h-40 sm:h-24 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm sm:text-base text-savanna-900">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={12} /> Near {place?.name} · {p.type}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                          p.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : p.status === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                      {p.description}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs">
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Price/night</div>
                        <div className="font-bold text-savanna-900">
                          {formatMoney(p.pricePerNight, currency)}
                        </div>
                      </div>
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Rooms</div>
                        <div className="font-bold text-savanna-900">
                          {p.rooms}
                        </div>
                      </div>
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Max guests</div>
                        <div className="font-bold text-savanna-900">
                          {p.maxGuests}
                        </div>
                      </div>
                      <div className="bg-red-50 rounded-lg p-2">
                        <div className="text-slate-500">Monthly costs</div>
                        <div className="font-bold text-red-700">
                          {formatMoney(propCost, currency)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {p.amenities.slice(0, 6).map((a) => (
                        <span
                          key={a}
                          className="text-[10px] bg-savanna-50 text-savanna-800 px-2 py-0.5 rounded-full"
                        >
                          {a}
                        </span>
                      ))}
                      {p.amenities.length > 6 && (
                        <span className="text-[10px] text-slate-500">
                          +{p.amenities.length - 6} more
                        </span>
                      )}
                    </div>

                    {p.features.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {p.features.slice(0, 4).map((f) => (
                          <span
                            key={f}
                            className="text-[10px] bg-ocean-50 text-ocean-800 px-2 py-0.5 rounded-full"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Government docs status */}
                    <div className="mt-3 pt-3 border-t border-savanna-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                          <FileText size={12} /> Government Docs
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            p.verificationStatus === 'verified'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.verificationStatus === 'submitted'
                              ? 'bg-amber-100 text-amber-700'
                              : p.verificationStatus === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {p.verificationStatus === 'incomplete' && 'Incomplete'}
                          {p.verificationStatus === 'submitted' && 'Pending'}
                          {p.verificationStatus === 'verified' && 'Verified'}
                          {p.verificationStatus === 'rejected' && 'Rejected'}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {p.governmentDocs.length === 0 ? (
                          <span className="text-[10px] text-slate-400 italic">
                            No documents attached
                          </span>
                        ) : (
                          p.governmentDocs.slice(0, 4).map((doc) => (
                            <span
                              key={doc.id}
                              className={`text-[10px] px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                doc.status === 'verified'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : doc.status === 'rejected'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              <Paperclip size={10} /> {doc.name}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => onEdit(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs font-semibold hover:bg-savanna-100 transition"
                      >
                        <Edit size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(p.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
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

/* ================================================================== */
/*  BOOKINGS TAB                                                       */
/* ================================================================== */

function BookingsTab({
  properties,
  bookings,
  currency,
  onUpdate,
}: {
  properties: HostProperty[];
  bookings: import('../../types').HostBooking[];
  currency: string;
  onUpdate: (b: import('../../types').HostBooking) => void;
}) {
  return (
    <div>
      <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">
        Bookings ({bookings.length})
      </h2>
      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <Calendar size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">No bookings yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const prop = properties.find((p) => p.id === b.propertyId);
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-savanna-200 p-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white font-bold shrink-0">
                    {b.touristName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm sm:text-base text-savanna-900">
                      {b.touristName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {prop?.name} · {b.touristEmail}
                    </div>
                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} /> {b.checkIn} → {b.checkOut}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={12} /> {b.guests} guests · {b.nights} nights
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                      <span className="text-slate-500">
                        Total:{' '}
                        <span className="font-bold text-savanna-900">
                          {formatMoney(b.total, currency)}
                        </span>
                      </span>
                      <span className="text-slate-500">
                        Commission:{' '}
                        <span className="font-semibold text-red-600">
                          −{formatMoney(b.commission, currency)}
                        </span>
                      </span>
                      <span className="text-slate-500">
                        You earn:{' '}
                        <span className="font-bold text-emerald-700">
                          {formatMoney(b.netEarning, currency)}
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:shrink-0 mt-2 sm:mt-0">
                    {b.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({ ...b, status: 'confirmed' })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                        >
                          <CheckCircle size={14} /> Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({ ...b, status: 'cancelled' })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      </>
                    ) : (
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {b.status}
                      </span>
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

/* ================================================================== */
/*  HOST PROFILE TAB                                                   */
/* ================================================================== */

function HostProfileTab({
  profile,
  onUpdate,
}: {
  profile: import('../../types').HostProfile;
  onUpdate: (p: Partial<import('../../types').HostProfile>) => void;
}) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(profile);

  const save = () => {
    onUpdate(form);
    setEditMode(false);
  };

  return (
    <div className="space-y-5">
      {/* Business header */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white text-xl sm:text-2xl font-extrabold shrink-0">
              {profile.businessName[0]}
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-lg sm:text-2xl text-savanna-900 truncate">
                {profile.businessName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1">
                {profile.verified && (
                  <CheckCircle size={14} className="text-emerald-500" />
                )}
                {profile.verified ? 'Verified Host' : 'Pending Verification'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditMode(!editMode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs sm:text-sm font-semibold hover:bg-savanna-100 transition shrink-0"
          >
            <Edit size={14} /> {editMode ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
            Business Bio
          </label>
          <textarea
            disabled={!editMode}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={3}
            className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
      </div>

      {/* Business Details */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
          <FileText size={18} className="text-savanna-600" /> Business Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <Field
            label="Phone"
            icon={Phone}
            value={form.phone}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, phone: v })}
          />
          <Field
            label="Email"
            icon={Mail}
            value={form.email}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Field
            label="Address"
            icon={MapPin}
            value={form.address}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, address: v })}
          />
          <Field
            label="Region"
            icon={MapPin}
            value={form.region}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, region: v })}
          />
          <Field
            label="Tax ID (TIN)"
            icon={FileText}
            value={form.taxId}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, taxId: v })}
          />
          <Field
            label="License Number"
            icon={FileText}
            value={form.licenseNumber}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, licenseNumber: v })}
          />
        </div>
      </div>

      {/* Payout Details */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
          <CreditCard size={18} className="text-savanna-600" /> Payout Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Field
            label="Bank Name"
            icon={CreditCard}
            value={form.bankName}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, bankName: v })}
          />
          <Field
            label="Bank Account"
            icon={CreditCard}
            value={form.bankAccount}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, bankAccount: v })}
          />
          <Field
            label="Mobile Money"
            icon={Phone}
            value={form.mobileMoney}
            disabled={!editMode}
            onChange={(v) => setForm({ ...form, mobileMoney: v })}
          />
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Joined{' '}
          {new Date(profile.joinedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          })}
        </p>
      </div>

      {editMode && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Save size={16} /> Save Changes
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(profile);
              setEditMode(false);
            }}
            className="px-5 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  icon: Icon,
  value,
  disabled,
  onChange,
}: {
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  value: string;
  disabled: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-savanna-900 mb-1.5 flex items-center gap-1.5">
        <Icon size={13} className="text-savanna-600" /> {label}
      </label>
      <input
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
      />
    </div>
  );
}

/* ================================================================== */
/*  ADD/EDIT PROPERTY MODAL — with image upload + gov docs             */
/* ================================================================== */

function PropertyFormModal({
  property,
  onClose,
  onSave,
}: {
  property: HostProperty | null;
  onClose: () => void;
  onSave: (p: HostProperty) => void;
}) {
  const [form, setForm] = useState<HostProperty>(
    property || makeEmptyProperty()
  );

  const [error, setError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<GovDocument | null>(null);

  /* refs — using local refs inside component */
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const pendingDocTypeRef = useRef<GovDocument['type']>('tin');

  /* ============ IMAGE HANDLERS ============ */
  const handleCoverUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFileSize(file, MAX_IMAGE_MB);
    if (err) {
      setError(err);
      return;
    }
    setUploadingImage(true);
    try {
      const { dataUrl } = await fileToDataUrl(file);
      setForm((f) => ({ ...f, image: dataUrl }));
    } catch {
      setError('Failed to read image');
    } finally {
      setUploadingImage(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploadingImage(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const err = validateFileSize(file, MAX_IMAGE_MB);
        if (err) {
          setError(err);
          continue;
        }
        const { dataUrl } = await fileToDataUrl(file);
        uploaded.push(dataUrl);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...uploaded] }));
    } catch {
      setError('Failed to read images');
    } finally {
      setUploadingImage(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removeGalleryImage = (idx: number) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  };

  /* ============ DOCUMENT HANDLERS ============ */
  const triggerDocUpload = (type: GovDocument['type']) => {
    pendingDocTypeRef.current = type;
    docInputRef.current?.click();
  };

  const handleDocUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFileSize(file, MAX_DOC_MB);
    if (err) {
      setError(err);
      return;
    }
    setUploadingDoc(true);
    try {
      const { dataUrl, fileName, fileSize } = await fileToDataUrl(file);
      const docType = pendingDocTypeRef.current;
      const label =
        govDocTypes.find((t) => t.value === docType)?.label ?? 'Document';
      const newDoc: GovDocument = {
        id: uid(),
        type: docType,
        name: label,
        fileName,
        fileData: dataUrl,
        fileSize,
        uploadedAt: new Date().toISOString(),
        status: 'pending',
      };
      setForm((f) => ({
        ...f,
        governmentDocs: [...f.governmentDocs, newDoc],
        verificationStatus:
          f.verificationStatus === 'incomplete'
            ? 'submitted'
            : f.verificationStatus,
      }));
    } catch {
      setError('Failed to read document');
    } finally {
      setUploadingDoc(false);
      if (docInputRef.current) docInputRef.current.value = '';
    }
  };

  const removeDoc = (id: string) => {
    setForm((f) => {
      const remaining = f.governmentDocs.filter((d) => d.id !== id);
      return {
        ...f,
        governmentDocs: remaining,
        verificationStatus:
          remaining.length === 0 ? 'incomplete' : f.verificationStatus,
      };
    });
  };

  /* ============ TOGGLES ============ */
  const toggleAmenity = (a: string) =>
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }));

  const toggleFeature = (ft: string) =>
    setForm((prev) => ({
      ...prev,
      features: prev.features.includes(ft)
        ? prev.features.filter((x) => x !== ft)
        : [...prev.features, ft],
    }));

  /* ============ SAVE ============ */
  const handleSave = () => {
    if (!form.name.trim()) {
      setError('Property name is required');
      return;
    }
    if (form.pricePerNight <= 0) {
      setError('Price must be greater than 0');
      return;
    }
    if (!form.image) {
      setError('Please upload a cover image');
      return;
    }
    if (form.governmentDocs.length === 0) {
      setError(
        'Please attach at least one government document (TIN / License)'
      );
      return;
    }
    onSave(form);
  };

  /* ============ RENDER ============ */
  return (
    <div
      className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <h2 className="font-extrabold text-lg sm:text-xl text-savanna-900">
            {property ? 'Edit Property' : 'Register New Property'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 transition"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-3 py-2 rounded-xl flex items-start gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                className="shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Basic Info */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Home size={16} className="text-savanna-600" /> Basic Information
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Property Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Serengeti Safari Lodge"
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                    Property Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as HostProperty['type'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  >
                    {propertyTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                    Near Place
                  </label>
                  <select
                    value={form.placeId}
                    onChange={(e) =>
                      setForm({ ...form, placeId: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  >
                    {places.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  placeholder="Describe your property..."
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
            </div>
          </section>

          {/* Photos */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <ImageIcon size={16} className="text-savanna-600" /> Photos
            </h3>

            {/* Cover */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Cover Image *{' '}
                <span className="text-slate-400 font-normal">
                  (max {MAX_IMAGE_MB}MB)
                </span>
              </label>
              {form.image ? (
                <div className="relative rounded-xl overflow-hidden border border-savanna-200">
                  <img
                    src={form.image}
                    alt="Cover preview"
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="p-2 rounded-lg bg-white/90 text-savanna-800 hover:bg-white shadow-sm"
                      title="Replace"
                    >
                      <Upload size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, image: '' })}
                      className="p-2 rounded-lg bg-white/90 text-red-600 hover:bg-white shadow-sm"
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="w-full h-40 border-2 border-dashed border-savanna-300 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-savanna-500 hover:bg-savanna-50 transition disabled:opacity-50"
                >
                  <Upload size={28} className="text-savanna-400" />
                  <span className="text-sm font-semibold text-savanna-800">
                    {uploadingImage
                      ? 'Uploading...'
                      : 'Click to upload cover image'}
                  </span>
                  <span className="text-xs text-slate-500">
                    JPG, PNG, WebP · max {MAX_IMAGE_MB}MB
                  </span>
                </button>
              )}
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
            </div>

            {/* Gallery */}
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Gallery Images ({form.images.length}){' '}
                <span className="text-slate-400 font-normal">
                  (optional)
                </span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
                {form.images.map((img, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-lg overflow-hidden border border-savanna-200 group"
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(i)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-white/90 text-red-600 hover:bg-white opacity-0 group-hover:opacity-100 transition shadow-sm"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="aspect-square rounded-lg border-2 border-dashed border-savanna-300 flex flex-col items-center justify-center gap-1 hover:border-savanna-500 hover:bg-savanna-50 transition disabled:opacity-50"
                >
                  <Plus size={20} className="text-savanna-400" />
                  <span className="text-[10px] font-semibold text-savanna-700">
                    Add
                  </span>
                </button>
              </div>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </div>
          </section>

          {/* Capacity & Pricing */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Users size={16} className="text-savanna-600" /> Capacity & Pricing
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.rooms}
                  onChange={(e) =>
                    setForm({ ...form, rooms: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Max Guests
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.maxGuests}
                  onChange={(e) =>
                    setForm({ ...form, maxGuests: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Price/Night
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.pricePerNight}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pricePerNight: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {amenityOptions.map((a) => {
                const active = form.amenities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAmenity(a)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                      active
                        ? 'bg-savanna-600 text-white'
                        : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {a}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Features */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3">
              Special Features
            </h3>
            <div className="flex flex-wrap gap-2">
              {featureOptions.map((ft) => {
                const active = form.features.includes(ft);
                return (
                  <button
                    key={ft}
                    type="button"
                    onClick={() => toggleFeature(ft)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                      active
                        ? 'bg-ocean-600 text-white'
                        : 'bg-ocean-50 text-ocean-800 hover:bg-ocean-100'
                    }`}
                  >
                    {active ? '★ ' : ''}
                    {ft}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Government Documents */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-savanna-900 flex items-center gap-2">
                <FileText size={16} className="text-savanna-600" />
                Government Attachments *{' '}
                <span className="text-slate-400 font-normal text-xs">
                  ({form.governmentDocs.length} uploaded)
                </span>
              </h3>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Required for verification. Upload clear scans or photos. Max{' '}
              {MAX_DOC_MB}MB each.
            </p>

            {/* Doc type chips */}
            <div className="flex flex-wrap gap-2 mb-3">
              {govDocTypes.map((dt) => {
                const uploadedCount = form.governmentDocs.filter(
                  (d) => d.type === dt.value
                ).length;
                const isUploaded = uploadedCount > 0;
                return (
                  <button
                    key={dt.value}
                    type="button"
                    onClick={() => triggerDocUpload(dt.value)}
                    disabled={uploadingDoc}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition disabled:opacity-50 ${
                      isUploaded
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : dt.required
                        ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                        : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'
                    }`}
                  >
                    {isUploaded ? (
                      <CheckCircle size={14} />
                    ) : (
                      <Upload size={14} />
                    )}
                    {dt.label}
                    {dt.required && !isUploaded && (
                      <span className="text-red-500">*</span>
                    )}
                    {isUploaded && (
                      <span className="ml-0.5 text-[10px]">
                        ({uploadedCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleDocUpload}
              className="hidden"
            />

            {/* Uploaded docs list */}
            {form.governmentDocs.length > 0 ? (
              <div className="space-y-2">
                {form.governmentDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-savanna-200 bg-savanna-50/50"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white border border-savanna-200 flex items-center justify-center shrink-0">
                      <Paperclip size={16} className="text-savanna-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs sm:text-sm text-savanna-900 truncate">
                        {doc.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate flex items-center gap-2">
                        <span className="truncate">{doc.fileName}</span>
                        <span>·</span>
                        <span className="shrink-0">
                          {doc.fileSize > 0
                            ? formatBytes(doc.fileSize)
                            : 'demo'}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                        doc.status === 'verified'
                          ? 'bg-emerald-100 text-emerald-700'
                          : doc.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {doc.status}
                    </span>
                    <div className="flex gap-1 shrink-0">
                      {doc.fileData && (
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1.5 rounded-lg hover:bg-white text-savanna-600"
                          title="Preview"
                        >
                          <Eye size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeDoc(doc.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                        title="Remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 border-2 border-dashed border-savanna-300 rounded-xl">
                <FileText size={32} className="mx-auto text-savanna-300 mb-2" />
                <p className="text-xs text-slate-500">
                  No documents uploaded yet. Click a document type above to
                  attach.
                </p>
              </div>
            )}

            {form.governmentDocs.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="text-slate-500">Verification status:</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded-full ${
                    form.verificationStatus === 'verified'
                      ? 'bg-emerald-100 text-emerald-700'
                      : form.verificationStatus === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : form.verificationStatus === 'submitted'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {form.verificationStatus === 'incomplete' && 'Incomplete'}
                  {form.verificationStatus === 'submitted' && 'Pending Review'}
                  {form.verificationStatus === 'verified' && '✓ Verified'}
                  {form.verificationStatus === 'rejected' && '✗ Rejected'}
                </span>
              </div>
            )}
          </section>

          {/* Monthly Costs */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Receipt size={16} className="text-savanna-600" /> Monthly
              Operating Costs (USD)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['staff', 'Staff Salaries'],
                  ['utilities', 'Utilities'],
                  ['maintenance', 'Maintenance'],
                  ['supplies', 'Supplies'],
                  ['marketing', 'Marketing'],
                  ['other', 'Other'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                    {label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.monthlyCosts[key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        monthlyCosts: {
                          ...form.monthlyCosts,
                          [key]: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  />
                </div>
              ))}
            </div>
          </section>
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
            onClick={handleSave}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Save size={16} /> {property ? 'Save Changes' : 'Register Property'}
          </button>
        </div>
      </div>

      {/* Document preview modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewDoc(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-savanna-200">
              <div className="min-w-0">
                <div className="font-bold text-sm text-savanna-900 truncate">
                  {previewDoc.name}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {previewDoc.fileName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-slate-100 flex items-center justify-center">
              {previewDoc.fileData.startsWith('data:image/') ? (
                <img
                  src={previewDoc.fileData}
                  alt={previewDoc.name}
                  className="max-w-full max-h-full object-contain"
                />
              ) : previewDoc.fileData.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewDoc.fileData}
                  title={previewDoc.name}
                  className="w-full h-[70dvh] rounded-lg"
                />
              ) : (
                <div className="text-center">
                  <FileText size={48} className="mx-auto text-slate-400 mb-2" />
                  <p className="text-sm text-slate-600">
                    Preview not available for this file type
                  </p>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-savanna-200 flex gap-2">
              <a
                href={previewDoc.fileData}
                download={previewDoc.fileName}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
              >
                <Download size={16} /> Download
              </a>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  HELPER — empty property factory                                    */
/* ================================================================== */

function makeEmptyProperty(): HostProperty {
  return {
    id: uid(),
    hostId: 'host1',
    name: '',
    type: 'lodge',
    placeId: places[0].id,
    description: '',
    pricePerNight: 50,
    rooms: 1,
    maxGuests: 2,
    amenities: [],
    features: [],
    image: '',
    images: [],
    rating: 0,
    reviews: 0,
    status: 'pending',
    createdAt: new Date().toISOString(),
    monthlyCosts: {
      staff: 0,
      utilities: 0,
      maintenance: 0,
      supplies: 0,
      marketing: 0,
      other: 0,
    },
    governmentDocs: [],
    verificationStatus: 'incomplete',
  };
}

/* ================================================================== */
/*  SMALL HELPER — StatCard                                            */
/* ================================================================== */

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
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