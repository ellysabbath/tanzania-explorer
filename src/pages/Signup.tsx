import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, User as UserIcon, Mail, Lock, Shield, Users, BedDouble } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types';
import { uid } from '../lib/utils';

const roleOptions = [
  { value: 'tourist' as const, label: 'Tourist', desc: 'I want to travel', icon: UserIcon },
  { value: 'guide' as const, label: 'Tour Guide', desc: 'I offer tours', icon: Users },
  { value: 'host' as const, label: 'Host', desc: 'I have accommodation', icon: BedDouble },
];

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'tourist' as User['role'] });

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return alert('Fill all fields');
    const user: User = {
      id: uid(),
      name: form.name,
      email: form.email,
      role: form.role,
      language: 'English',
      currency: 'USD',
      budgetType: 'mid',
      interests: [],
      travelStyle: 'Solo',
    };
    login(user);
    switch (form.role) {
      case 'admin': navigate('/admin'); break;
      case 'guide': navigate('/dashboard/guide'); break;
      case 'host': navigate('/dashboard/host'); break;
      default: navigate('/dashboard/tourist');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-savanna-200 p-6 sm:p-8 shadow-lg">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center mx-auto mb-3">
            <Compass className="text-white" size={28} />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-savanna-900">Create Account</h1>
          <p className="text-slate-500 text-sm mt-1">Start your journey</p>
        </div>
        <form onSubmit={handle} className="space-y-4">
          {/* Role picker */}
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-2">I am a...</label>
            <div className="grid grid-cols-3 gap-2">
              {roleOptions.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, role: value })}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition ${
                    form.role === value
                      ? 'border-savanna-500 bg-savanna-50'
                      : 'border-savanna-200 hover:border-savanna-300'
                  }`}
                >
                  <Icon size={20} className={form.role === value ? 'text-savanna-600' : 'text-slate-400'} />
                  <span className={`text-xs font-semibold ${form.role === value ? 'text-savanna-900' : 'text-slate-600'}`}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">Full Name</label>
            <div className="relative">
              <UserIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-savanna-900 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400" />
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-savanna-600 text-white font-bold hover:bg-savanna-700 transition">Create Account</button>
        </form>
        <div className="text-center text-sm text-slate-500 mt-4">
          Already have an account? <Link to="/login" className="text-savanna-700 font-semibold hover:underline">Sign In</Link>
        </div>
      </div>
    </div>
  );
}