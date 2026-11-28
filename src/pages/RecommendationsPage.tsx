import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Lightbulb,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type {
  AudienceAnalysisResult,
  ContentRecommendationItem,
  StrategyFormInput,
} from '../types';

interface RecommendationsPageProps {
  recommendations: ContentRecommendationItem[];
  latestAudience: AudienceAnalysisResult | null;
  canGoBack: boolean;
  onGoBack: () => void;
  onUpdateRecommendations: (items: ContentRecommendationItem[]) => void;
  onUseIdeaInStrategy: (prefill: Partial<StrategyFormInput>) => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  recommendations,
  latestAudience,
  canGoBack,
  onGoBack,
  onUpdateRecommendations,
  onUseIdeaInStrategy,
}) => {
  const [platformFilter, setPlatformFilter] = useState<string>('Semua');
  const [categoryFocus, setCategoryFocus] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availablePlatforms = [
    'Semua',
    ...Array.from(new Set(recommendations.map((r) => r.platform))),
  ];

  const filtered = recommendations.filter((item) =>
    platformFilter === 'Semua'
      ? true
      : item.platform.toLowerCase() === platformFilter.toLowerCase()
  );

  const handleRefreshAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/recommend-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audienceSummary: latestAudience
            ? `${latestAudience.personaTitle}: ${latestAudience.characteristicsSummary}`
            : 'Pelajar/Mahasiswa & Pekerja Muda usia 18-28 tahun di Indonesia',
          interests: latestAudience
            ? latestAudience.interestScores.map((s) => s.topic)
            : ['Edukasi', 'Lifestyle', 'UMKM', 'Fashion'],
          platforms: latestAudience?.input.platforms?.length
            ? latestAudience.input.platforms
            : ['Instagram', 'TikTok', 'YouTube'],
          categoryFocus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memperbarui rekomendasi konten.');
      }
      const nextItems: ContentRecommendationItem[] = (data.recommendations || []).map(
        (item: Omit<ContentRecommendationItem, 'id'>, idx: number) => ({
          ...item,
          id: `rec-ai-${Date.now()}-${idx}`,
        })
      );
      if (nextItems.length > 0) {
        onUpdateRecommendations(nextItems);
        setPlatformFilter('Semua');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memuat rekomendasi.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (item: ContentRecommendationItem) => {
    try {
      await navigator.clipboard.writeText(
        `${item.ideaTitle}\nHook: ${item.hookExample}\nFormat: ${item.format} (${item.platform})`
      );
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        {canGoBack && (
          <button
            type="button"
            onClick={onGoBack}
            aria-label="Kembali"
            className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-pink-100 flex items-center justify-center text-[#1E285C] hover:bg-pink-50 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E285C]">
            Rekomendasi Konten
          </h1>
          <p className="text-xs sm:text-sm text-[#28357A]/70">
            Ide konten relevan yang disesuaikan dengan karakteristik target audiensmu
          </p>
        </div>
      </div>

      {/* Audience Source & AI Refresh Bar */}
      <form
        onSubmit={handleRefreshAI}
        className="contentify-card rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-[#E468AD] shrink-0 mt-0.5" />
            <div className="text-xs text-[#28357A]/80 leading-relaxed">
              <span className="font-bold text-[#1E285C]">Basis Audiens Aktif: </span>
              {latestAudience
                ? `${latestAudience.personaTitle} (${latestAudience.input.platforms.join(', ') || 'Multi-platform'})`
                : 'Segmentasi Umum (Pelajar/Mahasiswa 68%, Pekerja 20%, Lainnya 12%)'}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={categoryFocus}
            onChange={(e) => setCategoryFocus(e.target.value)}
            placeholder="Fokus topik tambahan (opsional), mis: skincare lokal, tips kuliah, kuliner..."
            className="flex-1 min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#28357A] hover:bg-[#1E285C] disabled:opacity-65 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyusun Ide...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#F9D2E6]" />
                <span>Perbarui Rekomendasi AI</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {availablePlatforms.map((plat) => (
          <button
            key={plat}
            type="button"
            onClick={() => setPlatformFilter(plat)}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              platformFilter === plat
                ? 'bg-[#28357A] text-white'
                : 'bg-white border border-pink-100 text-[#28357A] hover:bg-pink-50'
            }`}
          >
            {plat}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="contentify-card rounded-3xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#E468AD]">{item.platform}</span>
                <span className="text-[#28357A]/65 font-medium">{item.format}</span>
              </div>

              <p className="mt-2 text-xs font-semibold text-[#28357A]/70">
                Topik: {item.topic}
              </p>
              <h2 className="mt-1 text-base font-bold text-[#1E285C] leading-snug">
                {item.ideaTitle}
              </h2>

              <div className="mt-3 rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3 text-xs text-[#1E285C]">
                <span className="font-semibold text-[#28357A]">Contoh Hook:</span>{' '}
                &ldquo;{item.hookExample}&rdquo;
              </div>

              <p className="mt-3 text-xs text-[#28357A]/80 leading-relaxed">
                <strong className="text-[#1E285C]">Mengapa cocok:</strong>{' '}
                {item.whyItFits}
              </p>
            </div>

            <div className="pt-3 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#28357A]/65">
                {item.trendRelevance}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  className="min-h-[38px] px-3 py-1.5 rounded-full bg-white border border-pink-200 hover:bg-pink-50 text-xs font-semibold text-[#28357A] inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUseIdeaInStrategy({
                      focusTopic: item.ideaTitle,
                      category: item.topic,
                      platforms: [item.platform],
                    })
                  }
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Gunakan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
