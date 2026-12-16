import { Calendar, Users, CheckCircle, XCircle, Building2, DollarSign } from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../lib/utils';
import { Link } from 'react-router-dom';

export default function AdminBookings() {
  const { properties, bookings, updateBooking } = useHost();
  const { currency } = useApp();

  const totalRevenue = bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').reduce((s, b) => s + b.total, 0);
  const totalCommission = bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').reduce((s, b) => s + b.commission, 0);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Total Bookings</div>
          <div className="text-xl font-extrabold text-savanna-900">{bookings.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Pending</div>
          <div className="text-xl font-extrabold text-amber-700">
            {bookings.filter((b) => b.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Total Revenue</div>
          <div className="text-lg font-extrabold text-emerald-700">{formatMoney(totalRevenue, currency)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-4">
          <div className="text-xs text-slate-500">Platform Commission</div>
          <div className="text-lg font-extrabold text-savanna-900">{formatMoney(totalCommission, currency)}</div>
        </div>
      </div>

      {/* Bookings list */}
      <div>
        <h2 className="font-bold text-base sm:text-lg text-savanna-900 mb-3 flex items-center gap-2">
          <Calendar size={18} className="text-savanna-600" /> All Bookings ({bookings.length})
        </h2>
        {bookings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <Calendar size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">No bookings yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => {
              const prop = properties.find((p) => p.id === b.propertyId);
              return (
                <div key={b.id} className="bg-white rounded-2xl border border-savanna-200 p-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center text-white font-bold shrink-0">
                      {b.touristName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm sm:text-base text-savanna-900">
                        {b.touristName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {prop?.name ?? 'Unknown'} · {b.touristEmail}
                      </div>
                      <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                        <span className="flex items-center gap-1"><Calendar size={12} /> {b.checkIn} → {b.checkOut}</span>
                        <span className="flex items-center gap-1"><Users size={12} /> {b.guests} guests · {b.nights} nights</span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                        <span className="text-slate-500">Total: <span className="font-bold text-savanna-900">{formatMoney(b.total, currency)}</span></span>
                        <span className="text-slate-500">Commission: <span className="font-semibold text-red-600">−{formatMoney(b.commission, currency)}</span></span>
                        <span className="text-slate-500">Host earns: <span className="font-bold text-emerald-700">{formatMoney(b.netEarning, currency)}</span></span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0 mt-2 sm:mt-0">
                      {b.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => updateBooking({ ...b, status: 'confirmed' })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                          >
                            <CheckCircle size={14} /> Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBooking({ ...b, status: 'cancelled' })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                          >
                            <XCircle size={14} /> Cancel
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}