import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FolderOpen,
  LogOut,
  RotateCcw,
  Settings,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import type { StrategyResult, UserProfile } from '../types';
import { ProfileAvatarBadge } from '../components/BrandLogo';

interface ProfilePageProps {
  profile: UserProfile;
  strategies: StrategyResult[];
  canGoBack: boolean;
  onGoBack: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  onOpenStrategyDetail: (strategy: StrategyResult) => void;
  onDeleteStrategy: (id: string) => void;
  onClearAllStrategies: () => void;
  onRestoreSampleStrategy: () => void;
  onLogout: () => void;
}

const AVATAR_OPTIONS = [
  { id: 'creator-1', label: 'Soft Pink' },
  { id: 'creator-2', label: 'Pastel Blue' },
  { id: 'creator-3', label: 'Lavender' },
  { id: 'creator-4', label: 'Navy' },
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  strategies,
  canGoBack,
  onGoBack,
  onUpdateProfile,
  onOpenStrategyDetail,
  onDeleteStrategy,
  onClearAllStrategies,
  onRestoreSampleStrategy,
  onLogout,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setEditing(false);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const toggleSetting = (key: keyof UserProfile['settings']) => {
    const next: UserProfile = {
      ...profile,
      settings: {
        ...profile.settings,
        [key]: !profile.settings[key],
      },
    };
    onUpdateProfile(next);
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
            Profil Pengguna
          </h1>
          <p className="text-xs sm:text-sm text-[#28357A]/70">
            Kelola informasi akun, riwayat strategi, dan pengaturan aplikasi
          </p>
        </div>
      </div>

      {/* Profile Header Card */}
      <section className="contentify-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ProfileAvatarBadge
              name={profile.name}
              avatarId={profile.avatarId}
              size="lg"
            />
            <div>
              <h2 className="text-xl font-extrabold text-[#1E285C]">
                {profile.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#28357A]/75">{profile.email}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#E468AD] font-semibold">
                <span>{profile.role}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#28357A]/70 font-medium">{profile.niche}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedFeedback && (
              <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Tersimpan
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setDraft(profile);
                setEditing((prev) => !prev);
              }}
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#FCE4F0] hover:bg-[#F9D2E6] text-xs font-semibold text-[#1E285C] cursor-pointer"
            >
              {editing ? 'Batal' : 'Edit Profil'}
            </button>
          </div>
        </div>

        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 pt-5 border-t border-pink-100 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1E285C] mb-1">
                  Nama Pengguna
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  required
                  className="w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E285C] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  required
                  className="w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E285C] mb-1">
                  Peran / Profesi
                </label>
                <input
                  type="text"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E285C] mb-1">
                  Fokus Kategori Konten
                </label>
                <input
                  type="text"
                  value={draft.niche}
                  onChange={(e) => setDraft({ ...draft, niche: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FDF5F9]/60 px-3.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E285C] mb-2">
                Tema Warna Avatar
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, avatarId: opt.id })}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      draft.avatarId === opt.id
                        ? 'bg-[#28357A] text-white border-[#28357A]'
                        : 'bg-white text-[#28357A] border-pink-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#28357A] hover:bg-[#1E285C] text-white text-xs font-semibold cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Riwayat Strategi Konten */}
      <section className="contentify-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#E468AD]" />
            <h3 className="text-base font-bold text-[#1E285C]">
              Riwayat Strategi Konten ({strategies.length})
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {strategies.length === 0 ? (
              <button
                type="button"
                onClick={onRestoreSampleStrategy}
                className="px-3 py-1.5 rounded-full bg-[#FCE4F0] text-[#1E285C] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Muat Contoh Strategi</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClearAllStrategies}
                className="px-3 py-1.5 rounded-full bg-[#FDF5F9] hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer"
              >
                Kosongkan Riwayat
              </button>
            )}
          </div>
        </div>

        {strategies.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-pink-200 bg-[#FDF5F9] p-5 text-center">
            <FolderOpen className="w-6 h-6 mx-auto text-[#E468AD]" />
            <p className="mt-2 text-xs font-semibold text-[#1E285C]">
              Riwayat strategi masih kosong
            </p>
            <p className="mt-0.5 text-xs text-[#28357A]/70">
              Strategi yang kamu buat akan tersimpan otomatis di sini.
            </p>
          </div>
        ) : (
          <div className="mt-3.5 space-y-2.5">
            {strategies.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#FDF5F9] border border-pink-100 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1E285C] truncate">
                    {item.input.focusTopic || `Strategi Konten ${item.input.brandName}`}
                  </p>
                  <p className="text-xs text-[#28357A]/70 mt-0.5">
                    {item.input.category} · {item.createdAt} · {item.input.platforms.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenStrategyDetail(item)}
                    aria-label="Buka strategi"
                    className="min-w-[38px] min-h-[38px] rounded-full bg-white border border-pink-200 hover:bg-[#FCE4F0] text-[#28357A] flex items-center justify-center cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteStrategy(item.id)}
                    aria-label="Hapus strategi"
                    className="min-w-[38px] min-h-[38px] rounded-full bg-white border border-pink-200 hover:bg-red-50 text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pengaturan Aplikasi */}
      <section className="contentify-card rounded-3xl p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#28357A]" />
          <h3 className="text-base font-bold text-[#1E285C]">
            Pengaturan Aplikasi
          </h3>
        </div>

        <div className="divide-y divide-pink-100">
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1E285C]">
                Notifikasi Pengingat Jadwal Konten
              </p>
              <p className="text-xs text-[#28357A]/70">
                Tampilkan pengingat jam publikasi optimal di Beranda
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.settings.scheduleReminders}
              onClick={() => toggleSetting('scheduleReminders')}
              className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 cursor-pointer ${
                profile.settings.scheduleReminders ? 'bg-[#28357A]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  profile.settings.scheduleReminders ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1E285C]">
                Mode Estimasi Otomatis
              </p>
              <p className="text-xs text-[#28357A]/70">
                Aktifkan estimasi cerdas saat data input audiens masih terbatas
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.settings.autoEstimateMode}
              onClick={() => toggleSetting('autoEstimateMode')}
              className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 cursor-pointer ${
                profile.settings.autoEstimateMode ? 'bg-[#28357A]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  profile.settings.autoEstimateMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Keluar Akun */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-red-200 hover:bg-red-50 text-red-700 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Akun</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {confirmLogout && (
        <div className="fixed inset-0 z-50 bg-[#1E285C]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-pink-100 space-y-4">
            <h3 className="text-base font-extrabold text-[#1E285C]">
              Keluar dari Akun?
            </h3>
            <p className="text-xs text-[#28357A]/80 leading-relaxed">
              Strategi yang sudah tersimpan di perangkat tetap aman. Kamu bisa masuk kembali kapan saja.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="min-h-[42px] px-4 py-2 rounded-full bg-[#FDF5F9] text-xs font-semibold text-[#1E285C] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogout(false);
                  onLogout();
                }}
                className="min-h-[42px] px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
