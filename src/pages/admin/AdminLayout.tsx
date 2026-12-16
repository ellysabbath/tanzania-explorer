import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Shield, Users, Building2, FileCheck, Calendar, DollarSign,
  TrendingUp, ArrowLeft, Briefcase, MessageSquare,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import Container from '../../components/Container';

const tabs = [
  { to: '/admin/overview', label: 'Overview', icon: TrendingUp },
  { to: '/admin/hosts', label: 'Hosts', icon: Building2 },
  { to: '/admin/properties', label: 'Properties', icon: FileCheck },
  { to: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { to: '/admin/payments', label: 'Payments', icon: DollarSign },
  { to: '/admin/guides', label: 'Guides', icon: Users },
  { to: '/admin/places', label: 'Places', icon: Shield },
];

export default function AdminLayout() {
  const { properties, bookings } = useHost();
  const { payments } = usePayments();

  const pendingProps = properties.filter((p) => p.status === 'pending').length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending').length;

  return (
    <Container className="py-6 sm:py-8">
      {/* Header */}
      <div className="mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs sm:text-sm text-savanna-700 hover:underline mb-2"
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
              <Shield className="text-savanna-600" size={28} /> Admin Panel
            </h1>
            <p className="text-slate-500 text-sm sm:text-base mt-1">
              Manage hosts, properties, bookings, payments & more
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition relative ${
                isActive
                  ? 'bg-savanna-600 text-white shadow-sm'
                  : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
              }`
            }
          >
            <Icon size={15} /> {label}
            {to === '/admin/properties' && pendingProps > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingProps}
              </span>
            )}
            {to === '/admin/bookings' && pendingBookings > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingBookings}
              </span>
            )}
            {to === '/admin/payments' && pendingPayments > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingPayments}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </Container>
  );
}