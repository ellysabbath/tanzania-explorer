import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Compass, Map, Calculator, Route, Users, BedDouble, Info,
  Shield, Briefcase, Building2, ChevronRight, Home,
  TrendingUp, DollarSign, Calendar, User as UserIcon,
  MessageCircle, CreditCard, FileCheck, Star,
  HandCoins, Receipt, Users as UsersIcon,
  Wallet, Ticket, LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHost } from '../context/HostContext';
import { usePayments } from '../context/PaymentContext';

/* ------------------------------------------------------------------ */
/*  NAV CONFIG                                                         */
/* ------------------------------------------------------------------ */

const publicNav = [
  { to: '/discover', label: 'Discover', icon: Map },
  { to: '/planner', label: 'Budget Planner', icon: Calculator },
  { to: '/itinerary', label: 'Itinerary', icon: Route },
  { to: '/guides', label: 'Guides', icon: Users },
  { to: '/stays', label: 'Stays', icon: BedDouble },
  { to: '/info', label: 'Travel Info', icon: Info },
];

const touristNav = [
  { to: '/tourist/payments', label: 'My Wallet', icon: Wallet },
  { to: '/tourist/billing', label: 'Billing History', icon: Receipt },
];

const guideNav = [
  { to: '/guide/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/guide/visitors', label: 'Visitors', icon: Users },
  { to: '/guide/requests', label: 'Trip Requests', icon: Ticket },
  { to: '/guide/places', label: 'Places', icon: Map },
  { to: '/guide/payments', label: 'Payments', icon: DollarSign },
  { to: '/guide/earnings', label: 'Earnings', icon: TrendingUp },
  { to: '/guide/billing', label: 'Billing', icon: Receipt },
];

const hostNav = [
  { to: '/host/overview', label: 'Overview', icon: TrendingUp },
  { to: '/host/finance', label: 'Revenue & Costs', icon: DollarSign },
  { to: '/host/properties', label: 'Properties', icon: BedDouble },
  { to: '/host/bookings', label: 'Bookings', icon: Calendar },
  { to: '/host/workers', label: 'Workers', icon: Users },
  { to: '/host/messages', label: 'Messages', icon: MessageCircle },
  { to: '/host/billing', label: 'Billing History', icon: Receipt },
  { to: '/host/payments', label: 'Payments', icon: CreditCard },
  { to: '/host/info', label: 'Host Info', icon: UserIcon },
];

const adminNav = [
  { to: '/admin/overview', label: 'Overview', icon: TrendingUp },
  { to: '/admin/users', label: 'Users', icon: UsersIcon },
  { to: '/admin/host-verification', label: 'Host Verification', icon: Shield },
  { to: '/admin/hosts', label: 'Hosts', icon: Building2 },
  { to: '/admin/properties', label: 'Properties', icon: FileCheck },
  { to: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { to: '/admin/payments', label: 'Payments', icon: DollarSign },
  { to: '/admin/billing', label: 'Billing History', icon: Receipt },
  { to: '/admin/tithes', label: 'Tithes & Offerings', icon: HandCoins },
  { to: '/admin/guides', label: 'Guides', icon: Users },
  { to: '/admin/places', label: 'Places', icon: Star },
];

const dashboardFor = (role: string) => {
  switch (role) {
    case 'admin':
      return { to: '/admin/overview', label: 'Admin Panel', icon: Shield };
    case 'guide':
      return { to: '/guide/overview', label: 'Guide Dashboard', icon: Briefcase }; // ✅ FIXED
    case 'host':
      return { to: '/host/overview', label: 'Host Dashboard', icon: Building2 };
    default:
      return { to: '/dashboard/tourist', label: 'My Dashboard', icon: Compass };
  }
};

const roleIcon = (role: string) => {
  switch (role) {
    case 'admin':
      return Shield;
    case 'guide':
      return Briefcase;
    case 'host':
      return Building2;
    default:
      return Compass;
  }
};

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

interface SidebarProps {
  open: boolean;
  setOpen: (v: boolean) => void;
}

export default function Sidebar({ open, setOpen }: SidebarProps) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { properties, bookings } = useHost();
  const { isPropertyPaid } = usePayments();

  /* ---- body scroll lock for mobile drawer ---- */
  useEffect(() => {
    if (open && typeof window !== 'undefined' && window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  /* ---- auto-close drawer on route change (mobile) ---- */
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const closeOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setOpen(false);
    }
  };

  if (!user) return null;

  const dashboard = dashboardFor(user.role);
  const RoleIcon = roleIcon(user.role);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(to + '/');
  };

  const dashboardActive =
    pathname === dashboard.to ||
    (user.role === 'host' && pathname.startsWith('/host')) ||
    (user.role === 'admin' && pathname.startsWith('/admin')) ||
    (user.role === 'guide' && pathname.startsWith('/guide')) ||           // ✅ FIXED
    (user.role === 'tourist' && pathname.startsWith('/dashboard/tourist'));

  /* ---- badges ---- */
  const pendingProperties = properties.filter((p) => p.status === 'pending').length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const unpaidProperties = properties.filter((p) => !isPropertyPaid(p.id)).length;

  const badgeFor = (to: string): number => {
    if (user.role === 'host') {
      if (to === '/host/bookings') return pendingBookings;
      if (to === '/host/payments') return unpaidProperties;
    }
    if (user.role === 'admin') {
      if (to === '/admin/properties') return pendingProperties;
      if (to === '/admin/bookings') return pendingBookings;
    }
    return 0;
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 top-14 sm:top-16 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-14 sm:top-16 z-40
          h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)]
          bg-white border-r border-savanna-200 shadow-xl
          flex flex-col overflow-hidden
          transition-[transform,width] duration-300 ease-in-out
          ${open ? 'translate-x-0 w-64' : '-translate-x-full w-64'}
          ${open ? 'lg:w-64' : 'lg:translate-x-0 lg:w-[68px]'}
        `}
        aria-label="Main navigation"
      >
        {/* ============ SCROLLABLE NAV ============ */}
        <nav className="sidebar-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain py-3 px-2 space-y-1">
          {/* ROLE DASHBOARD LINK */}
          <SidebarLink
            to={dashboard.to}
            label={dashboard.label}
            icon={dashboard.icon}
            active={dashboardActive}
            open={open}
            onClick={closeOnMobile}
            accent
          />

          {/* ============ TOURIST SUB-NAV ============ */}
          {user.role === 'tourist' && (
            <>
              <div className="my-2 mx-2 border-t border-savanna-100" />
              <div className={`px-3 pb-1 ${open ? '' : 'lg:hidden'}`}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Tourist Menu
                </span>
              </div>
              {touristNav.map(({ to, label, icon }) => (
                <SidebarLink
                  key={to}
                  to={to}
                  label={label}
                  icon={icon}
                  active={isActive(to)}
                  open={open}
                  onClick={closeOnMobile}
                  small
                />
              ))}
            </>
          )}

          {/* ============ GUIDE SUB-NAV ============ */}
          {user.role === 'guide' && (
            <>
              <div className="my-2 mx-2 border-t border-savanna-100" />
              <div className={`px-3 pb-1 ${open ? '' : 'lg:hidden'}`}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Guide Menu
                </span>
              </div>
              {guideNav.map(({ to, label, icon }) => (
                <SidebarLink
                  key={to}
                  to={to}
                  label={label}
                  icon={icon}
                  active={isActive(to)}
                  open={open}
                  onClick={closeOnMobile}
                  small
                />
              ))}
            </>
          )}

          {/* ============ HOST SUB-NAV ============ */}
          {user.role === 'host' && (
            <>
              <div className="my-2 mx-2 border-t border-savanna-100" />
              <div className={`px-3 pb-1 ${open ? '' : 'lg:hidden'}`}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Host Menu
                </span>
              </div>
              {hostNav.map(({ to, label, icon }) => (
                <SidebarLink
                  key={to}
                  to={to}
                  label={label}
                  icon={icon}
                  active={isActive(to)}
                  open={open}
                  onClick={closeOnMobile}
                  badge={badgeFor(to)}
                  small
                />
              ))}
            </>
          )}

          {/* ============ ADMIN SUB-NAV ============ */}
          {user.role === 'admin' && (
            <>
              <div className="my-2 mx-2 border-t border-savanna-100" />
              <div className={`px-3 pb-1 ${open ? '' : 'lg:hidden'}`}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Admin Menu
                </span>
              </div>
              {adminNav.map(({ to, label, icon }) => (
                <SidebarLink
                  key={to}
                  to={to}
                  label={label}
                  icon={icon}
                  active={isActive(to)}
                  open={open}
                  onClick={closeOnMobile}
                  badge={badgeFor(to)}
                  small
                />
              ))}
            </>
          )}

          {/* ============ PUBLIC NAV ============ */}
          <div className="my-2 mx-2 border-t border-savanna-100" />
          {publicNav.map(({ to, label, icon }) => (
            <SidebarLink
              key={to}
              to={to}
              label={label}
              icon={icon}
              active={isActive(to)}
              open={open}
              onClick={closeOnMobile}
            />
          ))}
        </nav>

        {/* Role footer */}
        <div
          className={`border-t border-savanna-100 p-2 shrink-0 ${
            open ? '' : 'lg:flex lg:justify-center'
          }`}
        >
          {open ? (
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-savanna-50">
              <div className="w-8 h-8 rounded-lg bg-white border border-savanna-200 flex items-center justify-center shrink-0">
                <RoleIcon size={16} className="text-savanna-700" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-savanna-900 capitalize">
                  {user.role}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {user.name}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="hidden lg:flex w-9 h-9 rounded-lg bg-savanna-50 items-center justify-center"
              title={`${user.role}: ${user.name}`}
            >
              <RoleIcon size={16} className="text-savanna-700" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  SidebarLink                                                        */
/* ------------------------------------------------------------------ */

interface SidebarLinkProps {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  active: boolean;
  open: boolean;
  onClick: () => void;
  accent?: boolean;
  small?: boolean;
  badge?: number;
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  active,
  open,
  onClick,
  accent = false,
  small = false,
  badge = 0,
}: SidebarLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      title={!open ? label : undefined}
      className={`
        group flex items-center gap-3 rounded-xl font-medium
        transition-all duration-150
        ${small ? 'text-[13px]' : 'text-sm'}
        ${open ? 'px-3 py-2.5' : 'px-3 py-2.5 lg:justify-center lg:px-0'}
        ${small && open ? 'pl-6' : ''}
        ${
          active
            ? accent
              ? 'bg-gradient-to-r from-savanna-600 to-amber-600 text-white shadow-sm'
              : 'bg-savanna-600 text-white shadow-sm'
            : accent
              ? 'text-savanna-800 bg-savanna-50 hover:bg-savanna-100'
              : 'text-slate-600 hover:bg-savanna-50 hover:text-savanna-800'
        }
      `}
    >
      <Icon size={small ? 15 : 18} className="shrink-0" />
      {open && (
        <>
          <span className="whitespace-nowrap flex-1 truncate">{label}</span>
          {badge > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
              {badge}
            </span>
          )}
          {active && badge === 0 && (
            <ChevronRight size={small ? 12 : 14} className="shrink-0 opacity-70" />
          )}
        </>
      )}
    </Link>
  );
}