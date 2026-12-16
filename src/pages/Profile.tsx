import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Globe, Wallet, Heart, Users, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import Container from '../components/Container';

const languages = ['English', 'Kiswahili', 'French', 'German', 'Spanish', 'Chinese'];
const interestsList = ['Beach', 'Safari', 'Mountain', 'Culture', 'Adventure'];
const styles = ['Solo', 'Family', 'Couple', 'Group'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { setCurrency, setLanguage, bookings } = useApp();
  const [params] = useSearchParams();
  const tab = params.get('tab');
  const [editing, setEditing] = useState(tab === 'settings');
  const [form, setForm] = useState(user);

  useEffect(() => {
    if (tab === 'settings') setEditing(true);
  }, [tab]);

  if (!user || !form) return null;

  const save = () => {
    updateUser(form);
    setCurrency(form.currency);
    setLanguage(form.language);
    setEditing(false);
  };

  return (
    <Container className="py-6 sm:py-8 max-w-3xl">
      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6 mb-5 sm:mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white text-2xl sm:text-3xl font-extrabold shrink-0">
            {user.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-savanna-900 truncate">{user.name}</h1>
            <p className="text-slate-500 text-xs sm:text-sm truncate">{user.email}</p>
            <span className="inline-block mt-1 text-[10px] sm:text-xs bg-savanna-100 text-savanna-800 px-2 py-0.5 rounded-full font-semibold capitalize">{user.role}</span>
          </div>
          <button onClick={() => setEditing(!editing)} className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0" title="Edit profile">
            <Edit2 size={20} />
          </button>
        </div>
      </div>

      {/* Settings / preferences */}
      <div id="settings" className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6 space-y-5">
        <h2 className="font-bold text-base sm:text-lg text-savanna-900">Preferences & Settings</h2>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5 flex items-center gap-2"><Globe size={16} /> Language</label>
          <select disabled={!editing} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400">
            {languages.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5 flex items-center gap-2"><Wallet size={16} /> Currency</label>
          <div className="flex gap-2">
            {(['USD', 'TZS', 'EUR'] as const).map((c) => (
              <button key={c} disabled={!editing} onClick={() => setForm({ ...form, currency: c })} className={`flex-1 py-2 rounded-xl font-semibold text-xs sm:text-sm transition disabled:opacity-50 ${form.currency === c ? 'bg-savanna-600 text-white' : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5">Budget Type</label>
          <div className="flex gap-2">
            {(['low', 'mid', 'high'] as const).map((b) => (
              <button key={b} disabled={!editing} onClick={() => setForm({ ...form, budgetType: b })} className={`flex-1 py-2 rounded-xl font-semibold text-xs sm:text-sm capitalize transition disabled:opacity-50 ${form.budgetType === b ? 'bg-savanna-600 text-white' : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'}`}>
                {b === 'mid' ? 'Mid-Range' : b}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5 flex items-center gap-2"><Heart size={16} /> Interests</label>
          <div className="flex flex-wrap gap-2">
            {interestsList.map((i) => {
              const active = form.interests.includes(i);
              return (
                <button key={i} disabled={!editing}
                  onClick={() => setForm({ ...form, interests: active ? form.interests.filter((x) => x !== i) : [...form.interests, i] })}
                  className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition disabled:opacity-50 ${active ? 'bg-savanna-600 text-white' : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'}`}>
                  {i}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-1.5 flex items-center gap-2"><Users size={16} /> Travel Style</label>
          <div className="flex flex-wrap gap-2">
            {styles.map((s) => (
              <button key={s} disabled={!editing} onClick={() => setForm({ ...form, travelStyle: s })} className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition disabled:opacity-50 ${form.travelStyle === s ? 'bg-savanna-600 text-white' : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {editing && (
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2">
            <button onClick={save} className="px-6 py-2.5 rounded-xl bg-savanna-600 text-white text-sm sm:text-base font-semibold hover:bg-savanna-700 transition">Save Changes</button>
            <button onClick={() => { setForm(user); setEditing(false); }} className="px-6 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm sm:text-base font-semibold hover:bg-savanna-50 transition">Cancel</button>
          </div>
        )}
      </div>

      {/* Bookings */}
      {bookings.length > 0 && (
        <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6 mt-5 sm:mt-6">
          <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3">My Bookings</h2>
          <div className="space-y-2">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between bg-savanna-50 rounded-xl p-3 text-xs sm:text-sm gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-savanna-900">Guide #{b.guideId}</div>
                  <div className="text-[11px] sm:text-xs text-slate-500">{b.date} · {b.people} people</div>
                </div>
                <span className="text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-800 uppercase shrink-0">{b.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Container>
  );
}