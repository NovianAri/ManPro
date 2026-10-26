import React, { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { dataService } from '../services/dataService';
import type { UserPreferences } from '../services/dataService';

interface SettingsProps {
  onNavigate: (path: string) => void;
  onShowToast: (message: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ onNavigate, onShowToast }) => {
  const [shareProgress, setShareProgress] = useState<boolean>(true);
  const [silentMode, setSilentMode] = useState<boolean>(true);
  const [autoIdleTimeout, setAutoIdleTimeout] = useState<number>(60);

useEffect(() => {
  const preferences = dataService.getUserPreferences();

  setShareProgress(preferences.shareProgress);
  setSilentMode(preferences.silentMode);
  setAutoIdleTimeout(preferences.autoIdleTimeout);
}, []);
  const [authUser, setAuthUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;

      if (!error) {
        setAuthUser(data.user);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = () => {
  const preferences: UserPreferences = {
    shareProgress,
    silentMode,
    autoIdleTimeout,
  };

  dataService.saveUserPreferences(preferences);
  onShowToast('Preferensi membaca Anda berhasil disimpan.');
};

  const handleResetData = () => {
    if (window.confirm('Kembalikan seluruh data prototipe ke kondisi awal?')) {
      dataService.resetPrototypeData();
      onShowToast('Data prototipe telah diatur ulang ke kondisi awal.');
      window.location.reload();
    }
  };

  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    onShowToast('Gagal logout. Silakan coba lagi.');
    return;
  }

  onShowToast('Berhasil logout.');
  onNavigate('/');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8 pb-24 md:pb-12">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-secondary mb-1">
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>Konfigurasi Suaka</span>
        </div>
        <h1 className="text-3xl font-headline font-normal text-primary tracking-tight">
          Pengaturan & Etika Membaca
        </h1>
        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
          Atur kenyamanan ruang baca pribadi Anda, kendalikan privasi di Reading Room, dan pahami
          etika akses buku di RumaBaca.
        </p>
      </div>

      {/* User Profile Card */}
      
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center text-2xl font-bold ring-2 ring-primary/20">
          {(authUser?.email?.[0] || 'R').toUpperCase()}
        </div>

        <div>
          <h2 className="text-lg font-headline font-bold text-primary">
            {authUser?.user_metadata?.full_name ||
              authUser?.user_metadata?.name ||
              authUser?.email?.split('@')[0] ||
              'Pembaca RumaBaca'}
          </h2>

          <p className="text-xs text-secondary">
            {authUser?.email || 'Email belum tersedia'}
          </p>

          <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary-container text-on-secondary-fixed">
            Akun Supabase
          </span>
        </div>
      </section>

      {/* Privacy & Reading Room Preferences */}
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-4">
        <h3 className="text-base font-headline font-semibold text-primary">
          Privasi di Reading Room Komunal
        </h3>

        <div className="space-y-3.5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={shareProgress}
              onChange={(e) => setShareProgress(e.target.checked)}
              className="mt-1 rounded border-outline-variant text-primary focus:ring-primary w-4 h-4 cursor-pointer"
            />
            <div>
              <span className="text-xs font-bold text-on-surface block">
                Bagikan Progres Bacaan di Reading Room
              </span>
              <span className="text-xs text-on-surface-variant leading-relaxed">
                Bila dimatikan, kehadiran Anda tetap tercatat di ruang hening namun nomor halaman dan
                persentase bacaan Anda disembunyikan dalam Mode Privat.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={silentMode}
              onChange={(e) => setSilentMode(e.target.checked)}
              className="mt-1 rounded border-outline-variant text-primary focus:ring-primary w-4 h-4 cursor-pointer"
            />
            <div>
              <span className="text-xs font-bold text-on-surface block">
                Notifikasi Sepenuhnya Hening
              </span>
              <span className="text-xs text-on-surface-variant leading-relaxed">
                Tanpa suara dering atau bunyi pop-up yang mengagetkan saat membaca di ruang santai.
              </span>
            </div>
          </label>
        </div>
      </section>

      {/* Active Reading Timer Idle Sensitivity */}
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-3">
        <h3 className="text-base font-headline font-semibold text-primary">
          Sensitivitas Pelacak Waktu Aktif
        </h3>
        <p className="text-xs text-on-surface-variant leading-relaxed">
          Reader secara otomatis menjeda akumulasi waktu jika tidak ada interaksi (gulir/klik) untuk
          mencegah pencatatan waktu tidur tab peramban.
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-secondary">Ambang Batas Jeda Otomatis:</span>
          <select
            value={autoIdleTimeout}
            onChange={(e) => setAutoIdleTimeout(Number(e.target.value))}
            className="rounded-xl border border-outline-variant/50 px-3 py-1.5 text-xs text-on-surface bg-surface-container-low"
          >
            <option value={45}>45 Detik</option>
            <option value={60}>60 Detik (Standar)</option>
            <option value={120}>2 Menit</option>
          </select>
        </div>
      </section>

      {/* Save & Reset Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <button
          onClick={handleResetData}
          className="text-xs font-semibold text-error hover:underline cursor-pointer"
        >
          Reset Data Prototipe ke Awal
        </button>

        <button
          onClick={handleSave}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs active:scale-95 transition-all cursor-pointer"
        >
          Simpan Preferensi
        </button>
      </div>
      
      <button
        type="button"
        onClick={handleLogout}
        className="w-full rounded-xl bg-[#A74740] px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-[#8F3934] active:bg-[#762F2B]"
      >
        <span className="flex items-center justify-center gap-2">
          <span className="material-symbols-outlined">logout</span>
          Logout
        </span>
      </button>
        
      {/* Manifesto */}
      <section className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 text-xs text-secondary leading-relaxed space-y-2">
        <h4 className="font-bold text-primary text-xs">Etika Ruang Tenang & Hak Cipta RumaBaca</h4>
        <p>
          RumaBaca menjunjung tinggi integritas akses buku legal. Buku domain publik tersedia dalam
          teks lengkap digital, sedangkan buku komersial berhak cipta hanya menampilkan pratinjau
          resmi berlisensi. Untuk bacaan fisik Anda, silakan gunakan fitur Log Buku Fisik mandiri.
        </p>
      </section>
    </div>
  );
};
