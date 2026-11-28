import React from 'react';
import {
  BarChart3,
  FileText,
  Home,
  Lightbulb,
  Plus,
  User,
  Users,
} from 'lucide-react';
import type { NavTab } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  savedCount: number;
}

export const DesktopSidebar: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  savedCount,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'beranda', label: 'Beranda', icon: <Home className="w-4 h-4" /> },
    { id: 'analisis', label: 'Analisis Audiens', icon: <Users className="w-4 h-4" /> },
    { id: 'rekomendasi', label: 'Rekomendasi Konten', icon: <Lightbulb className="w-4 h-4" /> },
    { id: 'laporan', label: 'Laporan & Evaluasi', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'profil', label: 'Profil', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 bg-white/90 backdrop-blur-md border-r border-pink-100 min-h-screen sticky top-0 px-5 py-6 justify-between">
      <div>
        <button
          type="button"
          onClick={() => onSelectTab('beranda')}
          className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28357A] rounded-xl p-1"
        >
          <BrandLogo showTagline size="md" />
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('strategi')}
          className={`mt-6 w-full min-h-[46px] px-4 py-3 rounded-2xl font-display font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'strategi'
              ? 'bg-[#EB7AB7] text-white shadow-md shadow-pink-300/40'
              : 'bg-[#28357A] text-white hover:bg-[#1E285C] shadow-md shadow-[#28357A]/15'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Buat Strategi Baru</span>
        </button>

        <nav className="mt-6 space-y-1.5" aria-label="Menu Utama">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#FCE4F0] text-[#1E285C] font-semibold'
                    : 'text-[#28357A]/75 hover:bg-pink-50/70 hover:text-[#1E285C]'
                }`}
              >
                <span className={isActive ? 'text-[#E468AD]' : 'text-[#28357A]/60'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-4">
        <p className="text-xs font-semibold text-[#1E285C]">
          Strategi Tersimpan
        </p>
        <p className="mt-1 text-2xl font-display font-bold text-[#28357A] tabular-nums">
          {savedCount}
        </p>
        <p className="mt-1 text-xs text-[#28357A]/65 leading-relaxed">
          Strategi tersimpan otomatis di perangkatmu.
        </p>
      </div>
    </aside>
  );
};

export const MobileBottomNav: React.FC<{
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Navigasi Bawah"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-pink-100 shadow-[0_-6px_24px_rgba(40,53,122,0.08)]"
    >
      <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-2">
        <button
          type="button"
          onClick={() => onSelectTab('beranda')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
            activeTab === 'beranda' ? 'text-[#E468AD]' : 'text-[#28357A]/55'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[11px] font-medium leading-none whitespace-nowrap">
            Beranda
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('analisis')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
            activeTab === 'analisis' ? 'text-[#E468AD]' : 'text-[#28357A]/55'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[11px] font-medium leading-none whitespace-nowrap">
            Analisis
          </span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => onSelectTab('strategi')}
            aria-label="Buat Strategi"
            className={`-mt-4 w-13 h-13 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
              activeTab === 'strategi'
                ? 'bg-[#28357A] text-white ring-4 ring-pink-200'
                : 'bg-[#EB7AB7] text-white ring-4 ring-white shadow-pink-300/60'
            }`}
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('laporan')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
            activeTab === 'laporan' ? 'text-[#E468AD]' : 'text-[#28357A]/55'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span className="text-[11px] font-medium leading-none whitespace-nowrap">
            Laporan
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profil')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
            activeTab === 'profil' ? 'text-[#E468AD]' : 'text-[#28357A]/55'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[11px] font-medium leading-none whitespace-nowrap">
            Profil
          </span>
        </button>
      </div>
    </nav>
  );
};
