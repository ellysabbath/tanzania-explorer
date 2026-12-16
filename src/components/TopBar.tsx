import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass, Map, Calculator, Route, Users, BedDouble, Info,
  User as UserIcon, LogOut, Settings, Menu, X, ChevronDown, Shield,
  Briefcase, Building2, LayoutDashboard, ShoppingCart, Bell,
  Check, CheckCheck, Trash2, Calendar, MapPin, Route as RouteIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useNotifications } from '../context/NotificationContext';
import { places } from '../data/demoData';

/* ------------------------------------------------------------------ */
/*  PUBLIC NAV                                                         */
/* ------------------------------------------------------------------ */

const publicNav = [
  { to: '/', label: 'Home', icon: Compass },
  { to: '/discover', label: 'Discover', icon: Map },
  { to: '/planner', label: 'Budget Planner', icon: Calculator },
  { to: '/itinerary', label: 'Itinerary', icon: Route },
  { to: '/guides', label: 'Guides', icon: Users },
  { to: '/stays', label: 'Stays', icon: BedDouble },
  { to: '/info', label: 'Travel Info', icon: Info },
];

/* ------------------------------------------------------------------ */
/*  ROLE DASHBOARD LINK                                                */
/* ------------------------------------------------------------------ */

const dashboardFor = (role: string) => {
  switch (role) {
    case 'admin':
      return { to: '/admin', label: 'Admin Panel', icon: Shield };
    case 'guide':
      return { to: '/dashboard/guide', label: 'Guide Dashboard', icon: Briefcase };
    case 'host':
      return { to: '/host/overview', label: 'Host Dashboard', icon: Building2 };
    default:
      return { to: '/dashboard/tourist', label: 'My Dashboard', icon: LayoutDashboard };
  }
};

/* ------------------------------------------------------------------ */
/*  TIME AGO HELPER                                                    */
/* ------------------------------------------------------------------ */

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

/* ------------------------------------------------------------------ */
/*  PROPS                                                              */
/* ------------------------------------------------------------------ */

interface TopBarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function TopBar({ sidebarOpen, setSidebarOpen }: TopBarProps) {
  const { user, logout } = useAuth();
  const { itineraries } = useApp();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  /* ---- close dropdowns on outside click ---- */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) setDropdownOpen(false);
      if (cartRef.current && !cartRef.current.contains(target)) setCartOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  /* ---- close all on ESC ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setCartOpen(false);
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* ---- close on route change ---- */
  useEffect(() => {
    setDropdownOpen(false);
    setCartOpen(false);
    setNotifOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  /* ---- lock body scroll for mobile menu ---- */
  useEffect(() => {
    if (!user && mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, user]);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  /* ================================================================ */
  /*  LOGGED OUT — full nav topbar                                    */
  /* ================================================================ */

  if (!user) {
    return (
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-savanna-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 md:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 min-w-0 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white font-bold shadow-md">
              T
            </div>
            <span className="font-extrabold text-sm sm:text-base tracking-tight text-savanna-900 whitespace-nowrap">
              Oppulant<span className="text-ocean-600">Travellers</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {publicNav.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  pathname === to
                    ? 'bg-savanna-100 text-savanna-900'
                    : 'text-slate-600 hover:bg-savanna-50 hover:text-savanna-800'
                }`}
              >
                <Icon size={15} />
                <span className="hidden xl:inline">{label}</span>
              </Link>
            ))}
          </nav>

          {/* Auth buttons */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold text-savanna-800 hover:bg-savanna-50 transition"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-3 sm:px-4 py-2 rounded-lg bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition shadow-sm"
            >
              Sign Up
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-savanna-700 hover:bg-savanna-100 transition shrink-0"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile dropdown nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-savanna-200 bg-white px-3 py-3 space-y-1 max-h-[calc(100dvh-3.5rem)] overflow-y-auto">
            {publicNav.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  pathname === to
                    ? 'bg-savanna-100 text-savanna-900'
                    : 'text-slate-600 hover:bg-savanna-50'
                }`}
              >
                <Icon size={18} /> {label}
              </Link>
            ))}
            <div className="pt-2 mt-2 border-t border-savanna-100 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                className="px-3 py-2.5 rounded-lg text-center text-sm font-semibold text-savanna-800 bg-savanna-50 hover:bg-savanna-100 transition"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-3 py-2.5 rounded-lg text-center bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}
      </header>
    );
  }

  /* ================================================================ */
  /*  LOGGED IN — topbar + cart + notifications + profile             */
  /* ================================================================ */

  const dashboard = dashboardFor(user.role);
  const tripCount = itineraries.length;

  // Compute total days & places for the cart summary
  const totalDays = itineraries.reduce(
    (sum, it) => sum + it.items.reduce((s, i) => s + i.days, 0),
    0
  );

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-savanna-200 shadow-sm">
      <div className="h-14 sm:h-16 flex items-center justify-between px-3 sm:px-5 md:px-6 gap-2">
        {/* Left: sidebar toggle + logo */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg text-savanna-700 hover:bg-savanna-100 transition shrink-0"
            title={sidebarOpen ? 'Close menu' : 'Open menu'}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link to="/" className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white font-bold shadow-md shrink-0">
              T
            </div>
            <span className="font-extrabold text-sm sm:text-base tracking-tight text-savanna-900 whitespace-nowrap hidden xs:inline">
              Oppulant<span className="text-ocean-600">Travellers</span>
            </span>
          </Link>
        </div>

        {/* Right: cart + notifications + profile */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* ============ CART (TRIPS) ============ */}
          <div className="relative" ref={cartRef}>
            <button
              type="button"
              onClick={() => {
                setCartOpen(!cartOpen);
                setNotifOpen(false);
                setDropdownOpen(false);
              }}
              className="relative p-2 rounded-lg text-savanna-700 hover:bg-savanna-100 transition"
              aria-label="My trips"
              aria-expanded={cartOpen}
            >
              <ShoppingCart size={20} />
              {tripCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-savanna-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {tripCount}
                </span>
              )}
            </button>

            {cartOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl border border-savanna-200 shadow-xl z-50 animate-fade-in overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-savanna-100">
                  <div className="flex items-center gap-2">
                    <ShoppingCart size={16} className="text-savanna-600" />
                    <span className="font-bold text-sm text-savanna-900">
                      My Trips ({tripCount})
                    </span>
                  </div>
                  {tripCount > 0 && (
                    <span className="text-[11px] text-slate-500">
                      {totalDays} day{totalDays === 1 ? '' : 's'} total
                    </span>
                  )}
                </div>

                {/* Trips list */}
                {tripCount === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <ShoppingCart
                      size={32}
                      className="mx-auto text-savanna-300 mb-2"
                    />
                    <p className="text-xs text-slate-500">
                      No saved trips yet.
                    </p>
                    <Link
                      to="/discover"
                      onClick={() => setCartOpen(false)}
                      className="inline-block mt-2 text-xs text-savanna-700 font-semibold hover:underline"
                    >
                      Start planning →
                    </Link>
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-savanna-100">
                    {itineraries.map((it) => {
                      const days = it.items.reduce((s, i) => s + i.days, 0);
                      return (
                        <Link
                          key={it.id}
                          to="/itinerary"
                          onClick={() => setCartOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-savanna-50 transition"
                        >
                          <div className="w-10 h-10 rounded-lg bg-savanna-100 flex items-center justify-center shrink-0">
                            <RouteIcon size={18} className="text-savanna-700" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-savanna-900 truncate">
                              {it.name}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="flex items-center gap-1">
                                <MapPin size={11} /> {it.items.length} place
                                {it.items.length === 1 ? '' : 's'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar size={11} /> {days}d
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Footer with Proceed button */}
                {tripCount > 0 && (
                  <div className="p-3 border-t border-savanna-100 bg-savanna-50/50">
                    <Link
                      to="/itinerary"
                      onClick={() => setCartOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-bold hover:bg-savanna-700 transition"
                    >
                      <Check size={16} /> Proceed to Trips
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ============ NOTIFICATIONS ============ */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen(!notifOpen);
                setCartOpen(false);
                setDropdownOpen(false);
              }}
              className="relative p-2 rounded-lg text-savanna-700 hover:bg-savanna-100 transition"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl border border-savanna-200 shadow-xl z-50 animate-fade-in overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-savanna-100">
                  <div className="flex items-center gap-2">
                    <Bell size={16} className="text-savanna-600" />
                    <span className="font-bold text-sm text-savanna-900">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] text-savanna-700 font-semibold hover:underline flex items-center gap-1"
                    >
                      <CheckCheck size={12} /> Mark all read
                    </button>
                  )}
                </div>

                {/* List */}
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Bell
                      size={32}
                      className="mx-auto text-savanna-300 mb-2"
                    />
                    <p className="text-xs text-slate-500">
                      No notifications yet.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-80 overflow-y-auto divide-y divide-savanna-100">
                    {notifications.slice(0, 10).map((n) => {
                      const content = (
                        <div
                          className={`flex items-start gap-3 px-4 py-3 transition ${
                            !n.read ? 'bg-savanna-50/50' : ''
                          } hover:bg-savanna-50 cursor-pointer`}
                          onClick={() => markAsRead(n.id)}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              n.type === 'booking'
                                ? 'bg-emerald-100 text-emerald-700'
                                : n.type === 'review'
                                ? 'bg-amber-100 text-amber-700'
                                : n.type === 'trip'
                                ? 'bg-ocean-100 text-ocean-700'
                                : n.type === 'promo'
                                ? 'bg-pink-100 text-pink-700'
                                : 'bg-savanna-100 text-savanna-700'
                            }`}
                          >
                            <Bell size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`text-sm text-savanna-900 line-clamp-1 ${
                                  !n.read ? 'font-bold' : 'font-medium'
                                }`}
                              >
                                {n.title}
                              </span>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1.5" />
                              )}
                            </div>
                            {n.message && (
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                                {n.message}
                              </p>
                            )}
                            <div className="text-[10px] text-slate-400 mt-1">
                              {timeAgo(n.createdAt)}
                            </div>
                          </div>
                        </div>
                      );
                      return n.link ? (
                        <Link
                          key={n.id}
                          to={n.link}
                          onClick={() => {
                            markAsRead(n.id);
                            setNotifOpen(false);
                          }}
                        >
                          {content}
                        </Link>
                      ) : (
                        <div key={n.id}>{content}</div>
                      );
                    })}
                  </div>
                )}

                {/* Footer */}
                {notifications.length > 0 && (
                  <div className="p-3 border-t border-savanna-100 bg-savanna-50/50">
                    <Link
                      to="/dashboard/tourist?tab=history"
                      onClick={() => setNotifOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-savanna-200 bg-white text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
                    >
                      View full activity history
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ============ PROFILE ============ */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => {
                setDropdownOpen(!dropdownOpen);
                setCartOpen(false);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 p-1 sm:pr-2 rounded-full hover:bg-savanna-50 transition"
              aria-label="Profile menu"
              aria-expanded={dropdownOpen}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white font-bold text-sm ring-2 ring-savanna-100 overflow-hidden shrink-0">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user.name[0]?.toUpperCase()
                )}
              </div>
              <span className="hidden sm:inline text-sm font-semibold text-savanna-900 max-w-[120px] truncate">
                {user.name}
              </span>
              <ChevronDown
                size={16}
                className={`hidden sm:inline text-slate-500 transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-savanna-200 shadow-xl py-2 z-50 animate-fade-in">
                <div className="px-4 py-3 border-b border-savanna-100">
                  <div className="font-bold text-sm text-savanna-900 truncate">
                    {user.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {user.email}
                  </div>
                  <span className="inline-block mt-1.5 text-[10px] bg-savanna-100 text-savanna-800 px-2 py-0.5 rounded-full font-semibold capitalize">
                    {user.role}
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    to={dashboard.to}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-savanna-800 hover:bg-savanna-50 transition"
                  >
                    <dashboard.icon size={17} className="text-savanna-600" />
                    {dashboard.label}
                  </Link>
                </div>

                <div className="border-t border-savanna-100" />

                <div className="py-1">
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-savanna-50 transition"
                  >
                    <UserIcon size={17} className="text-savanna-600" /> Profile
                  </Link>
                  <Link
                    to="/profile?tab=settings"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-savanna-50 transition"
                  >
                    <Settings size={17} className="text-savanna-600" /> Settings
                  </Link>
                </div>

                <div className="border-t border-savanna-100 py-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut size={17} /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}