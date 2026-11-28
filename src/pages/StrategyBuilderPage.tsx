import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookmarkCheck,
  Calendar,
  Check,
  Copy,
  Edit3,
  Loader2,
  MessageSquareText,
  PlusCircle,
  Sparkles,
  Video,
} from 'lucide-react';
import type {
  AudienceAnalysisResult,
  StrategyFormInput,
  StrategyResult,
} from '../types';

interface StrategyBuilderPageProps {
  latestAudience: AudienceAnalysisResult | null;
  initialStrategy: StrategyResult | null;
  prefillInput?: Partial<StrategyFormInput> | null;
  canGoBack: boolean;
  onGoBack: () => void;
  onSaveStrategy: (strategy: StrategyResult) => void;
  onClearInitial: () => void;
}

const CATEGORY_OPTIONS = [
  'Fashion & Lifestyle',
  'Edukasi & Belajar',
  'Kuliner / F&B',
  'Skincare & Beauty',
  'Teknologi & Gadget',
  'Bisnis & UMKM',
  'Kesehatan & Fitness',
];

const GOAL_OPTIONS = [
  'Brand Awareness',
  'Engagement',
  'Edukasi',
  'Promosi',
  'Penjualan',
];

const PLATFORM_OPTIONS = [
  'Instagram',
  'TikTok',
  'YouTube',
  'Facebook',
  'LinkedIn',
  'Lainnya',
];

const STYLE_OPTIONS = [
  'Informatif',
  'Edukatif',
  'Persuasif',
  'Entertaining',
  'Storytelling',
];

const PERIOD_OPTIONS = [
  '1 Minggu (7 Hari)',
  '2 Minggu (14 Hari)',
  '1 Bulan (30 Hari)',
];

const DEFAULT_FORM: StrategyFormInput = {
  brandName: '',
  category: 'Fashion & Lifestyle',
  goal: 'Engagement',
  targetAudience: '',
  platforms: ['Instagram', 'TikTok'],
  communicationStyle: 'Edukatif',
  planningPeriod: '1 Minggu (7 Hari)',
  focusTopic: '',
};

export const StrategyBuilderPage: React.FC<StrategyBuilderPageProps> = ({
  latestAudience,
  initialStrategy,
  prefillInput,
  canGoBack,
  onGoBack,
  onSaveStrategy,
  onClearInitial,
}) => {
  const [form, setForm] = useState<StrategyFormInput>(() => {
    if (initialStrategy) return initialStrategy.input;
    return {
      ...DEFAULT_FORM,
      ...(prefillInput || {}),
      targetAudience:
        prefillInput?.targetAudience ||
        (latestAudience
          ? `${latestAudience.personaTitle} — ${latestAudience.characteristicsSummary}`
          : ''),
    };
  });

  const [strategy, setStrategy] = useState<StrategyResult | null>(initialStrategy);
  const [isEditing, setIsEditing] = useState<boolean>(!initialStrategy);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [calendarFilter, setCalendarFilter] = useState<string>('Semua');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSavedLocally, setIsSavedLocally] = useState<boolean>(Boolean(initialStrategy));

  useEffect(() => {
    if (initialStrategy) {
      setStrategy(initialStrategy);
      setForm(initialStrategy.input);
      setIsEditing(false);
      setIsSavedLocally(true);
    }
  }, [initialStrategy]);

  useEffect(() => {
    if (prefillInput && !initialStrategy) {
      setForm((prev) => ({
        ...prev,
        ...prefillInput,
      }));
      setIsEditing(true);
    }
  }, [prefillInput, initialStrategy]);

  const togglePlatform = (platform: string) => {
    setForm((prev) => {
      const exists = prev.platforms.includes(platform);
      return {
        ...prev,
        platforms: exists
          ? prev.platforms.filter((p) => p !== platform)
          : [...prev.platforms, platform],
      };
    });
  };

  const handleUseAudience = () => {
    if (!latestAudience) return;
    setForm((prev) => ({
      ...prev,
      targetAudience: `${latestAudience.personaTitle}: ${latestAudience.characteristicsSummary}`,
      platforms:
        latestAudience.input.platforms.length > 0
          ? latestAudience.input.platforms
          : prev.platforms,
    }));
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored silently
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.brandName.trim()) {
      setError('Mohon masukkan nama brand atau akun media sosial terlebih dahulu.');
      return;
    }
    if (!form.targetAudience.trim()) {
      setError('Mohon isi deskripsi target audiens.');
      return;
    }
    if (form.platforms.length === 0) {
      setError('Pilih minimal satu platform media sosial.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/generate-strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          audienceContext: latestAudience
            ? `${latestAudience.personaTitle}. Minat: ${latestAudience.interestScores
                .map((i) => i.topic)
                .join(', ')}. Perilaku: ${latestAudience.behaviorSummary}`
            : '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat strategi konten.');
      }

      const generated: StrategyResult = {
        id: strategy?.id && isEditing ? strategy.id : `strat-${Date.now()}`,
        createdAt:
          strategy?.createdAt && isEditing
            ? strategy.createdAt
            : new Date().toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }),
        updatedAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        input: { ...form },
        ...data.strategy,
      };

      setStrategy(generated);
      setIsEditing(false);
      setIsSavedLocally(false);
      setCalendarFilter('Semua');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menghasilkan strategi.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!strategy) return;
    onSaveStrategy(strategy);
    setIsSavedLocally(true);
  };

  const handleEditMode = () => {
    if (strategy) {
      setForm(strategy.input);
    }
    setIsEditing(true);
  };

  const handleNewStrategy = () => {
    onClearInitial();
    setStrategy(null);
    setForm({
      ...DEFAULT_FORM,
      targetAudience: latestAudience
        ? `${latestAudience.personaTitle} — ${latestAudience.characteristicsSummary}`
        : '',
    });
    setIsEditing(true);
    setIsSavedLocally(false);
    setError(null);
  };

  const filteredCalendar =
    strategy?.contentCalendar.filter((item) =>
      calendarFilter === 'Semua'
        ? true
        : item.platform.toLowerCase().includes(calendarFilter.toLowerCase())
    ) ?? [];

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
              Buat Strategi Konten
            </h1>
            <p className="text-xs sm:text-sm text-[#28357A]/70">
              Susun ide, format, kalender publikasi, caption, dan CTA yang terpersonalisasi
            </p>
          </div>
        </div>

        {strategy && !isEditing && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                isSavedLocally
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#28357A] hover:bg-[#1E285C] text-white'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" />
              <span>{isSavedLocally ? 'Tersimpan' : 'Simpan Strategi'}</span>
            </button>
            <button
              type="button"
              onClick={handleEditMode}
              className="min-h-[42px] px-4 py-2 rounded-full bg-white border border-pink-200 hover:bg-pink-50 text-[#1E285C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Strategi</span>
            </button>
            <button
              type="button"
              onClick={handleNewStrategy}
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#FCE4F0] hover:bg-[#F9D2E6] text-[#1E285C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Buat Strategi Baru</span>
            </button>
          </div>
        )}
      </div>

      {/* Form Builder */}
      {isEditing && (
        <form onSubmit={handleGenerate} className="contentify-card rounded-3xl p-5 sm:p-6 space-y-5">
          {latestAudience && (
            <div className="rounded-2xl bg-[#F3F6FF] border border-blue-100 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-xs text-[#1E285C]">
                <span className="font-bold">Hasil Analisis Audiens Tersedia:</span>{' '}
                {latestAudience.personaTitle}
              </div>
              <button
                type="button"
                onClick={handleUseAudience}
                className="px-3 py-1.5 rounded-full bg-white border border-blue-200 hover:bg-blue-50 text-xs font-semibold text-[#28357A] shrink-0 cursor-pointer"
              >
                Terapkan ke Form
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
                Nama Brand atau Akun Media Sosial *
              </label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                placeholder="Contoh: Kopi Senja, @belajarbareng.id, NusaWear"
                className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
                Bidang atau Kategori Konten *
              </label>
              <select
                value={
                  CATEGORY_OPTIONS.includes(form.category) ? form.category : '__custom'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom') {
                    setForm({ ...form, category: e.target.value });
                  }
                }}
                className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tujuan */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-2">
              Tujuan Pembuatan Konten *
            </label>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setForm({ ...form, goal })}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    form.goal === goal
                      ? 'bg-[#28357A] text-white border-[#28357A]'
                      : 'bg-white text-[#28357A] border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          {/* Target Audiens */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
              Target Audiens *
            </label>
            <textarea
              rows={2}
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              placeholder="Contoh: Mahasiswa usia 18-24 tahun yang mencari inspirasi outfit kuliah terjangkau atau tips produktivitas"
              className="w-full rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
            />
          </div>

          {/* Platform */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-2">
              Platform Media Sosial yang Digunakan *
            </label>
            <div className="flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((platform) => {
                const active = form.platforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EB7AB7] text-white border-[#EB7AB7]'
                        : 'bg-white text-[#28357A] border-pink-200 hover:bg-pink-50'
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Gaya Komunikasi */}
            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-2">
                Gaya Komunikasi Konten
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLE_OPTIONS.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setForm({ ...form, communicationStyle: style })}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      form.communicationStyle === style
                        ? 'bg-[#28357A] text-white border-[#28357A]'
                        : 'bg-white text-[#28357A] border-pink-200 hover:bg-pink-50'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Periode */}
            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-2">
                Periode Perencanaan Konten
              </label>
              <div className="flex flex-wrap gap-2">
                {PERIOD_OPTIONS.map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setForm({ ...form, planningPeriod: period })}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      form.planningPeriod === period
                        ? 'bg-[#28357A] text-white border-[#28357A]'
                        : 'bg-white text-[#28357A] border-pink-200 hover:bg-pink-50'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
              Topik atau Kampanye Khusus <span className="font-normal text-[#28357A]/60">(Opsional)</span>
            </label>
            <input
              type="text"
              value={form.focusTopic ?? ''}
              onChange={(e) => setForm({ ...form, focusTopic: e.target.value })}
              placeholder="Contoh: Peluncuran koleksi akhir tahun, promo mahasiswa baru"
              className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
            />
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {strategy && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-pink-200 text-xs font-semibold text-[#28357A] hover:bg-pink-50 cursor-pointer"
              >
                Batal Edit
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] px-6 py-3 rounded-full bg-[#28357A] hover:bg-[#1E285C] disabled:opacity-65 text-white font-display font-semibold text-sm flex items-center gap-2 shadow-md shadow-[#28357A]/20 transition-all cursor-pointer whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyusun Strategi Konten...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#F9D2E6]" />
                  <span>Buat Strategi</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Strategy Output */}
      {strategy && !isEditing && (
        <div className="space-y-5">
          {/* Summary Banner */}
          <section className="contentify-card rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-white to-[#FCE4F0]/35">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#28357A]/70">
              <span className="font-semibold text-[#E468AD]">{strategy.input.category}</span>
              <span aria-hidden="true">·</span>
              <span>Tujuan: {strategy.input.goal}</span>
              <span aria-hidden="true">·</span>
              <span>Gaya: {strategy.input.communicationStyle}</span>
              <span aria-hidden="true">·</span>
              <span>{strategy.input.planningPeriod}</span>
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold text-[#1E285C]">
              {strategy.input.focusTopic || `Strategi Konten ${strategy.input.brandName}`}
            </h2>
            <p className="mt-2 text-sm text-[#28357A]/85 leading-relaxed">
              {strategy.summary}
            </p>
            <p className="mt-2 text-xs text-[#28357A]/70">
              <strong className="text-[#1E285C]">Target Audiens:</strong> {strategy.input.targetAudience}
            </p>
          </section>

          {/* a. Rekomendasi Ide Konten */}
          <section className="contentify-card rounded-3xl p-5">
            <h3 className="text-base font-bold text-[#1E285C]">
              a. Rekomendasi Ide Konten
            </h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {strategy.contentIdeas.map((idea, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#E468AD]">{idea.recommendedPlatform}</span>
                      <span className="font-mono text-[#28357A]/60 tabular-nums">Ide #{idx + 1}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-[#1E285C]">
                      {idea.title}
                    </h4>
                    <p className="mt-1.5 text-xs font-medium text-[#28357A] bg-white rounded-xl p-2.5 border border-pink-100">
                      Hook: &ldquo;{idea.hook}&rdquo;
                    </p>
                    <p className="mt-2 text-xs text-[#28357A]/80 leading-relaxed">
                      {idea.description}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-pink-100 text-xs text-[#28357A]/75">
                    <span className="font-semibold text-[#1E285C]">Relevansi:</span>{' '}
                    {idea.relevanceReason}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* b. Rekomendasi Format & c. Strategi Komunikasi */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="contentify-card rounded-3xl p-5">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-[#E468AD]" />
                <h3 className="text-base font-bold text-[#1E285C]">
                  b. Rekomendasi Format Konten
                </h3>
              </div>
              <div className="mt-4 space-y-3">
                {strategy.formatRecommendations.map((fmt) => (
                  <div
                    key={fmt.platform}
                    className="rounded-2xl bg-[#F3F6FF] border border-blue-100 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#1E285C]">
                        {fmt.platform}
                      </span>
                      <span className="text-xs font-semibold text-[#28357A]">
                        {fmt.frequencyPerWeek}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[#28357A]">
                      Format: {fmt.formats.join(' · ')}
                    </p>
                    <p className="mt-1.5 text-xs text-[#28357A]/80 leading-relaxed">
                      {fmt.executionTip}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="contentify-card rounded-3xl p-5">
              <div className="flex items-center gap-2">
                <MessageSquareText className="w-4 h-4 text-[#28357A]" />
                <h3 className="text-base font-bold text-[#1E285C]">
                  c. Rekomendasi Strategi Komunikasi
                </h3>
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3.5">
                  <p className="font-bold text-[#1E285C]">Gaya Bahasa</p>
                  <p className="mt-1 text-[#28357A]/85 leading-relaxed">
                    {strategy.communicationStrategy.toneOfVoice}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3.5">
                  <p className="font-bold text-[#1E285C]">Pesan Utama</p>
                  <p className="mt-1 text-[#28357A]/85 leading-relaxed">
                    {strategy.communicationStrategy.coreMessage}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3.5">
                  <p className="font-bold text-[#1E285C]">Pendekatan & Hook Penarik Perhatian</p>
                  <p className="mt-1 text-[#28357A]/85 leading-relaxed">
                    {strategy.communicationStrategy.communicationApproach}
                  </p>
                  <ul className="mt-2 space-y-1 text-[#1E285C] list-disc list-inside">
                    {strategy.communicationStrategy.attentionHooks.map((hook, i) => (
                      <li key={i}>{hook}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* d. Content Calendar */}
          <section className="contentify-card rounded-3xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#E468AD]" />
                <h3 className="text-base font-bold text-[#1E285C]">
                  d. Content Calendar
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['Semua', ...strategy.input.platforms].map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setCalendarFilter(plat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      calendarFilter === plat
                        ? 'bg-[#28357A] text-white'
                        : 'bg-[#FDF5F9] text-[#28357A] hover:bg-pink-100'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[620px]">
                <thead>
                  <tr className="border-b border-pink-100 text-[11px] font-bold text-[#28357A]/70">
                    <th className="py-2.5 pr-3">Hari & Tanggal</th>
                    <th className="py-2.5 px-3">Tema Konten</th>
                    <th className="py-2.5 px-3">Jenis Konten</th>
                    <th className="py-2.5 px-3">Platform</th>
                    <th className="py-2.5 pl-3">Tujuan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-100/70 text-xs">
                  {filteredCalendar.map((entry, idx) => (
                    <tr key={idx} className="hover:bg-[#FDF5F9]/70">
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="font-bold text-[#1E285C]">{entry.dayLabel}</div>
                        <div className="text-[11px] text-[#28357A]/65 tabular-nums">
                          {entry.dateLabel}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#1E285C]">{entry.theme}</div>
                        <div className="text-[11px] text-[#28357A]/70 mt-0.5">
                          {entry.hookIdea}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#28357A] font-medium whitespace-nowrap">
                        {entry.contentType}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#E468AD] whitespace-nowrap">
                        {entry.platform}
                      </td>
                      <td className="py-3 pl-3 text-[#28357A] whitespace-nowrap">
                        {entry.goal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* e. Rekomendasi Caption & f. Call to Action */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="contentify-card rounded-3xl p-5">
              <h3 className="text-base font-bold text-[#1E285C]">
                e. Rekomendasi Caption
              </h3>
              <div className="mt-4 space-y-3.5">
                {strategy.captionRecommendations.map((cap, idx) => {
                  const fullCaption = `${cap.captionText}\n\n${cap.cta}\n\n${cap.hashtags.join(' ')}`;
                  const copyKey = `cap-${idx}`;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-[#E468AD]">
                            {cap.platform}
                          </span>
                          <h4 className="text-sm font-bold text-[#1E285C]">
                            {cap.topicTitle}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(copyKey, fullCaption)}
                          className="min-h-[36px] px-3 py-1.5 rounded-full bg-white border border-pink-200 hover:bg-pink-50 text-xs font-semibold text-[#28357A] inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          {copiedId === copyKey ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-[#28357A]/85 whitespace-pre-line leading-relaxed">
                        {cap.captionText}
                      </p>
                      <p className="text-xs font-medium text-[#28357A]">
                        {cap.hashtags.join(' ')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="contentify-card rounded-3xl p-5">
              <h3 className="text-base font-bold text-[#1E285C]">
                f. Call to Action (CTA)
              </h3>
              <div className="mt-4 space-y-3">
                {strategy.ctaRecommendations.map((cta, idx) => {
                  const copyKey = `cta-${idx}`;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#F3F6FF] border border-blue-100 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-[#1E285C]">
                          {cta.ideaTitle}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleCopy(copyKey, cta.ctaText)}
                          className="px-2.5 py-1 rounded-full bg-white border border-blue-200 hover:bg-blue-50 text-[11px] font-semibold text-[#28357A] inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          {copiedId === copyKey ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedId === copyKey ? 'Disalin' : 'Salin'}</span>
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-[#28357A]">
                        &ldquo;{cta.ctaText}&rdquo;
                      </p>
                      <p className="text-[11px] text-[#28357A]/75">
                        Tips: {cta.placementTip}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Bottom Save CTA Bar */}
          <div className="contentify-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#28357A]/80">
              Simpan strategi ini agar muncul di Proyek Terakhir & halaman Laporan.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleEditMode}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white border border-pink-200 text-xs font-semibold text-[#1E285C] hover:bg-pink-50 cursor-pointer"
              >
                Edit Strategi
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>Simpan Strategi</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
