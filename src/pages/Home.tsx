import { Link } from 'react-router-dom';
import { Compass, Calculator, Users, Map, ArrowRight, Sparkles, Shield, Wallet } from 'lucide-react';
import { places } from '../data/demoData';
import PlaceCard from '../components/PlaceCard';
import Container from '../components/Container';

export default function Home() {
  const featured = places.slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[420px] max-h-[640px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1600"
          alt="Serengeti"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent" />
        <Container className="relative h-full flex flex-col justify-center">
          <span className="inline-flex items-center gap-2 text-amber-300 text-xs sm:text-sm font-semibold mb-3 sm:mb-4">
            <Sparkles size={16} /> Verified Exotic Tanzania Travel Guide
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight max-w-2xl">
            Discover the Heart of <span className="text-amber-400">Tanzania</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-white/90 mt-3 sm:mt-4 max-w-xl leading-relaxed">
            From the Serengeti plains to Zanzibar shores — plan your perfect trip by budget, with trusted guides and verified info.
          </p>
          <div className="flex flex-col xs:flex-row flex-wrap gap-2 sm:gap-3 mt-6 sm:mt-8">
            <Link to="/discover" className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-savanna-500 hover:bg-savanna-600 text-white text-sm sm:text-base font-semibold transition shadow-lg">
              Explore Places <ArrowRight size={18} />
            </Link>
            <Link to="/planner" className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white/10 backdrop-blur border border-white/30 hover:bg-white/20 text-white text-sm sm:text-base font-semibold transition">
              <Calculator size={18} /> Plan Budget
            </Link>
          </div>
        </Container>
      </section>

      {/* Stats strip */}
      <section className="bg-white border-b border-savanna-100">
        <Container className="py-6 sm:py-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          {[
            { label: 'Exotic Places', value: '20+', icon: Map },
            { label: 'Verified Guides', value: '50+', icon: Users },
            { label: 'Budget Tiers', value: '3', icon: Wallet },
            { label: 'Trusted Info', value: '100%', icon: Shield },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-col items-center">
              <Icon className="text-savanna-500 mb-1" size={20} />
              <div className="text-xl sm:text-2xl font-extrabold text-savanna-900">{value}</div>
              <div className="text-xs sm:text-sm text-slate-500">{label}</div>
            </div>
          ))}
        </Container>
      </section>

      {/* Featured places */}
      <Container className="py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-savanna-900">Featured Destinations</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Hand-picked exotic places across Tanzania</p>
          </div>
          <Link to="/discover" className="inline-flex items-center gap-1 text-sm sm:text-base text-savanna-700 font-semibold hover:gap-2 transition-all self-start sm:self-auto">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {featured.map((p) => <PlaceCard key={p.id} place={p} />)}
        </div>
      </Container>

      {/* How it works */}
      <section className="bg-gradient-to-br from-savanna-50 to-ocean-50 py-10 sm:py-14">
        <Container>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-savanna-900 text-center mb-8 sm:mb-10">
            Plan Your Journey in 3 Steps
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              { icon: Compass, title: '1. Discover', desc: 'Browse exotic places by category, region, and budget. See real photos, fees, and transport options.' },
              { icon: Calculator, title: '2. Budget', desc: 'Compare Low, Mid, and Luxury costs side-by-side. Adjust days and people — totals update instantly.' },
              { icon: Users, title: '3. Book & Go', desc: 'Connect with verified guides, book stays, build your itinerary, and explore offline.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-savanna-100">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-savanna-500 flex items-center justify-center text-white mb-4">
                  <Icon size={22} />
                </div>
                <h3 className="font-bold text-base sm:text-lg text-savanna-900">{title}</h3>
                <p className="text-slate-600 mt-2 text-xs sm:text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}