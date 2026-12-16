/* ================================================================== */
/*  GUIDE PAGE WRAPPER                                                 */
/*  Header + sub-nav for all guide sub-pages                           */
/* ================================================================== */

import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ArrowLeft, Briefcase, LayoutDashboard, Users, Ticket, Map,
  DollarSign, Receipt, TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Container from '../../components/Container';

/* ================================================================== */
/*  TABS                                                               */
/* ================================================================== */

const tabs = [
  { to: '/guide/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/guide/visitors', label: 'Visitors', icon: Users },
  { to: '/guide/requests', label: 'Trip Requests', icon: Ticket },
  { to: '/guide/places', label: 'Places', icon: Map },
  { to: '/guide/payments', label: 'Payments', icon: DollarSign },
  { to: '/guide/earnings', label: 'Earnings', icon: TrendingUp },
  { to: '/guide/billing', label: 'Billing', icon: Receipt },
];

/* ================================================================== */
/*  PROPS                                                              */
/* ================================================================== */

interface GuidePageProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  children: ReactNode;
}

/* ================================================================== */
/*  COMPONENT                                                          */
/* ================================================================== */

export default function GuidePage({
  title,
  description,
  icon: Icon = Briefcase,
  children,
}: GuidePageProps) {
  const { user } = useAuth();

  return (
    <Container className="py-6 sm:py-8">
      {/* ============ HEADER ============ */}
      <div className="mb-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs sm:text-sm text-savanna-700 hover:underline mb-2"
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center">
            <Icon size={20} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">
              {title}
            </h1>
            <p className="text-sm text-slate-500">
              {description || `Signed in as ${user?.name || 'Guide'}`}
            </p>
          </div>
        </div>
      </div>

      {/* ============ SUB-NAV ============ */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {tabs.map(({ to, label, icon: TabIcon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                isActive
                  ? 'bg-savanna-600 text-white shadow-sm'
                  : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
              }`
            }
          >
            <TabIcon size={15} /> {label}
          </NavLink>
        ))}
      </div>

      {/* ============ PAGE CONTENT ============ */}
      {children}
    </Container>
  );
}