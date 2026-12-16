/* ================================================================== */
/*  SIGNUP PAGE — international friendly                               */
/* ================================================================== */

import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon, Mail, Lock, Shield, Users, BedDouble, Compass,
  Phone, Globe, MapPin, Eye, EyeOff, CheckCircle, XCircle,
  AlertTriangle, FileText, Info, Gift, ChevronDown, ArrowRight,
  X, ScrollText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useActivity } from '../context/ActivityContext';
import { useUsers } from '../context/UsersContext';
import type { User } from '../types';
import { uid } from '../lib/utils';

/* ================================================================== */
/*  ROLES                                                              */
/* ================================================================== */

const roleOptions = [
  {
    value: 'tourist' as const,
    label: 'Tourist',
    desc: 'I want to travel',
    icon: UserIcon,
  },
  {
    value: 'guide' as const,
    label: 'Tour Guide',
    desc: 'I offer tours',
    icon: Users,
  },
  {
    value: 'host' as const,
    label: 'Host',
    desc: 'I have accommodation',
    icon: BedDouble,
  },
];

/* ================================================================== */
/*  COUNTRIES LIST (subset — add more as needed)                       */
/* ================================================================== */

const countries: { code: string; name: string; dial: string; currency: 'USD' | 'TZS' | 'EUR'; language: string }[] = [
  { code: 'TZ', name: 'Tanzania', dial: '+255', currency: 'TZS', language: 'Kiswahili' },
  { code: 'KE', name: 'Kenya', dial: '+254', currency: 'USD', language: 'English' },
  { code: 'UG', name: 'Uganda', dial: '+256', currency: 'USD', language: 'English' },
  { code: 'RW', name: 'Rwanda', dial: '+250', currency: 'USD', language: 'English' },
  { code: 'US', name: 'United States', dial: '+1', currency: 'USD', language: 'English' },
  { code: 'CA', name: 'Canada', dial: '+1', currency: 'USD', language: 'English' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', currency: 'EUR', language: 'English' },
  { code: 'DE', name: 'Germany', dial: '+49', currency: 'EUR', language: 'German' },
  { code: 'FR', name: 'France', dial: '+33', currency: 'EUR', language: 'French' },
  { code: 'ES', name: 'Spain', dial: '+34', currency: 'EUR', language: 'Spanish' },
  { code: 'IT', name: 'Italy', dial: '+39', currency: 'EUR', language: 'English' },
  { code: 'NL', name: 'Netherlands', dial: '+31', currency: 'EUR', language: 'English' },
  { code: 'CH', name: 'Switzerland', dial: '+41', currency: 'EUR', language: 'German' },
  { code: 'CN', name: 'China', dial: '+86', currency: 'USD', language: 'Chinese' },
  { code: 'IN', name: 'India', dial: '+91', currency: 'USD', language: 'English' },
  { code: 'JP', name: 'Japan', dial: '+81', currency: 'USD', language: 'English' },
  { code: 'KR', name: 'South Korea', dial: '+82', currency: 'USD', language: 'English' },
  { code: 'AU', name: 'Australia', dial: '+61', currency: 'USD', language: 'English' },
  { code: 'NZ', name: 'New Zealand', dial: '+64', currency: 'USD', language: 'English' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', currency: 'USD', language: 'English' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', currency: 'USD', language: 'English' },
  { code: 'BR', name: 'Brazil', dial: '+55', currency: 'USD', language: 'Spanish' },
  { code: 'ZA', name: 'South Africa', dial: '+27', currency: 'USD', language: 'English' },
  { code: 'EG', name: 'Egypt', dial: '+20', currency: 'USD', language: 'English' },
  { code: 'NG', name: 'Nigeria', dial: '+234', currency: 'USD', language: 'English' },
  { code: 'RU', name: 'Russia', dial: '+7', currency: 'EUR', language: 'English' },
  { code: 'TR', name: 'Turkey', dial: '+90', currency: 'EUR', language: 'English' },
  { code: 'MX', name: 'Mexico', dial: '+52', currency: 'USD', language: 'Spanish' },
  { code: 'AR', name: 'Argentina', dial: '+54', currency: 'USD', language: 'Spanish' },
  { code: 'SE', name: 'Sweden', dial: '+46', currency: 'EUR', language: 'English' },
  { code: 'NO', name: 'Norway', dial: '+47', currency: 'EUR', language: 'English' },
  { code: 'DK', name: 'Denmark', dial: '+45', currency: 'EUR', language: 'English' },
];

/* ================================================================== */
/*  PASSWORD STRENGTH CHECK                                            */
/* ================================================================== */

function getPasswordStrength(pw: string): {
  score: number; // 0-4
  label: string;
  color: string;
  bg: string;
} {
  if (!pw) return { score: 0, label: 'Too short', color: 'text-slate-400', bg: 'bg-slate-200' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'text-red-600', bg: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'text-amber-600', bg: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'text-emerald-600', bg: 'bg-emerald-500' };
  return { score: 4, label: 'Strong', color: 'text-emerald-700', bg: 'bg-emerald-600' };
}

/* ================================================================== */
/*  EMAIL VALIDATION                                                   */
/* ================================================================== */

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ================================================================== */
/*  PHONE VALIDATION (very permissive for international)               */
/* ================================================================== */

function isValidPhone(phone: string): boolean {
  // Allow digits, spaces, dashes, parens, plus — must have at least 6 digits
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 15;
}

/* ================================================================== */
/*  TERMS & PRIVACY MODALS                                             */
/* ================================================================== */

function LegalModal({
  type,
  onClose,
}: {
  type: 'terms' | 'privacy';
  onClose: () => void;
}) {
  const title = type === 'terms' ? 'Terms of Service' : 'Privacy Policy';

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="flex items-center gap-2">
            <ScrollText size={20} className="text-savanna-600" />
            <h2 className="font-extrabold text-base sm:text-lg text-savanna-900">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
          {type === 'terms' ? (
            <>
              <p className="text-xs text-slate-500 italic">
                Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
              </p>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">1. Acceptance of Terms</h3>
                <p>
                  By creating an account on Oppulant Travellers ("we", "our", "the platform"),
                  you agree to these Terms of Service. If you do not agree, do not use the
                  platform.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">2. Eligibility</h3>
                <p>
                  You must be at least 18 years of age to register. By creating an account,
                  you confirm that the information you provide is accurate and that you have
                  the legal capacity to enter into this agreement in your jurisdiction.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">3. User Roles</h3>
                <p>
                  The platform serves four roles: Tourists, Tour Guides, Hosts, and
                  Administrators. Each role has specific rights and obligations as described
                  on the platform. You must register under the role that accurately reflects
                  your intended use.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">4. Account Security</h3>
                <p>
                  You are responsible for maintaining the confidentiality of your account
                  credentials and for all activities that occur under your account. Notify us
                  immediately of any unauthorized use.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">5. Payments & Commission</h3>
                <p>
                  A 3% platform commission applies to all bookings made through the platform.
                  Additional fees (property fees, service fees) may apply based on your role.
                  All payments are processed in the currency displayed.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">6. Content & Conduct</h3>
                <p>
                  You agree not to post content that is unlawful, offensive, misleading, or
                  infringes on third-party rights. We reserve the right to remove any content
                  or suspend any account that violates these terms.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">7. Limitation of Liability</h3>
                <p>
                  We act as a marketplace connecting travelers, guides, and hosts. We are not
                  liable for the acts or omissions of any user, nor for any loss or damage
                  arising from your use of the platform, to the maximum extent permitted by
                  law.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">8. Termination</h3>
                <p>
                  You may delete your account at any time. We may suspend or terminate your
                  account if you breach these terms or if required by law.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">9. Governing Law</h3>
                <p>
                  These terms are governed by the laws of the United Republic of Tanzania,
                  without regard to its conflict of law provisions, unless otherwise required
                  by the mandatory laws of your country of residence.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">10. Changes</h3>
                <p>
                  We may update these terms from time to time. Continued use of the platform
                  after changes means you accept the new terms.
                </p>
              </div>

              <div className="bg-savanna-50 rounded-xl p-3 mt-4">
                <p className="text-xs text-slate-600">
                  Questions? Contact us at{' '}
                  <span className="font-semibold text-savanna-800">legal@oppulanttravellers.com</span>
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500 italic">
                Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
              </p>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">1. Information We Collect</h3>
                <p>
                  We collect information you provide directly (name, email, phone, country,
                  role) and data generated by your use of the platform (bookings, payments,
                  activity logs, device information).
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">2. How We Use Your Information</h3>
                <p>
                  We use your data to operate the platform, process payments, verify accounts,
                  improve services, and communicate with you. We do not sell your personal
                  data to third parties.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">3. Data Storage</h3>
                <p>
                  In this demo version, all data is stored locally in your browser
                  (localStorage) and is not transmitted to external servers.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">4. Your Rights</h3>
                <p>
                  You have the right to access, correct, or delete your personal data. You may
                  also withdraw consent for marketing communications at any time.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">5. Cookies & Tracking</h3>
                <p>
                  We use essential cookies/localStorage to maintain your session. Analytics
                  and marketing cookies are optional and used only with your consent.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">6. Data Security</h3>
                <p>
                  We implement industry-standard security measures to protect your data.
                  However, no system is 100% secure, and we cannot guarantee absolute
                  protection.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">7. Children's Privacy</h3>
                <p>
                  The platform is not intended for children under 18. We do not knowingly
                  collect data from minors.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">8. International Transfers</h3>
                <p>
                  If you are outside Tanzania, your data may be transferred to and processed
                  in Tanzania or other countries where we operate. We take measures to ensure
                  adequate protection.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-savanna-900 mb-1">9. Contact</h3>
                <p>
                  For privacy-related requests, contact{' '}
                  <span className="font-semibold text-savanna-800">privacy@oppulanttravellers.com</span>
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { log } = useActivity();
  const { detectAndSaveDevice } = useUsers();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tourist' as User['role'],
    country: 'TZ',
    phone: '',
    referralCode: '',
    agreeTerms: false,
    agreePrivacy: false,
    ageConfirm: false,
    marketingOptIn: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  /* selected country info */
  const country = useMemo(
    () => countries.find((c) => c.code === form.country) || countries[0],
    [form.country]
  );

  const strength = getPasswordStrength(form.password);

  /* ---- update helpers ---- */
  const update = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setError('');
  };

  /* ---- validation ---- */
  const validate = (): string | null => {
    if (!form.name.trim()) return 'Please enter your full name';
    if (form.name.trim().length < 2) return 'Name must be at least 2 characters';
    if (!form.email.trim()) return 'Please enter your email';
    if (!isValidEmail(form.email)) return 'Please enter a valid email address';
    if (!form.password) return 'Please create a password';
    if (form.password.length < 8) return 'Password must be at least 8 characters';
    if (strength.score < 2) return 'Password is too weak — add numbers and uppercase letters';
    if (form.password !== form.confirmPassword) return 'Passwords do not match';
    if (!form.phone.trim()) return 'Please enter your phone number';
    if (!isValidPhone(form.phone)) return 'Please enter a valid phone number (6-15 digits)';
    if (!form.ageConfirm) return 'You must confirm you are 18 or older';
    if (!form.agreeTerms) return 'You must accept the Terms of Service';
    if (!form.agreePrivacy) return 'You must accept the Privacy Policy';
    return null;
  };

  /* ---- submit ---- */
  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    /* Build user */
    const user: User = {
      id: uid(),
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
      language: country.language,
      currency: country.currency,
      budgetType: 'mid',
      interests: [],
      travelStyle: 'Solo',
    };

    /* Log in */
    login(user);

    /* Save device + log activity */
    detectAndSaveDevice(user.id);
    log('login', 'Created account', {
      description: `as ${form.role} · ${country.name}`,
    });

    /* Redirect to role dashboard */
    switch (form.role) {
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

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-savanna-200 p-6 sm:p-8 shadow-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center mx-auto mb-3">
            <Compass className="text-white" size={28} />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-savanna-900">
            Create Your Account
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Join travelers from around the world
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-xl mb-4 flex items-start gap-2">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="shrink-0"
              aria-label="Dismiss error"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <form onSubmit={handle} className="space-y-4">
          {/* ============ ROLE PICKER ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-2">
              I am a...
            </label>
            <div className="grid grid-cols-3 gap-2">
              {roleOptions.map(({ value, label, desc, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update({ role: value })}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition ${
                    form.role === value
                      ? 'border-savanna-500 bg-savanna-50'
                      : 'border-savanna-200 hover:border-savanna-300'
                  }`}
                >
                  <Icon
                    size={20}
                    className={form.role === value ? 'text-savanna-600' : 'text-slate-400'}
                  />
                  <span
                    className={`text-xs font-semibold ${
                      form.role === value ? 'text-savanna-900' : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </span>
                  <span className="text-[10px] text-slate-400 text-center leading-tight">
                    {desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ============ FULL NAME ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <UserIcon
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={form.name}
                onChange={(e) => update({ name: e.target.value })}
                placeholder="Your full name"
                autoComplete="name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
          </div>

          {/* ============ EMAIL ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => update({ email: e.target.value })}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
          </div>

          {/* ============ PHONE ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <div className="w-24 px-3 py-2.5 rounded-xl border border-savanna-200 bg-savanna-50 text-sm font-semibold text-savanna-800 flex items-center justify-center shrink-0">
                {country.dial}
              </div>
              <div className="relative flex-1">
                <Phone
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update({ phone: e.target.value })}
                  placeholder="754 123 456"
                  autoComplete="tel"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
              <Info size={11} />
              Used for verification and booking notifications
            </p>
          </div>

          {/* ============ COUNTRY ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Country of Residence <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Globe
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={form.country}
                onChange={(e) => update({ country: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 appearance-none"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Sets your default currency ({country.currency}) and language (
              {country.language})
            </p>
          </div>

          {/* ============ PASSWORD ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => update({ password: e.target.value })}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-savanna-700 transition"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Strength meter */}
            {form.password && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`flex-1 h-1 rounded-full ${
                        i <= strength.score ? strength.bg : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-[11px] font-semibold ${strength.color}`}>
                    {strength.label}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    8+ chars, uppercase, number, symbol
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ============ CONFIRM PASSWORD ============ */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => update({ confirmPassword: e.target.value })}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 ${
                  form.confirmPassword &&
                  form.password !== form.confirmPassword
                    ? 'border-red-300'
                    : 'border-savanna-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-savanna-700 transition"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                <XCircle size={11} /> Passwords do not match
              </p>
            )}
            {form.confirmPassword && form.password === form.confirmPassword && (
              <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
                <CheckCircle size={11} /> Passwords match
              </p>
            )}
          </div>

          {/* ============ OPTIONAL REFERRAL ============ */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs font-semibold text-savanna-700 hover:underline flex items-center gap-1"
            >
              <Gift size={12} />
              {showAdvanced ? 'Hide' : 'Add'} referral code (optional)
            </button>
            {showAdvanced && (
              <input
                type="text"
                value={form.referralCode}
                onChange={(e) => update({ referralCode: e.target.value })}
                placeholder="Enter referral code"
                className="w-full mt-2 px-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            )}
          </div>

          {/* ============ LEGAL CONSENT ============ */}
          <div className="bg-savanna-50 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="agree-terms"
                checked={form.agreeTerms}
                onChange={(e) => update({ agreeTerms: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded accent-savanna-600 shrink-0"
              />
              <label
                htmlFor="agree-terms"
                className="text-xs text-slate-700 leading-relaxed flex-1"
              >
                I have read and agree to the{' '}
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="text-savanna-700 font-semibold hover:underline"
                >
                  Terms of Service
                </button>
                {' '}and confirm that the information I have provided is accurate.
              </label>
            </div>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="agree-privacy"
                checked={form.agreePrivacy}
                onChange={(e) => update({ agreePrivacy: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded accent-savanna-600 shrink-0"
              />
              <label
                htmlFor="agree-privacy"
                className="text-xs text-slate-700 leading-relaxed flex-1"
              >
                I consent to the processing of my personal data as described in the{' '}
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="text-savanna-700 font-semibold hover:underline"
                >
                  Privacy Policy
                </button>
                .
              </label>
            </div>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="age-confirm"
                checked={form.ageConfirm}
                onChange={(e) => update({ ageConfirm: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded accent-savanna-600 shrink-0"
              />
              <label
                htmlFor="age-confirm"
                className="text-xs text-slate-700 leading-relaxed flex-1"
              >
                I confirm that I am at least <strong>18 years of age</strong>.
              </label>
            </div>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="marketing-opt"
                checked={form.marketingOptIn}
                onChange={(e) => update({ marketingOptIn: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded accent-savanna-600 shrink-0"
              />
              <label
                htmlFor="marketing-opt"
                className="text-xs text-slate-700 leading-relaxed flex-1"
              >
                <span className="text-slate-500">(Optional)</span> Send me travel
                deals, news, and offers by email.
              </label>
            </div>
          </div>

          {/* ============ SUBMIT ============ */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition flex items-center justify-center gap-2"
          >
            Create Account <ArrowRight size={16} />
          </button>

          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            By creating an account, you agree to our{' '}
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="underline hover:text-savanna-700"
            >
              Terms
            </button>
            {' '}and{' '}
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="underline hover:text-savanna-700"
            >
              Privacy Policy
            </button>
            .
          </p>
        </form>

        {/* Sign in link */}
        <div className="text-center text-sm text-slate-500 mt-4">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-savanna-700 font-semibold hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* ============ LEGAL MODALS ============ */}
      {legalModal && (
        <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
      )}
    </div>
  );
}