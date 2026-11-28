import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Info,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import type { AudienceAnalysisResult, AudienceFormInput } from '../types';
import { DonutChart, HorizontalMetricBars } from '../components/Charts';

interface AudienceAnalysisPageProps {
  latestAnalysis: AudienceAnalysisResult | null;
  canGoBack: boolean;
  onGoBack: () => void;
  onAnalysisComplete: (result: AudienceAnalysisResult) => void;
  onUseForStrategy: (result: AudienceAnalysisResult) => void;
  onOpenRecommendations: () => void;
}

const AGE_OPTIONS = [
  '13–17 tahun (Remaja)',
  '18–24 tahun (Mahasiswa & Gen Z)',
  '25–34 tahun (Pekerja Muda & Profesional)',
  '35–44 tahun (Dewasa Mapam)',
  '45+ tahun',
];

const OCCUPATION_OPTIONS = [
  'Pelajar / Mahasiswa',
  'Karyawan / Pekerja Kantoran',
  'Pemilik UMKM / Wirausaha',
  'Freelancer / Content Creator',
  'Ibu Rumah Tangga',
  'Lainnya',
];

const INTEREST_PRESETS = [
  'Fashion & OOTD',
  'Edukasi & Karier',
  'Kuliner & Jajanan',
  'Skincare & Beauty',
  'Teknologi & Gadget',
  'Bisnis & Keuangan',
  'Self-Development',
  'Hiburan & Lifestyle',
];

const PLATFORM_OPTIONS = [
  'Instagram',
  'TikTok',
  'YouTube',
  'Facebook',
  'X / Twitter',
  'LinkedIn',
];

const EMPTY_FORM: AudienceFormInput = {
  ageRange: '',
  gender: 'Semua Gender',
  location: '',
  occupation: '',
  interests: [],
  customInterest: '',
  habits: '',
  platforms: [],
};

export const AudienceAnalysisPage: React.FC<AudienceAnalysisPageProps> = ({
  latestAnalysis,
  canGoBack,
  onGoBack,
  onAnalysisComplete,
  onUseForStrategy,
  onOpenRecommendations,
}) => {
  const [form, setForm] = useState<AudienceFormInput>(
    latestAnalysis?.input ?? {
      ageRange: '18–24 tahun (Mahasiswa & Gen Z)',
      gender: 'Semua Gender',
      location: 'Kota Besar di Indonesia',
      occupation: 'Pelajar / Mahasiswa',
      interests: ['Fashion & OOTD', 'Edukasi & Karier'],
      customInterest: '',
      habits:
        'Sering scrolling konten singkat saat malam hari (19.00–22.00 WIB), suka konten tutorial praktis dan review jujur.',
      platforms: ['Instagram', 'TikTok'],
    }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AudienceAnalysisResult | null>(latestAnalysis);

  const toggleArrayValue = (field: 'interests' | 'platforms', value: string) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((item) => item !== value)
          : [...prev[field], value],
      };
    });
  };

  const handleFillExample = () => {
    setForm({
      ageRange: '18–24 tahun (Mahasiswa & Gen Z)',
      gender: 'Perempuan',
      location: 'Jabodetabek, Bandung & Surabaya',
      occupation: 'Pelajar / Mahasiswa',
      interests: ['Fashion & OOTD', 'Skincare & Beauty', 'Self-Development'],
      customInterest: 'Belanja produk lokal terjangkau',
      habits:
        'Aktif menonton Reels/TikTok saat istirahat siang dan malam hari sebelum tidur; sering menyimpan konten tips dan ikut polling Story.',
      platforms: ['Instagram', 'TikTok', 'YouTube'],
    });
    setError(null);
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/analyze-audience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menganalisis audiens.');
      }

      const fullResult: AudienceAnalysisResult = {
        id: `aud-${Date.now()}`,
        createdAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        input: form,
        ...data.analysis,
      };

      setResult(fullResult);
      onAnalysisComplete(fullResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menganalisis audiens.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Page Title */}
      <div className="flex items-center justify-between gap-3">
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
              Analisis Audiens
            </h1>
            <p className="text-xs sm:text-sm text-[#28357A]/70">
              Pahami profil, kebutuhan, dan kebiasaan audiens sebelum membuat konten
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="contentify-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-pink-100">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#E468AD]" />
            <h2 className="text-sm font-bold text-[#1E285C]">
              Karakteristik Target Audiens
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFillExample}
              className="px-3 py-1.5 rounded-full bg-[#FCE4F0] hover:bg-[#F9D2E6] text-[#1E285C] text-xs font-semibold transition-colors cursor-pointer"
            >
              Isi Contoh
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-full bg-[#FDF5F9] hover:bg-pink-100 text-[#28357A]/80 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Usia */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
              Usia Audiens
            </label>
            <select
              value={form.ageRange}
              onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
              className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
            >
              <option value="">Pilih rentang usia (atau kosongkan untuk estimasi)</option>
              {AGE_OPTIONS.map((age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              ))}
            </select>
          </div>

          {/* Jenis Kelamin */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
              Jenis Kelamin <span className="font-normal text-[#28357A]/60">(Opsional)</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Semua Gender', 'Perempuan', 'Laki-laki'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm({ ...form, gender: g })}
                  className={`min-h-[44px] px-2.5 py-2 rounded-2xl text-xs font-semibold border transition-colors cursor-pointer ${
                    form.gender === g
                      ? 'bg-[#28357A] text-white border-[#28357A]'
                      : 'bg-[#FDF5F9]/70 text-[#28357A] border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Lokasi */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
              Lokasi Audiens
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Contoh: Kota besar Indonesia, Jabodetabek, Bandung"
              className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
            />
          </div>

          {/* Pekerjaan / Status */}
          <div>
            <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
              Pekerjaan atau Status
            </label>
            <select
              value={form.occupation}
              onChange={(e) => setForm({ ...form, occupation: e.target.value })}
              className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] focus:outline-none focus:ring-2 focus:ring-[#28357A]"
            >
              <option value="">Pilih pekerjaan / status</option>
              {OCCUPATION_OPTIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Minat */}
        <div>
          <label className="block text-xs font-semibold text-[#1E285C] mb-2">
            Minat dan Ketertarikan
          </label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_PRESETS.map((interest) => {
              const active = form.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleArrayValue('interests', interest)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EB7AB7] text-white border-[#EB7AB7]'
                      : 'bg-white text-[#28357A] border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={form.customInterest}
            onChange={(e) => setForm({ ...form, customInterest: e.target.value })}
            placeholder="Tambah minat spesifik lainnya (opsional)..."
            className="mt-2.5 w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
          />
        </div>

        {/* Platform */}
        <div>
          <label className="block text-xs font-semibold text-[#1E285C] mb-2">
            Platform Media Sosial yang Sering Digunakan
          </label>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_OPTIONS.map((platform) => {
              const active = form.platforms.includes(platform);
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => toggleArrayValue('platforms', platform)}
                  className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#28357A] text-white border-[#28357A]'
                      : 'bg-white text-[#28357A] border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  {platform}
                </button>
              );
            })}
          </div>
        </div>

        {/* Kebiasaan */}
        <div>
          <label className="block text-xs font-semibold text-[#1E285C] mb-1.5">
            Kebiasaan Menggunakan Media Sosial
          </label>
          <textarea
            rows={2}
            value={form.habits}
            onChange={(e) => setForm({ ...form, habits: e.target.value })}
            placeholder="Contoh: Aktif malam hari pukul 19.00-22.00 WIB, suka video pendek edukatif, sering membaca kolom komentar..."
            className="w-full rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 py-2.5 text-sm text-[#1E285C] placeholder:text-[#28357A]/40 focus:outline-none focus:ring-2 focus:ring-[#28357A]"
          />
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#28357A]/65">
            Jika sebagian kolom dikosongkan, sistem akan membuat estimasi otomatis berdasarkan data yang ada.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[46px] px-6 py-3 rounded-full bg-[#28357A] hover:bg-[#1E285C] disabled:opacity-65 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#28357A]/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menganalisis Audiens...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#F9D2E6]" />
                <span>Analisis Audiens</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results Section */}
      {result && (
        <div className="space-y-5">
          {/* Estimate or Confirmed Notice */}
          <div
            className={`rounded-2xl p-4 border flex items-start gap-3 ${
              result.isEstimate
                ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                : 'bg-[#DCE9FF]/55 border-blue-200 text-[#1E285C]'
            }`}
          >
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold">
                {result.isEstimate
                  ? 'Mode Estimasi (Data Audiens Terbatas)'
                  : 'Analisis Profil Audiens Terverifikasi'}
              </p>
              <p className="mt-0.5">{result.estimationNote}</p>
            </div>
          </div>

          {/* Persona Overview */}
          <section className="contentify-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E468AD]">
                  Persona Target Audiens · {result.createdAt}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#1E285C]">
                  {result.personaTitle}
                </h2>
                <p className="mt-2 text-sm text-[#28357A]/85 leading-relaxed">
                  {result.characteristicsSummary}
                </p>
              </div>
              <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onUseForStrategy(result)}
                  className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Buat Strategi dari Analisis Ini</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenRecommendations}
                  className="min-h-[42px] px-4 py-2 rounded-full bg-[#FCE4F0] hover:bg-[#F9D2E6] text-[#1E285C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Lihat Rekomendasi Konten</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-pink-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {result.keyTraits.slice(0, 3).map((trait) => (
                <div
                  key={trait}
                  className="rounded-2xl bg-[#FDF5F9] px-3.5 py-2.5 text-xs font-medium text-[#1E285C]"
                >
                  {trait}
                </div>
              ))}
            </div>
          </section>

          {/* Visualisasi Segmentasi & Minat */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="contentify-card rounded-3xl p-5">
              <h3 className="text-base font-bold text-[#1E285C]">
                Segmentasi Demografi
              </h3>
              <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
                <DonutChart
                  segments={result.demographicSegments.map((s, i) => ({
                    label: s.label,
                    percentage: s.percentage,
                    color: ['#28357A', '#5A78C9', '#B7BFE8', '#EB7AB7'][i % 4],
                  }))}
                  size={136}
                  centerLabel={`${result.demographicSegments[0]?.percentage ?? 0}%`}
                  centerSublabel="Utama"
                />
                <div className="flex-1 space-y-3 w-full">
                  {result.demographicSegments.map((seg, i) => (
                    <div key={seg.label} className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs font-bold text-[#1E285C]">
                        <span className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                              backgroundColor: ['#28357A', '#5A78C9', '#B7BFE8', '#EB7AB7'][i % 4],
                            }}
                          />
                          {seg.label}
                        </span>
                        <span className="font-mono tabular-nums">{seg.percentage}%</span>
                      </div>
                      <p className="text-xs text-[#28357A]/70 leading-snug pl-4">
                        {seg.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="contentify-card rounded-3xl p-5">
              <h3 className="text-base font-bold text-[#1E285C]">
                Minat & Perilaku Audiens
              </h3>
              <p className="mt-1.5 text-xs text-[#28357A]/75 leading-relaxed">
                {result.behaviorSummary}
              </p>
              <div className="mt-4">
                <HorizontalMetricBars
                  items={result.interestScores.map((s) => ({
                    label: s.topic,
                    value: s.affinity,
                    suffix: '%',
                  }))}
                  barColor="#EB7AB7"
                />
              </div>
            </section>
          </div>

          {/* Kebutuhan & Permasalahan */}
          <section className="contentify-card rounded-3xl p-5">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#E468AD]" />
              <h3 className="text-base font-bold text-[#1E285C]">
                Kebutuhan & Permasalahan Audiens
              </h3>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {result.needsAndPainPoints.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-4 space-y-2"
                >
                  <p className="text-xs font-bold text-[#28357A]">
                    Kebutuhan: {item.need}
                  </p>
                  <p className="text-xs text-[#28357A]/80 leading-relaxed">
                    <span className="font-semibold text-[#1E285C]">Kendala:</span>{' '}
                    {item.painPoint}
                  </p>
                  <p className="text-xs text-[#1E285C] bg-white rounded-xl p-2.5 border border-pink-100">
                    <span className="font-semibold text-[#E468AD]">Sudut Konten:</span>{' '}
                    {item.contentAngle}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Jenis Konten & Waktu Publikasi */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="contentify-card rounded-3xl p-5">
              <h3 className="text-base font-bold text-[#1E285C]">
                Jenis Konten yang Berpotensi Menarik Perhatian
              </h3>
              <div className="mt-3.5 space-y-2.5">
                {result.recommendedContentTypes.map((ct) => (
                  <div
                    key={ct.type}
                    className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1E285C]">{ct.type}</span>
                      <span className="font-semibold text-[#E468AD]">{ct.format}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#28357A]/80 leading-relaxed">
                      {ct.fitReason}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="contentify-card rounded-3xl p-5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#28357A]" />
                <h3 className="text-base font-bold text-[#1E285C]">
                  Waktu Publikasi yang Direkomendasikan
                </h3>
              </div>
              <div className="mt-3.5 space-y-2.5">
                {result.recommendedPostingTimes.map((slot) => (
                  <div
                    key={slot.platform}
                    className="rounded-2xl bg-[#F3F6FF] border border-blue-100 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E285C]">
                        {slot.platform}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#28357A] tabular-nums">
                        {slot.bestHours}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#28357A]/85">
                      Hari terbaik: {slot.bestDays}
                    </p>
                    <p className="mt-1 text-xs text-[#28357A]/70 leading-relaxed">
                      {slot.reason}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
