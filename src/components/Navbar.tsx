import { Link, useLocation } from 'react-router-dom';
import { Compass, Map, Calculator, Route, Users, BedDouble, Info, User as UserIcon, LogOut, Menu, X, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Home', icon: Compass },
  { to: '/discover', label: 'Discover', icon: Map },
  { to: '/planner', label: 'Budget Planner', icon: Calculator },
  { to: '/itinerary', label: 'Itinerary', icon: Route },
  { to: '/guides', label: 'Guides', icon: Users },
  { to: '/stays', label: 'Stays', icon: BedDouble },
  { to: '/info', label: 'Travel Info', icon: Info },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-savanna-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white font-bold shadow-md group-hover:scale-105 transition-transform">
            T
          </div>
          <span className="font-extrabold text-lg tracking-tight text-savanna-900">
            Tanzania<span className="text-ocean-600">Explorer</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === to
                  ? 'bg-savanna-100 text-savanna-900'
                  : 'text-slate-600 hover:bg-savanna-50 hover:text-savanna-800'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-savanna-50 hover:bg-savanna-100 transition">
                <UserIcon size={16} className="text-savanna-700" />
                <span className="text-sm font-medium text-savanna-900">{user.name}</span>
              </Link>
              <button onClick={logout} className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition shadow-sm">
              Sign In
            </Link>
          )}
          <button className="lg:hidden p-2 rounded-lg hover:bg-savanna-50" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-savanna-200 bg-white px-4 py-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                pathname === to ? 'bg-savanna-100 text-savanna-900' : 'text-slate-600 hover:bg-savanna-50'
              }`}
            >
              <Icon size={18} /> {label}
            </Link>
          ))}
          <div className="pt-2 border-t border-savanna-100">
            {user ? (
              <>
                <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700">
                  <UserIcon size={18} /> Profile ({user.name})
                </Link>
                <button onClick={logout} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 w-full">
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-lg bg-savanna-600 text-white text-sm font-semibold text-center">
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}