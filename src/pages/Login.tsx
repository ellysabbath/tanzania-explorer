import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Mail,
  Lock,
  KeyRound,
  User as UserIcon,
  Briefcase,
  Building2,
  Shield,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useActivity } from '../context/ActivityContext';
import { useUsers } from '../context/UsersContext';
import type { User } from '../types';
import { uid } from '../lib/utils';

/* ================================================================== */
/*  DEMO ACCOUNTS (shown at the bottom of the card)                    */
/* ================================================================== */

const demoAccounts: {
  role: User['role'];
  label: string;
  email: string;
  icon: typeof UserIcon;
  color: string;
}[] = [
  {
    role: 'tourist',
    label: 'Tourist',
    email: 'any@email.com',
    icon: UserIcon,
    color: 'text-ocean-600',
  },
  {
    role: 'guide',
    label: 'Guide',
    email: 'guide@tx.com',
    icon: Briefcase,
    color: 'text-pink-600',
  },
  {
    role: 'host',
    label: 'Host',
    email: 'host@tx.com',
    icon: Building2,
    color: 'text-emerald-600',
  },
  {
    role: 'admin',
    label: 'Admin',
    email: 'admin@tx.com',
    icon: Shield,
    color: 'text-savanna-700',
  },
];

/* ================================================================== */
/*  LOGIN PAGE                                                         */
/* ================================================================== */

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { log } = useActivity();
  const { detectAndSaveDevice } = useUsers();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    /* Determine role from email (demo logic) */
    let role: User['role'] = 'tourist';
    if (email === 'admin@tx.com') role = 'admin';
    else if (email === 'guide@tx.com') role = 'guide';
    else if (email === 'host@tx.com') role = 'host';

    /* Build a demo user */
    const user: User = {
      id: uid(),
      name: email.split('@')[0],
      email,
      role,
      language: 'English',
      currency: 'USD',
      budgetType: 'mid',
      interests: [],
      travelStyle: 'Solo',
    };

    /* Log the user in */
    login(user);

    /* Save device + log activity */
    detectAndSaveDevice(user.id);
    log('login', 'Signed in', {
      description: `as ${role}`,
    });

    /* Redirect to their role dashboard */
    switch (role) {
      case 'admin':
        navigate('/admin');
        break;
      case 'guide':
        navigate('/dashboard/guide');
        break;
      case 'host':
        navigate('/host/overview');
        break;
      default:
        navigate('/dashboard/tourist');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-savanna-200 p-6 sm:p-8 shadow-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center mx-auto mb-3">
            <Compass className="text-white" size={28} />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-savanna-900">
            Welcome Back
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Sign in to your account
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-xl mb-4 flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span className="flex-1">{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handle} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition"
          >
            Sign In
          </button>
        </form>

        {/* Sign up link */}
        <div className="text-center text-sm text-slate-500 mt-4">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="text-savanna-700 font-semibold hover:underline"
          >
            Sign Up
          </Link>
        </div>

        {/* Demo credentials */}
        <div className="mt-5 p-3 bg-savanna-50 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-savanna-900">
            <KeyRound size={13} className="text-savanna-700" />
            Demo Accounts
          </div>
          <div className="space-y-1">
            {demoAccounts.map(({ role, label, email: demoEmail, icon: Icon, color }) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setEmail(demoEmail);
                  setPassword('password');
                  setError('');
                }}
                className="w-full flex items-center gap-2 text-xs text-slate-600 hover:bg-white rounded-lg px-2 py-1.5 transition text-left"
              >
                <Icon size={14} className={`${color} shrink-0`} />
                <span className="font-medium">{label}:</span>
                <span className="font-mono text-savanna-800">{demoEmail}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}