import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  TrendingUp, DollarSign, BedDouble, Calendar, User, Users,
  CheckCircle, ArrowLeft, MessageCircle, CreditCard, Building2,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import Container from '../../components/Container';

const tabs = [
  { to: '/host/overview', label: 'Overview', icon: TrendingUp },
  { to: '/host/finance', label: 'Revenue & Costs', icon: DollarSign },
  { to: '/host/properties', label: 'My Properties', icon: BedDouble },
  { to: '/host/bookings', label: 'Bookings', icon: Calendar },
  { to: '/host/workers', label: 'Workers', icon: Users },
  { to: '/host/messages', label: 'Messages', icon: MessageCircle },
  { to: '/host/payments', label: 'Payments', icon: CreditCard },
  { to: '/host/info', label: 'Host Info', icon: User },
];

export default function HostLayout() {
  const { profile, bookings, properties } = useHost();
  const { isPropertyPaid } = usePayments();

  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const unpaidProperties = properties.filter((p) => !isPropertyPaid(p.id)).length;

  return (
    <Container className="py-6 sm:py-8">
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
              <Building2 className="text-savanna-600" size={28} />
              Host Dashboard
            </h1>
            <p className="text-slate-500 text-sm sm:text-base mt-1">
              {profile.businessName}
            </p>
          </div>
          {profile.verified && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold self-start sm:self-auto">
              <CheckCircle size={14} /> Verified Host
            </span>
          )}
        </div>
      </div>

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
            {to === '/host/bookings' && pendingBookings > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingBookings}
              </span>
            )}
            {to === '/host/payments' && unpaidProperties > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unpaidProperties}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </Container>
  );
}