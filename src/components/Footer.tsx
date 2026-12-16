import { Phone, MapPin } from 'lucide-react';
import { travelInfo } from '../data/demoData';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  sidebarOpen?: boolean;
}

export default function Footer({ sidebarOpen = true }: FooterProps) {
  const { user } = useAuth();

  // Where should the footer start from the left?
  // - Logged out → 0 (no sidebar)
  // - Mobile (any state) → 0 (sidebar is a drawer, not persistent)
  // - Desktop + open → 256px (w-64)
  // - Desktop + collapsed → 68px
  const sidebarOffset = !user
    ? 'left-0'
    : sidebarOpen
    ? 'left-0 lg:left-64'
    : 'left-0 lg:left-[68px]';

  return (
    <footer
      className={`
        fixed bottom-0 right-0 z-30
        bg-savanna-900 text-savanna-100 border-t border-savanna-800
        transition-[left] duration-300
        ${sidebarOffset}
      `}
    >
      <div className="px-3 sm:px-6 py-3 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-savanna-500 flex items-center justify-center text-white font-bold text-[10px]">
            T
          </div>
          <span className="font-bold">
            Oppulant<span className="text-ocean-400">Travellers</span>
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 text-savanna-300 overflow-x-auto no-scrollbar">
          <span className="flex items-center gap-1 whitespace-nowrap">
            <Phone size={12} /> Police: {travelInfo.emergency.police}
          </span>
          <span className="hidden sm:flex items-center gap-1 whitespace-nowrap">
            <Phone size={12} /> Ambulance: {travelInfo.emergency.ambulance}
          </span>
          <span className="hidden md:flex items-center gap-1 whitespace-nowrap">
            <MapPin size={12} /> Tourist Police: {travelInfo.emergency.touristPolice}
          </span>
        </div>

        <div className="text-savanna-400 whitespace-nowrap">
          © {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}