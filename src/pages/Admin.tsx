import { useState } from 'react';
import {
  Shield, Map, Users, TrendingUp, Bell, Edit, Trash2, Plus,
  CheckCircle, XCircle, BedDouble, Clock,
} from 'lucide-react';
import { places, guides } from '../data/demoData';
import { demoHostProperties } from '../data/dashboardData';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../lib/utils';
import Container from '../components/Container';

type Tab = 'overview' | 'places' | 'guides' | 'verifications' | 'bookings';

export default function Admin() {
  const [tab, setTab] = useState<Tab>('overview');
  const { bookings, currency } = useApp();

  // Pending items za demo
  const pendingProperties = demoHostProperties.filter((p) => p.status === 'pending');
  const pendingGuides = guides.slice(0, 1); // demo: 1 guide pending

  const tabs: { id: Tab; label: string; icon: typeof Shield }[] = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'places', label: 'Places', icon: Map },
    { id: 'guides', label: 'Guides', icon: Users },
    { id: 'verifications', label: 'Verifications', icon: Shield },
    { id: 'bookings', label: 'Bookings', icon: BedDouble },
  ];

  return (
    <Container className="py-6 sm:py-8">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="text-savanna-600" size={28} />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">Admin Panel</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition relative ${
              tab === id
                ? 'bg-savanna-600 text-white shadow-sm'
                : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
            }`}
          >
            <Icon size={15} /> {label}
            {id === 'verifications' && (pendingProperties.length + pendingGuides.length) > 0 && (
              <span className="ml-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {pendingProperties.length + pendingGuides.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Total Places', value: places.length },
              { label: 'Total Guides', value: guides.length },
              { label: 'Total Bookings', value: bookings.length },
              { label: 'Revenue (est)', value: formatMoney(bookings.reduce((s, b) => s + b.total, 0), currency) },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
                <div className="text-xs sm:text-sm text-slate-500">{s.label}</div>
                <div className="text-xl sm:text-2xl font-extrabold text-savanna-900 mt-1">{s.value}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
              <Bell size={18} className="text-savanna-600" /> Send Push Notification
            </h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                placeholder="New place added: Lake Natron — Flamingos!"
                className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
              <button onClick={() => alert('Notification sent (demo)')} className="px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition">
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'places' && (
        <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-savanna-100 flex items-center justify-between">
            <h2 className="font-bold text-sm sm:text-base text-savanna-900">Manage Places</h2>
            <button onClick={() => alert('Add place — demo only')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-savanna-600 text-white text-xs sm:text-sm font-semibold hover:bg-savanna-700 transition">
              <Plus size={14} /> Add Place
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm min-w-[600px]">
              <thead className="bg-savanna-50">
                <tr>
                  <th className="text-left px-3 sm:px-5 py-2.5 font-semibold text-savanna-900">Place</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-savanna-900">Region</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-savanna-900">Category</th>
                  <th className="text-right px-3 py-2.5 font-semibold text-savanna-900">Non-Res Fee</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-savanna-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {places.map((p) => (
                  <tr key={p.id} className="border-t border-savanna-100">
                    <td className="px-3 sm:px-5 py-2.5 font-medium text-savanna-900">{p.name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{p.region}</td>
                    <td className="px-3 py-2.5"><span className="text-[10px] bg-savanna-100 text-savanna-800 px-2 py-0.5 rounded-full capitalize">{p.category}</span></td>
                    <td className="px-3 py-2.5 text-right font-semibold">${p.entryFees.nonResident}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-center gap-1">
                        <button onClick={() => alert('Edit — demo')} className="p-1.5 rounded-lg hover:bg-savanna-50 text-savanna-600"><Edit size={14} /></button>
                        <button onClick={() => alert('Delete — demo')} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'guides' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {guides.map((g) => (
            <div key={g.id} className="bg-white rounded-2xl border border-savanna-200 p-4 flex items-center gap-3">
              <img src={g.photo} alt={g.name} className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-savanna-900 text-sm truncate">{g.name}</div>
                <div className="text-xs text-slate-500">{g.experience} yrs · ⭐ {g.rating}</div>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold shrink-0">Verified</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'verifications' && (
        <div className="space-y-6">
          {/* Pending properties */}
          <div>
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
              <BedDouble size={18} className="text-savanna-600" /> Pending Properties ({pendingProperties.length})
            </h2>
            {pendingProperties.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-2xl border border-dashed border-savanna-300">
                <CheckCircle size={32} className="mx-auto text-emerald-400 mb-2" />
                <p className="text-slate-500 text-sm">Zote zime-verify! 🎉</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingProperties.map((p) => (
                  <div key={p.id} className="bg-white rounded-2xl border border-savanna-200 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-full sm:w-16 h-32 sm:h-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-savanna-900">{p.name}</div>
                      <div className="text-xs text-slate-500 capitalize">{p.type} · {formatMoney(p.pricePerNight, currency)}/night</div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => alert('Property approved! (demo)')}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                      >
                        <CheckCircle size={14} /> Approve
                      </button>
                      <button
                        onClick={() => alert('Property rejected! (demo)')}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending guides */}
          <div>
            <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
              <Users size={18} className="text-savanna-600" /> Pending Guides ({pendingGuides.length})
            </h2>
            <div className="space-y-3">
              {pendingGuides.map((g) => (
                <div key={g.id} className="bg-white rounded-2xl border border-savanna-200 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <img src={g.photo} alt={g.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-savanna-900">{g.name}</div>
                    <div className="text-xs text-slate-500">{g.experience} yrs · {g.languages.join(', ')}</div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button onClick={() => alert('Guide approved! (demo)')} className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition">
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button onClick={() => alert('Guide rejected! (demo)')} className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition">
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-savanna-100">
            <h2 className="font-bold text-sm sm:text-base text-savanna-900">All Bookings ({bookings.length})</h2>
          </div>
          {bookings.length === 0 ? (
            <div className="p-10 text-center">
              <Clock size={36} className="mx-auto text-savanna-300 mb-2" />
              <p className="text-slate-500 text-sm">Hakuna bookings bado.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm min-w-[600px]">
                <thead className="bg-savanna-50">
                  <tr>
                    <th className="text-left px-3 sm:px-5 py-2.5 font-semibold text-savanna-900">Tourist</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-savanna-900">Date</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-savanna-900">People</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-savanna-900">Total</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-savanna-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-t border-savanna-100">
                      <td className="px-3 sm:px-5 py-2.5 font-medium text-savanna-900">{b.touristName ?? 'Guest'}</td>
                      <td className="px-3 py-2.5 text-slate-600">{b.date}</td>
                      <td className="px-3 py-2.5 text-slate-600">{b.people}</td>
                      <td className="px-3 py-2.5 text-right font-semibold">{formatMoney(b.total, currency)}</td>
                      <td className="px-3 py-2.5 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                          b.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                          'bg-red-100 text-red-800'
                        }`}>{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Container>
  );
}