import { useState } from 'react';
import {
  Building2, MapPin, Phone, Mail, CreditCard, FileText, Users,
  BedDouble, Star, CheckCircle, XCircle, Clock, Eye, ChevronRight,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import { formatMoney } from '../../lib/utils';
import { Link } from 'react-router-dom';

export default function AdminHosts() {
  const { profile, properties, bookings, workers } = useHost();
  const { getTotalRevenue } = usePayments();

  const totalRevenue = getTotalRevenue();
  const totalBookings = bookings.length;
  const pendingProps = properties.filter((p) => p.status === 'pending').length;

  return (
    <div className="space-y-5">
      {/* Host card */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white text-2xl font-extrabold shrink-0">
            {profile.businessName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-extrabold text-lg sm:text-2xl text-savanna-900">
                  {profile.businessName}
                </h2>
                <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin size={14} /> {profile.address}
                </p>
              </div>
              {profile.verified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold shrink-0">
                  <CheckCircle size={14} /> Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold shrink-0">
                  <Clock size={14} /> Pending
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {profile.bio}
            </p>
          </div>
        </div>

        {/* Contact & Business details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5 pt-5 border-t border-savanna-100">
          <InfoRow icon={Phone} label="Phone" value={profile.phone} />
          <InfoRow icon={Mail} label="Email" value={profile.email} />
          <InfoRow icon={FileText} label="Tax ID" value={profile.taxId} />
          <InfoRow icon={FileText} label="License" value={profile.licenseNumber} />
          <InfoRow icon={CreditCard} label="Bank" value={profile.bankName} />
          <InfoRow icon={CreditCard} label="Account" value={profile.bankAccount} />
          <InfoRow icon={Phone} label="Mobile Money" value={profile.mobileMoney} />
          <InfoRow icon={Clock} label="Joined" value={new Date(profile.joinedAt).toLocaleDateString()} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Properties" value={properties.length} icon={BedDouble} color="bg-savanna-100 text-savanna-700" sub={`${pendingProps} pending`} />
        <StatCard label="Workers" value={workers.length} icon={Users} color="bg-ocean-100 text-ocean-700" />
        <StatCard label="Bookings" value={totalBookings} icon={Clock} color="bg-amber-100 text-amber-700" />
        <StatCard label="Total Revenue" value={formatMoney(totalRevenue, 'USD')} icon={CreditCard} color="bg-emerald-100 text-emerald-700" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link to="/admin/properties" className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-savanna-100 flex items-center justify-center text-savanna-700">
            <BedDouble size={20} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm text-savanna-900">All Properties</div>
            <div className="text-xs text-slate-500">View & verify</div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </Link>
        <Link to="/admin/bookings" className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-ocean-100 flex items-center justify-center text-ocean-700">
            <Clock size={20} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm text-savanna-900">Bookings</div>
            <div className="text-xs text-slate-500">All visitor bookings</div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </Link>
        <Link to="/admin/payments" className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
            <CreditCard size={20} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm text-savanna-900">Payments</div>
            <div className="text-xs text-slate-500">All transactions</div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </Link>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={14} className="text-savanna-600 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <div className="text-[10px] text-slate-500 uppercase tracking-wide">{label}</div>
        <div className="text-xs sm:text-sm font-semibold text-savanna-900 truncate">{value}</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, sub }: {
  label: string;
  value: string | number;
  icon: typeof Users;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${color}`}>
        <Icon size={20} />
      </div>
      <div className="text-base sm:text-xl font-extrabold text-savanna-900">{value}</div>
      <div className="text-[11px] text-slate-500">{label}</div>
      {sub && <div className="text-[10px] text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}