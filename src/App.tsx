/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FolderOpen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppNotification,
  AudienceAnalysisResult,
  ContentRecommendationItem,
  NavTab,
  PerformanceMetrics,
  StrategyEvaluationResult,
  StrategyFormInput,
  StrategyResult,
  UserProfile,
} from './types';
import { SAMPLE_STRATEGY } from './data/defaultData';
import {
  loadEvaluation,
  loadIsLoggedIn,
  loadLatestAudience,
  loadMetrics,
  loadNotifications,
  loadRecommendations,
  loadStrategies,
  loadUserProfile,
  saveEvaluation,
  saveIsLoggedIn,
  saveLatestAudience,
  saveMetrics,
  saveNotifications,
  saveRecommendations,
  saveStrategies,
  saveUserProfile,
} from './utils/storage';
import { BrandLogo, SocialCreatorIllustration } from './components/BrandLogo';
import { DesktopSidebar, MobileBottomNav } from './components/Navigation';
import { HomePage } from './pages/HomePage';
import { AudienceAnalysisPage } from './pages/AudienceAnalysisPage';
import { StrategyBuilderPage } from './pages/StrategyBuilderPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => loadIsLoggedIn());
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [history, setHistory] = useState<NavTab[]>([]);

  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    loadUserProfile()
  );
  const [strategies, setStrategies] = useState<StrategyResult[]>(() =>
    loadStrategies()
  );
  const [latestAudience, setLatestAudience] =
    useState<AudienceAnalysisResult | null>(() => loadLatestAudience());
  const [recommendations, setRecommendations] = useState<
    ContentRecommendationItem[]
  >(() => loadRecommendations());
  const [metrics, setMetrics] = useState<PerformanceMetrics>(() => loadMetrics());
  const [evaluation, setEvaluation] = useState<StrategyEvaluationResult>(() =>
    loadEvaluation()
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadNotifications()
  );

  const [selectedStrategy, setSelectedStrategy] =
    useState<StrategyResult | null>(null);
  const [strategyPrefill, setStrategyPrefill] =
    useState<Partial<StrategyFormInput> | null>(null);

  const [allProjectsOpen, setAllProjectsOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Login draft state when logged out
  const [loginName, setLoginName] = useState(userProfile.name);
  const [loginEmail, setLoginEmail] = useState(userProfile.email);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const navigateTo = (nextTab: NavTab) => {
    if (nextTab === activeTab) return;
    setHistory((prev) => [...prev.slice(-8), activeTab]);
    if (nextTab !== 'strategi') {
      setSelectedStrategy(null);
      setStrategyPrefill(null);
    }
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setActiveTab('beranda');
        return [];
      }
      const previous = prev[prev.length - 1];
      setActiveTab(previous);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalysisComplete = (result: AudienceAnalysisResult) => {
    setLatestAudience(result);
    saveLatestAudience(result);
    showToast('Analisis audiens selesai & tersimpan!');
  };

  const handleUseAudienceForStrategy = (result: AudienceAnalysisResult) => {
    setSelectedStrategy(null);
    setStrategyPrefill({
      targetAudience: `${result.personaTitle} — ${result.characteristicsSummary}`,
      platforms:
        result.input.platforms.length > 0
          ? result.input.platforms
          : ['Instagram', 'TikTok'],
    });
    navigateTo('strategi');
  };

  const handleUseRecommendationInStrategy = (
    prefill: Partial<StrategyFormInput>
  ) => {
    setSelectedStrategy(null);
    setStrategyPrefill(prefill);
    navigateTo('strategi');
  };

  const handleOpenStrategyDetail = (strategy: StrategyResult) => {
    setSelectedStrategy(strategy);
    setStrategyPrefill(null);
    setAllProjectsOpen(false);
    navigateTo('strategi');
  };

  const handleSaveStrategy = (saved: StrategyResult) => {
    setStrategies((prev) => {
      const existsIdx = prev.findIndex((s) => s.id === saved.id);
      const updated =
        existsIdx >= 0
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [saved, ...prev];
      saveStrategies(updated);
      return updated;
    });
    setSelectedStrategy(saved);
    showToast('Strategi berhasil disimpan!');
  };

  const handleDeleteStrategy = (id: string) => {
    setStrategies((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveStrategies(updated);
      return updated;
    });
    showToast('Proyek strategi dihapus.');
  };

  const handleClearAllStrategies = () => {
    setStrategies([]);
    saveStrategies([]);
    showToast('Semua proyek strategi dihapus.');
  };

  const handleRestoreSample = () => {
    const restored = [SAMPLE_STRATEGY];
    setStrategies(restored);
    saveStrategies(restored);
    showToast('Contoh strategi dimuat kembali.');
  };

  const handleUpdateRecommendations = (items: ContentRecommendationItem[]) => {
    setRecommendations(items);
    saveRecommendations(items);
    showToast('Rekomendasi konten diperbarui.');
  };

  const handleUpdateMetrics = (next: PerformanceMetrics) => {
    setMetrics(next);
    saveMetrics(next);
    showToast('Data performa diperbarui.');
  };

  const handleUpdateEvaluation = (next: StrategyEvaluationResult) => {
    setEvaluation(next);
    saveEvaluation(next);
    showToast('Evaluasi strategi diperbarui.');
  };

  const handleUpdateProfile = (next: UserProfile) => {
    setUserProfile(next);
    saveUserProfile(next);
    showToast('Profil berhasil diperbarui.');
  };

  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    saveNotifications(updated);
  };

  const handleNotificationClick = (notif: AppNotification) => {
    const updated = notifications.map((n) =>
      n.id === notif.id ? { ...n, read: true } : n
    );
    setNotifications(updated);
    saveNotifications(updated);
    if (notif.targetTab) {
      navigateTo(notif.targetTab);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    saveIsLoggedIn(false);
    setLoginName(userProfile.name);
    setLoginEmail(userProfile.email);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProfile: UserProfile = {
      ...userProfile,
      name: loginName.trim() || 'Creators',
      email: loginEmail.trim() || 'creators@contentify.id',
    };
    setUserProfile(updatedProfile);
    saveUserProfile(updatedProfile);
    setIsLoggedIn(true);
    saveIsLoggedIn(true);
    setActiveTab('beranda');
    setHistory([]);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen contentify-gradient flex items-center justify-center p-4">
        <div className="contentify-card rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <BrandLogo showTagline size="lg" />
            <div className="flex justify-center pt-2">
              <SocialCreatorIllustration className="w-36 h-28" />
            </div>
            <h1 className="text-xl font-extrabold text-[#1E285C] text-balance">
              Strategi Konten Lebih Terarah, Lebih Berdampak
            </h1>
            <p className="text-xs text-[#28357A]/75 leading-relaxed">
              Masuk untuk mulai menganalisis audiens, menyusun kalender konten, dan mengevaluasi performa media sosialmu.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-1">
                Nama Kreator / Brand
              </label>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                required
                placeholder="Creators"
                className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/70 px-3.5 text-sm text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-1">
                Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                placeholder="creators@contentify.id"
                className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/70 px-3.5 text-sm text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#28357A]/20 cursor-pointer"
            >
              <span>Mulai Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredModalProjects = strategies.filter((s) => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.input.brandName.toLowerCase().includes(q) ||
      s.input.category.toLowerCase().includes(q) ||
      (s.input.focusTopic ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen contentify-gradient flex flex-col md:flex-row">
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={navigateTo}
        savedCount={strategies.length}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-10">
        {activeTab === 'beranda' && (
          <HomePage
            userProfile={userProfile}
            strategies={strategies}
            latestAudience={latestAudience}
            notifications={notifications}
            onNavigate={navigateTo}
            onOpenStrategyDetail={handleOpenStrategyDetail}
            onOpenAllProjects={() => setAllProjectsOpen(true)}
            onMarkAllRead={handleMarkAllRead}
            onNotificationClick={handleNotificationClick}
          />
        )}

        {activeTab === 'analisis' && (
          <AudienceAnalysisPage
            latestAnalysis={latestAudience}
            canGoBack={history.length > 0}
            onGoBack={goBack}
            onAnalysisComplete={handleAnalysisComplete}
            onUseForStrategy={handleUseAudienceForStrategy}
            onOpenRecommendations={() => navigateTo('rekomendasi')}
          />
        )}

        {activeTab === 'strategi' && (
          <StrategyBuilderPage
            latestAudience={latestAudience}
            initialStrategy={selectedStrategy}
            prefillInput={strategyPrefill}
            canGoBack={history.length > 0}
            onGoBack={goBack}
            onSaveStrategy={handleSaveStrategy}
            onClearInitial={() => {
              setSelectedStrategy(null);
              setStrategyPrefill(null);
            }}
          />
        )}

        {activeTab === 'rekomendasi' && (
          <RecommendationsPage
            recommendations={recommendations}
            latestAudience={latestAudience}
            canGoBack={history.length > 0}
            onGoBack={goBack}
            onUpdateRecommendations={handleUpdateRecommendations}
            onUseIdeaInStrategy={handleUseRecommendationInStrategy}
          />
        )}

        {activeTab === 'laporan' && (
          <ReportsPage
            strategies={strategies}
            metrics={metrics}
            evaluation={evaluation}
            canGoBack={history.length > 0}
            onGoBack={goBack}
            onUpdateMetrics={handleUpdateMetrics}
            onUpdateEvaluation={handleUpdateEvaluation}
          />
        )}

        {activeTab === 'profil' && (
          <ProfilePage
            profile={userProfile}
            strategies={strategies}
            canGoBack={history.length > 0}
            onGoBack={goBack}
            onUpdateProfile={handleUpdateProfile}
            onOpenStrategyDetail={handleOpenStrategyDetail}
            onDeleteStrategy={handleDeleteStrategy}
            onClearAllStrategies={handleClearAllStrategies}
            onRestoreSampleStrategy={handleRestoreSample}
            onLogout={handleLogout}
          />
        )}
      </main>

      <MobileBottomNav activeTab={activeTab} onSelectTab={navigateTo} />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-auto z-50 flex justify-center md:justify-end pointer-events-none"
        >
          <div className="bg-[#1E285C] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#F9D2E6] shrink-0" />
            <span>{toast}</span>
          </div>
        </div>
      )}

      {/* All Projects Modal */}
      {allProjectsOpen && (
        <div className="fixed inset-0 z-50 bg-[#1E285C]/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-pink-100 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-pink-100">
              <div>
                <h2 className="text-base font-extrabold text-[#1E285C]">
                  Semua Proyek Strategi
                </h2>
                <p className="text-xs text-[#28357A]/65 tabular-nums">
                  {strategies.length} strategi tersimpan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAllProjectsOpen(false)}
                aria-label="Tutup daftar proyek"
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-pink-50 flex items-center justify-center text-[#1E285C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-3 relative">
              <Search className="w-4 h-4 text-[#28357A]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Cari nama brand atau kategori..."
                className="w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 pl-9 pr-3.5 text-xs text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
              />
            </div>

            <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredModalProjects.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#28357A]/70">
                  <FolderOpen className="w-7 h-7 mx-auto text-[#E468AD] mb-2" />
                  Tidak ada proyek yang sesuai pencarian.
                </div>
              ) : (
                filteredModalProjects.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenStrategyDetail(item)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white border border-pink-100 flex items-center justify-center text-[#28357A] shrink-0">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1E285C] truncate">
                          {item.input.focusTopic || `Strategi Konten ${item.input.brandName}`}
                        </p>
                        <p className="text-xs text-[#28357A]/70 truncate">
                          {item.input.category} · {item.createdAt}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenStrategyDetail(item)}
                        aria-label="Lihat detail"
                        className="w-9 h-9 rounded-full bg-[#FCE4F0] text-[#E468AD] hover:bg-[#EB7AB7] hover:text-white flex items-center justify-center cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStrategy(item.id)}
                        aria-label="Hapus proyek"
                        className="w-9 h-9 rounded-full bg-white border border-pink-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
