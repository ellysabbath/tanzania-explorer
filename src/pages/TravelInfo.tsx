import { useState } from 'react';
import { FileText, HeartPulse, DollarSign, CloudSun, BookOpen, AlertTriangle, Phone } from 'lucide-react';
import { travelInfo } from '../data/demoData';
import { useApp } from '../context/AppContext';
import Container from '../components/Container';

export default function TravelInfo() {
  const { currency } = useApp();
  const [amount, setAmount] = useState(100);
  const rate = 2600;

  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900">Travel Information</h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">Everything you need to know before visiting Tanzania</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Visa */}
        <section className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
          <h2 className="font-bold text-base sm:text-xl text-savanna-900 mb-3 sm:mb-4 flex items-center gap-2">
            <FileText size={22} className="text-savanna-600" /> Visa Requirements
          </h2>
          <div className="space-y-2 sm:space-y-3">
            {travelInfo.visa.map((v) => (
              <div key={v.country} className="bg-savanna-50 rounded-xl p-3">
                <div className="font-semibold text-savanna-900 text-xs sm:text-sm">{v.country}</div>
                <div className="text-xs sm:text-sm text-slate-600 mt-1">{v.requirement}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs sm:text-sm font-bold text-savanna-800">{v.cost}</span>
                  {v.link !== '#' && (
                    <a href={v.link} target="_blank" rel="noreferrer" className="text-[11px] sm:text-xs text-ocean-600 font-semibold hover:underline">Apply →</a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Health */}
        <section className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
          <h2 className="font-bold text-base sm:text-xl text-savanna-900 mb-3 sm:mb-4 flex items-center gap-2">
            <HeartPulse size={22} className="text-red-500" /> Health Information
          </h2>
          <ul className="space-y-2 sm:space-y-3">
            {travelInfo.health.map((h, i) => (
              <li key={i} className="flex gap-2 text-xs sm:text-sm text-slate-700">
                <span className="text-red-400 mt-0.5 shrink-0">•</span>{h}
              </li>
            ))}
          </ul>
        </section>

        {/* Currency */}
        <section className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
          <h2 className="font-bold text-base sm:text-xl text-savanna-900 mb-3 sm:mb-4 flex items-center gap-2">
            <DollarSign size={22} className="text-emerald-600" /> Currency Converter
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs sm:text-sm text-slate-600 mb-1">Amount (USD)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400" />
            </div>
            <div className="bg-emerald-50 rounded-xl p-4 text-center">
              <div className="text-[11px] sm:text-xs text-emerald-700">Converted ({currency})</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-800">
                {currency === 'USD' ? `$${amount}` : currency === 'TZS' ? `TSh ${(amount * rate).toLocaleString()}` : `€${(amount * 0.92).toFixed(2)}`}
              </div>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400">Rate: 1 USD ≈ 2,600 TZS (demo rate)</p>
          </div>
        </section>

        {/* Weather */}
        <section className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6">
          <h2 className="font-bold text-base sm:text-xl text-savanna-900 mb-3 sm:mb-4 flex items-center gap-2">
            <CloudSun size={22} className="text-sky-500" /> 7-Day Weather
          </h2>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
              <div key={d} className="bg-sky-50 rounded-xl p-1.5 sm:p-2 text-center">
                <div className="text-[10px] sm:text-xs text-slate-500">{d}</div>
                <div className="text-base sm:text-lg my-0.5 sm:my-1">{['☀️', '⛅', '☀️', '🌤️', '⛅', '☀️', '🌧️'][i]}</div>
                <div className="text-[10px] sm:text-xs font-semibold text-savanna-900">{26 + (i % 3)}°</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-2 sm:mt-3">Demo forecast for Arusha</p>
        </section>

        {/* Culture */}
        <section className="bg-white rounded-2xl border border-savanna-100 p-4 sm:p-6 lg:col-span-2">
          <h2 className="font-bold text-base sm:text-xl text-savanna-900 mb-3 sm:mb-4 flex items-center gap-2">
            <BookOpen size={22} className="text-savanna-600" /> Local Laws & Culture Tips
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {travelInfo.culture.map((c) => (
              <div key={c.rule} className="bg-savanna-50 rounded-xl p-3 sm:p-4">
                <h3 className="font-semibold text-savanna-900 text-xs sm:text-sm">{c.rule}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{c.tip}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Emergency */}
        <section className="bg-red-50 rounded-2xl border border-red-200 p-4 sm:p-6 lg:col-span-2">
          <h2 className="font-bold text-base sm:text-xl text-red-800 mb-3 sm:mb-4 flex items-center gap-2">
            <AlertTriangle size={22} /> Emergency Numbers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: 'Police', value: travelInfo.emergency.police },
              { label: 'Ambulance', value: travelInfo.emergency.ambulance },
              { label: 'Tourist Police', value: travelInfo.emergency.touristPolice },
            ].map((e) => (
              <a key={e.label} href={`tel:${e.value}`} className="bg-white rounded-xl p-3 sm:p-4 flex items-center gap-3 hover:shadow-md transition">
                <Phone size={20} className="text-red-600 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] sm:text-xs text-slate-500">{e.label}</div>
                  <div className="font-bold text-red-800 text-sm sm:text-base truncate">{e.value}</div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </Container>
  );
}