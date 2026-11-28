import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  CheckCheck,
  ChevronRight,
  FolderOpen,
  Lightbulb,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type {
  AppNotification,
  AudienceAnalysisResult,
  NavTab,
  StrategyResult,
  UserProfile,
} from '../types';
import {
  DEFAULT_AUDIENCE_SUMMARY,
  DEFAULT_INSIGHT_TREND,
} from '../data/defaultData';
import { BrandLogo, ProfileAvatarBadge, SocialCreatorIllustration } from '../components/BrandLogo';
import { DonutChart, TrendLineChart } from '../components/Charts';

interface HomePageProps {
  userProfile: UserProfile;
  strategies: StrategyResult[];
  latestAudience: AudienceAnalysisResult | null;
  notifications: AppNotification[];
  onNavigate: (tab: NavTab) => void;
  onOpenStrategyDetail: (strategy: StrategyResult) => void;
  onOpenAllProjects: () => void;
  onMarkAllRead: () => void;
  onNotificationClick: (notif: AppNotification) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  userProfile,
  strategies,
  latestAudience,
  notifications,
  onNavigate,
  onOpenStrategyDetail,
  onOpenAllProjects,
  onMarkAllRead,
  onNotificationClick,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [audienceMode, setAudienceMode] = useState<'default' | 'latest'>('default');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const activeSegments =
    audienceMode === 'latest' && latestAudience?.demographicSegments?.length
      ? latestAudience.demographicSegments.map((seg, i) => ({
          label: seg.label,
          percentage: seg.percentage,
          color: ['#28357A', '#5A78C9', '#B7BFE8', '#EB7AB7'][i % 4],
        }))
      : DEFAULT_AUDIENCE_SUMMARY;

  const recentProjects = strategies.slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="md:hidden">
          <BrandLogo showTagline size="sm" />
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-medium text-[#28357A]/65">
            Smart Content Strategy Assistant
          </p>
        </div>

        <div className="flex items-center gap-2.5 ml-auto relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifikasi"
            className="relative min-w-[44px] min-h-[44px] rounded-full bg-white border border-pink-100 flex items-center justify-center text-[#1E285C] hover:bg-pink-50 transition-colors shadow-sm cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2.5 h-2.5 rounded-full bg-[#E468AD] ring-2 ring-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profil')}
            aria-label="Buka Profil"
            className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28357A] cursor-pointer"
          >
            <ProfileAvatarBadge
              name={userProfile.name}
              avatarId={userProfile.avatarId}
              size="sm"
            />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-14 z-50 w-80 sm:w-96 rounded-3xl bg-white border border-pink-100 shadow-xl p-4">
              <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                <div>
                  <h3 className="text-sm font-bold text-[#1E285C]">Notifikasi</h3>
                  <p className="text-xs text-[#28357A]/60 tabular-nums">
                    {unreadCount} belum dibaca
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs font-medium text-[#28357A] hover:text-[#E468AD] px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Tandai dibaca</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Tutup Notifikasi"
                    className="p-1.5 rounded-full hover:bg-pink-50 text-[#28357A]/70 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
                {notifications.map((notif) => (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => {
                      onNotificationClick(notif);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-2xl transition-colors cursor-pointer ${
                      notif.read
                        ? 'bg-[#FDF5F9]/60 hover:bg-pink-50'
                        : 'bg-[#FCE4F0]/55 hover:bg-[#FCE4F0]/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E285C]">
                        {notif.title}
                      </span>
                      <span className="text-[11px] text-[#28357A]/55 shrink-0">
                        {notif.timeLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#28357A]/80 leading-relaxed">
                      {notif.message}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Greeting + Hero Slogan Banner */}
      <section className="contentify-card rounded-3xl p-5 sm:p-6 overflow-hidden relative bg-gradient-to-br from-white via-[#FFF7FB] to-[#F3F6FF]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E285C] tracking-tight text-balance">
                  Hi, {userProfile.name}!
                </h1>
                <p className="mt-1 text-sm text-[#28357A]/75">
                  Yuk, mulai atur strategi kontenmu!
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base font-display font-semibold text-[#28357A]">
              &ldquo;Strategi Konten Lebih Terarah, Lebih Berdampak.&rdquo;
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('strategi')}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white font-display font-semibold text-sm flex items-center gap-2 shadow-md shadow-[#28357A]/20 transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Strategi Baru</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('analisis')}
                className="min-h-[44px] px-4 py-2.5 rounded-full bg-white border border-pink-200 hover:border-[#E468AD] text-[#1E285C] font-medium text-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#E468AD]" />
                <span>Analisis Audiens</span>
              </button>
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-center shrink-0">
            <SocialCreatorIllustration className="w-40 h-32" />
          </div>
        </div>

        {/* Menu Utama Quick Grid (inspired by Alternatif 3) */}
        <div className="mt-5 pt-4 border-t border-pink-100/80 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('analisis')}
            className="min-h-[48px] p-3 rounded-2xl bg-white/90 hover:bg-[#FCE4F0]/50 border border-pink-100 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#FCE4F0] text-[#28357A] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#1E285C] leading-tight">
              Analisis Audiens
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rekomendasi')}
            className="min-h-[48px] p-3 rounded-2xl bg-white/90 hover:bg-[#FCE4F0]/50 border border-pink-100 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#E9E2FA] text-[#28357A] flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#1E285C] leading-tight">
              Rekomendasi Konten
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('strategi')}
            className="min-h-[48px] p-3 rounded-2xl bg-white/90 hover:bg-[#FCE4F0]/50 border border-pink-100 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#DCE9FF] text-[#28357A] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#1E285C] leading-tight">
              Kalender Strategi
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('laporan')}
            className="min-h-[48px] p-3 rounded-2xl bg-white/90 hover:bg-[#FCE4F0]/50 border border-pink-100 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#FCE4F0] text-[#28357A] flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#1E285C] leading-tight">
              Evaluasi & Laporan
            </span>
          </button>
        </div>
      </section>

      {/* Main 2-column grid on desktop, single column on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Ringkasan Audiens Card */}
        <section className="lg:col-span-6 contentify-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1E285C]">
                Ringkasan Audiens
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('analisis')}
                className="min-h-[36px] text-xs font-semibold text-[#28357A] hover:text-[#E468AD] inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>Lihat Detail</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {latestAudience && (
              <div className="mt-2 inline-flex items-center gap-1 p-1 rounded-xl bg-[#FDF5F9] border border-pink-100">
                <button
                  type="button"
                  onClick={() => setAudienceMode('default')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    audienceMode === 'default'
                      ? 'bg-white text-[#1E285C] shadow-xs'
                      : 'text-[#28357A]/65'
                  }`}
                >
                  Data Umum
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceMode('latest')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    audienceMode === 'latest'
                      ? 'bg-white text-[#1E285C] shadow-xs'
                      : 'text-[#28357A]/65'
                  }`}
                >
                  Hasil Analisis Kamu
                </button>
              </div>
            )}

            <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
              <DonutChart
                segments={activeSegments}
                size={138}
                centerLabel={`${activeSegments[0]?.percentage ?? 68}%`}
                centerSublabel={activeSegments[0]?.label.split('/')[0] ?? 'Audiens'}
              />

              <div className="flex-1 w-full space-y-2.5">
                {activeSegments.map((seg) => (
                  <div
                    key={seg.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="text-xs sm:text-sm font-medium text-[#1E285C] truncate">
                        {seg.label}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-mono font-bold text-[#28357A] tabular-nums shrink-0">
                      {seg.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-pink-100/70 text-xs text-[#28357A]/70 leading-relaxed">
            {audienceMode === 'latest' && latestAudience
              ? `${latestAudience.personaTitle}: ${latestAudience.characteristicsSummary}`
              : 'Mayoritas audiens berasal dari segmen pelajar & mahasiswa yang responsif terhadap konten visual edukatif.'}
          </p>
        </section>

        {/* Insight Hari Ini Card */}
        <section className="lg:col-span-6 contentify-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1E285C]">
                Insight Hari Ini
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#28357A] bg-[#FCE4F0] px-2.5 py-1 rounded-lg tabular-nums">
                <TrendingUp className="w-3.5 h-3.5 text-[#E468AD]" />
                +50%
              </span>
            </div>

            <p className="mt-2 text-xs sm:text-sm text-[#28357A]/80 leading-relaxed">
              Engagement konten edukasi meningkat <strong className="text-[#1E285C]">50%</strong> dibandingkan periode sebelumnya.
            </p>

            <div className="mt-3">
              <TrendLineChart
                points={DEFAULT_INSIGHT_TREND}
                height={118}
                unitSuffix="%"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('rekomendasi')}
            className="mt-3 w-full rounded-2xl bg-[#28357A] hover:bg-[#1E285C] text-white p-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-[#F9D2E6] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold">Insight Waktu Aktif</p>
                <p className="text-xs text-white/85 leading-snug mt-0.5">
                  Target audiensmu paling aktif di Instagram pada pukul 19.00–21.00 WIB.
                </p>
              </div>
            </div>
            <span className="w-8 h-8 rounded-full bg-white text-[#28357A] flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </section>
      </div>

      {/* Proyek Terakhir Card */}
      <section className="contentify-card rounded-3xl p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#1E285C]">
              Proyek Terakhir
            </h2>
            <p className="text-xs text-[#28357A]/65 mt-0.5">
              Strategi konten yang sudah kamu simpan
            </p>
          </div>
          {strategies.length > 0 && (
            <button
              type="button"
              onClick={onOpenAllProjects}
              className="min-h-[36px] text-xs font-semibold text-[#28357A] hover:text-[#E468AD] inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
            >
              <span>Lihat Semua</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-pink-200 bg-[#FDF5F9] p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white border border-pink-100 flex items-center justify-center mx-auto text-[#E468AD]">
              <FolderOpen className="w-6 h-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#1E285C]">
              Belum ada proyek strategi
            </h3>
            <p className="mt-1 text-xs text-[#28357A]/70 max-w-sm mx-auto">
              Mulai buat strategi pertamamu untuk mendapatkan ide konten, format, kalender, dan caption otomatis.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('strategi')}
              className="mt-4 min-h-[44px] px-5 py-2.5 rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Strategi Pertama</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onOpenStrategyDetail(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenStrategyDetail(project);
                  }
                }}
                className="w-full rounded-2xl bg-[#FDF5F9]/85 hover:bg-[#FCE4F0]/55 border border-pink-100 p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-white border border-pink-100 flex items-center justify-center text-[#28357A] shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#1E285C] truncate">
                      {project.input.focusTopic || `Strategi Konten ${project.input.brandName}`}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#28357A]/70">
                      <span>{project.input.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.input.platforms.join(', ')}</span>
                    </div>
                  </div>
                </div>

                <span
                  aria-label="Lihat detail proyek"
                  className="w-10 h-10 rounded-full bg-[#FCE4F0] text-[#E468AD] hover:bg-[#EB7AB7] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
