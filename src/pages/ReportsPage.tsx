import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  Edit3,
  Info,
  Loader2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  PerformanceMetrics,
  StrategyEvaluationResult,
  StrategyResult,
} from '../types';
import { HorizontalMetricBars, TrendLineChart } from '../components/Charts';

interface ReportsPageProps {
  strategies: StrategyResult[];
  metrics: PerformanceMetrics;
  evaluation: StrategyEvaluationResult;
  canGoBack: boolean;
  onGoBack: () => void;
  onUpdateMetrics: (next: PerformanceMetrics) => void;
  onUpdateEvaluation: (next: StrategyEvaluationResult) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  strategies,
  metrics,
  evaluation,
  canGoBack,
  onGoBack,
  onUpdateMetrics,
  onUpdateEvaluation,
}) => {
  const [editingManual, setEditingManual] = useState(false);
  const [manualForm, setManualForm] = useState({
    publishedCount: String(metrics.publishedCount),
    totalEngagement: String(metrics.totalEngagement),
    reach: String(metrics.reach),
    impression: String(metrics.impression),
    growthPercentage: String(metrics.growthPercentage),
  });
  const [loadingEval, setLoadingEval] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  const selectedStrategy =
    strategies.find((s) => s.id === metrics.strategyId) || strategies[0] || null;

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const publishedCount = Math.max(0, Number(manualForm.publishedCount) || 0);
    const totalEngagement = Math.max(0, Number(manualForm.totalEngagement) || 0);
    const reach = Math.max(0, Number(manualForm.reach) || 0);
    const impression = Math.max(0, Number(manualForm.impression) || 0);
    const growthPercentage = Number(manualForm.growthPercentage) || 0;

    const baseEng = Math.max(100, Math.round(totalEngagement / 4));
    const baseReach = Math.max(500, Math.round(reach / 4));

    onUpdateMetrics({
      ...metrics,
      publishedCount,
      totalEngagement,
      reach,
      impression,
      growthPercentage,
      weeklyTrend: [
        { label: 'Mgg 1', engagement: Math.round(baseEng * 0.6), reach: Math.round(baseReach * 0.65) },
        { label: 'Mgg 2', engagement: Math.round(baseEng * 0.85), reach: Math.round(baseReach * 0.85) },
        { label: 'Mgg 3', engagement: Math.round(baseEng * 1.15), reach: Math.round(baseReach * 1.1) },
        { label: 'Mgg 4', engagement: Math.round(baseEng * 1.4), reach: Math.round(baseReach * 1.4) },
      ],
    });
    setEditingManual(false);
  };

  const handleRunAIEvaluation = async () => {
    setEvalError(null);
    setLoadingEval(true);
    try {
      const res = await fetch('/api/evaluate-strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName:
            selectedStrategy?.input.focusTopic ||
            selectedStrategy?.input.brandName ||
            'Strategi Konten Utama',
          category: selectedStrategy?.input.category || 'Media Sosial',
          publishedCount: metrics.publishedCount,
          totalEngagement: metrics.totalEngagement,
          reach: metrics.reach,
          impression: metrics.impression,
          growthPercentage: metrics.growthPercentage,
          formatBreakdown: metrics.formatBreakdown,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengevaluasi strategi.');
      }
      onUpdateEvaluation(data.evaluation);
    } catch (err) {
      setEvalError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengevaluasi strategi.'
      );
    } finally {
      setLoadingEval(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
              Laporan & Evaluasi Strategi
            </h1>
            <p className="text-xs sm:text-sm text-[#28357A]/70">
              Pantau perkembangan performa dan susun langkah perbaikan strategi konten
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setManualForm({
              publishedCount: String(metrics.publishedCount),
              totalEngagement: String(metrics.totalEngagement),
              reach: String(metrics.reach),
              impression: String(metrics.impression),
              growthPercentage: String(metrics.growthPercentage),
            });
            setEditingManual((prev) => !prev);
          }}
          className="min-h-[42px] px-4 py-2 rounded-full bg-white border border-pink-200 hover:bg-pink-50 text-xs font-semibold text-[#1E285C] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#E468AD]" />
          <span>{editingManual ? 'Tutup Form Manual' : 'Input Data Manual'}</span>
        </button>
      </div>

      {/* Simulation Notice */}
      <div className="rounded-2xl bg-[#F3F6FF] border border-blue-200 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#28357A] shrink-0 mt-0.5" />
        <div className="text-xs text-[#1E285C] leading-relaxed">
          <p className="font-bold">Data Simulasi & Input Manual</p>
          <p className="mt-0.5 text-[#28357A]/80">
            Angka di halaman ini merupakan data simulasi atau data yang kamu masukkan secara manual untuk keperluan evaluasi strategi. Aplikasi belum mengambil data real-time langsung dari akun Instagram, TikTok, atau platform lainnya.
          </p>
        </div>
      </div>

      {/* Strategy Selector */}
      {strategies.length > 0 && (
        <div className="contentify-card rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-bold text-[#1E285C]">
            Proyek Strategi yang Dievaluasi:
          </label>
          <select
            value={selectedStrategy?.id ?? ''}
            onChange={(e) =>
              onUpdateMetrics({ ...metrics, strategyId: e.target.value })
            }
            className="min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9] px-3.5 py-2 text-xs font-semibold text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
          >
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.input.focusTopic || `Strategi Konten ${s.input.brandName}`} ({s.createdAt})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Manual Input Drawer */}
      {editingManual && (
        <form
          onSubmit={handleSaveManual}
          className="contentify-card rounded-3xl p-5 space-y-4 bg-[#FFF9FC]"
        >
          <h2 className="text-sm font-bold text-[#1E285C]">
            Perbarui Data Performa Manual
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#28357A] mb-1">
                Konten Terbit
              </label>
              <input
                type="number"
                min={0}
                value={manualForm.publishedCount}
                onChange={(e) =>
                  setManualForm({ ...manualForm, publishedCount: e.target.value })
                }
                className="w-full min-h-[40px] rounded-xl border border-pink-200 bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#28357A] mb-1">
                Total Engagement
              </label>
              <input
                type="number"
                min={0}
                value={manualForm.totalEngagement}
                onChange={(e) =>
                  setManualForm({ ...manualForm, totalEngagement: e.target.value })
                }
                className="w-full min-h-[40px] rounded-xl border border-pink-200 bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#28357A] mb-1">
                Reach
              </label>
              <input
                type="number"
                min={0}
                value={manualForm.reach}
                onChange={(e) =>
                  setManualForm({ ...manualForm, reach: e.target.value })
                }
                className="w-full min-h-[40px] rounded-xl border border-pink-200 bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#28357A] mb-1">
                Impression
              </label>
              <input
                type="number"
                min={0}
                value={manualForm.impression}
                onChange={(e) =>
                  setManualForm({ ...manualForm, impression: e.target.value })
                }
                className="w-full min-h-[40px] rounded-xl border border-pink-200 bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#28357A] mb-1">
                Pertumbuhan (%)
              </label>
              <input
                type="number"
                value={manualForm.growthPercentage}
                onChange={(e) =>
                  setManualForm({ ...manualForm, growthPercentage: e.target.value })
                }
                className="w-full min-h-[40px] rounded-xl border border-pink-200 bg-white px-3 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingManual(false)}
              className="min-h-[40px] px-4 py-2 rounded-full bg-white border border-pink-200 text-xs font-semibold text-[#28357A] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 py-2 rounded-full bg-[#28357A] text-white text-xs font-semibold cursor-pointer"
            >
              Terapkan Angka
            </button>
          </div>
        </form>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="contentify-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[#28357A]/65">
            Konten Dipublikasikan
          </p>
          <p className="mt-1.5 text-2xl font-display font-extrabold text-[#1E285C] tabular-nums">
            {metrics.publishedCount}
          </p>
        </div>
        <div className="contentify-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[#28357A]/65">
            Total Engagement
          </p>
          <p className="mt-1.5 text-2xl font-display font-extrabold text-[#1E285C] tabular-nums">
            {metrics.totalEngagement.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="contentify-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[#28357A]/65">
            Total Reach
          </p>
          <p className="mt-1.5 text-2xl font-display font-extrabold text-[#1E285C] tabular-nums">
            {metrics.reach.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="contentify-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[#28357A]/65">
            Total Impression
          </p>
          <p className="mt-1.5 text-2xl font-display font-extrabold text-[#1E285C] tabular-nums">
            {metrics.impression.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="contentify-card rounded-2xl p-4 col-span-2 sm:col-span-1 bg-gradient-to-br from-white to-[#FCE4F0]/60">
          <p className="text-[11px] font-semibold text-[#28357A]/65">
            Perkembangan Performa
          </p>
          <p className="mt-1.5 text-2xl font-display font-extrabold text-[#E468AD] tabular-nums inline-flex items-center gap-1">
            <TrendingUp className="w-5 h-5" />
            {metrics.growthPercentage >= 0 ? '+' : ''}
            {metrics.growthPercentage}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="contentify-card rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E285C]">
              Tren Engagement Mingguan
            </h2>
            <span className="text-xs font-medium text-[#28357A]/60">
              4 Minggu Terakhir
            </span>
          </div>
          <div className="mt-4">
            <TrendLineChart
              points={metrics.weeklyTrend.map((w) => ({
                label: w.label,
                value: w.engagement,
              }))}
              height={148}
            />
          </div>
        </section>

        <section className="contentify-card rounded-3xl p-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#E468AD]" />
            <h2 className="text-base font-bold text-[#1E285C]">
              Performa per Format Konten
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#28357A]/70">
            Rata-rata Engagement Rate berdasarkan jenis konten
          </p>
          <div className="mt-4">
            <HorizontalMetricBars
              items={metrics.formatBreakdown.map((f) => ({
                label: f.format,
                value: f.engagementRate,
                maxValue: 10,
                suffix: '% ER',
                subtext: `${f.postsCount} konten`,
              }))}
              barColor="#28357A"
            />
          </div>
        </section>
      </div>

      {/* Evaluasi Strategi */}
      <section className="contentify-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#E468AD]" />
            <h2 className="text-lg font-extrabold text-[#1E285C]">
              Evaluasi Strategi
            </h2>
          </div>

          <button
            type="button"
            onClick={handleRunAIEvaluation}
            disabled={loadingEval}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#28357A] hover:bg-[#1E285C] disabled:opacity-65 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {loadingEval ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengevaluasi Data...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#F9D2E6]" />
                <span>Evaluasi Ulang dengan AI</span>
              </>
            )}
          </button>
        </div>

        {evalError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{evalError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-4">
            <h3 className="text-xs font-bold text-[#E468AD]">
              Konten dengan Performa Terbaik
            </h3>
            <p className="mt-1.5 text-sm text-[#1E285C] leading-relaxed">
              {evaluation.bestPerformingContent}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F3F6FF] border border-blue-100 p-4">
            <h3 className="text-xs font-bold text-[#28357A]">
              Jenis Konten Paling Diminati Audiens
            </h3>
            <p className="mt-1.5 text-sm text-[#1E285C] leading-relaxed">
              {evaluation.mostPopularFormat}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border border-pink-100 p-4 space-y-2">
            <h3 className="text-xs font-bold text-[#1E285C]">
              Rekomendasi Perbaikan Strategi
            </h3>
            <ul className="space-y-2">
              {evaluation.improvementRecommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[#28357A]/85 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#E468AD] shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-pink-100 p-4 space-y-2">
            <h3 className="text-xs font-bold text-[#1E285C]">
              Saran Pengembangan Konten Berikutnya
            </h3>
            <ul className="space-y-2">
              {evaluation.nextContentSuggestions.map((sug, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[#28357A]/85 leading-relaxed"
                >
                  <Sparkles className="w-4 h-4 text-[#28357A] shrink-0 mt-0.5" />
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
