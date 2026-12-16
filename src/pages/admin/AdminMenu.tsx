import { NavLink, Link } from 'react-router-dom';
import {
  TrendingUp, Building2, FileCheck, Calendar, DollarSign,
  Users, Map, ArrowLeft, Shield,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';

const items = [
  { to: '/admin/overview', label: 'Overview', icon: TrendingUp },
  { to: '/admin/hosts', label: 'Hosts', icon: Building2 },
  { to: '/admin/properties', label: 'Properties', icon: FileCheck },
  { to: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { to: '/admin/payments', label: 'Payments', icon: DollarSign },
  { to: '/admin/guides', label: 'Guides', icon: Users },
  { to: '/admin/places', label: 'Places', icon: Map },
];

export default function AdminMenu() {
  const { properties, bookings } = useHost();
  const { payments } = usePayments();

  const pendingProps = properties.filter((p) => p.status === 'pending').length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending').length;

  const badges: Record<string, number> = {
    '/admin/properties': pendingProps,
    '/admin/bookings': pendingBookings,
    '/admin/payments': pendingPayments,
  };

  return (
    <aside className="bg-white rounded-2xl border border-savanna-200 p-3 lg:sticky lg:top-6 h-fit">
      {/* Header */}
      <div className="flex items-center gap-2 px-2 py-2 mb-2">
        <Shield size={18} className="text-savanna-600" />
        <span className="font-bold text-sm text-savanna-900">Admin Panel</span>
      </div>

      {/* Nav items */}
      <nav className="space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-savanna-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-savanna-50 hover:text-savanna-900'
              }`
            }
          >
            <Icon size={16} className="shrink-0" />
            <span className="flex-1">{label}</span>
            {badges[to] > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {badges[to]}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer link */}
      <div className="mt-3 pt-3 border-t border-savanna-100">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 hover:text-savanna-800 transition"
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>
      </div>
    </aside>
  );
}