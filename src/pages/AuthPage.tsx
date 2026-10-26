
import React from 'react';
import AuthForm from '../components/auth/AuthForm';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onNavigate: (path: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode, onNavigate }) => {
  return (
    <main className="min-h-screen bg-[#f4f8ef] px-5 py-8 text-[#243e30]">
      <header className="mx-auto flex max-w-5xl items-center justify-between">
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-3xl">cottage</span>
          <span className="text-xl font-bold">RumaBaca</span>
        </button>

        <button
          onClick={() => onNavigate('/')}
          className="text-sm text-[#536b5b] hover:underline"
        >
          Kembali ke beranda
        </button>
      </header>

      <section className="mx-auto mt-12 grid max-w-5xl overflow-hidden rounded-3xl border border-[#dfe8db] bg-white shadow-xl md:mt-20 md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-[#294b38] p-10 text-white md:flex">
          <div>
            <span className="material-symbols-outlined text-5xl">
              auto_stories
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight">
              Selamat datang di ruang membacamu.
            </h1>
            <p className="mt-4 leading-7 text-white/75">
              Simpan perjalanan membaca, kenali kebiasaanmu, dan nikmati
              setiap halaman dengan ritmemu sendiri.
            </p>
          </div>
          <p className="text-sm text-white/70">
            RumaBaca — bertumbuh melalui cerita.
          </p>
        </div>

        <div className="p-6 sm:p-10">
          <h2 className="text-2xl font-bold">
            {mode === 'login' ? 'Masuk ke RumaBaca' : 'Buat akun RumaBaca'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#718475]">
            {mode === 'login'
              ? 'Lanjutkan perjalanan membaca yang sudah kamu mulai.'
              : 'Mulai simpan catatan dan perjalanan membacamu.'}
          </p>

          <div className="mt-6">
            <AuthForm
                initialMode={mode}
                onSuccess={() => onNavigate('/home')}
                />
          </div>

          <p className="mt-4 text-center text-sm text-[#718475]">
            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button
              onClick={() =>
                onNavigate(mode === 'login' ? '/signup' : '/login')
              }
              className="font-semibold text-[#294b38] underline underline-offset-4"
            >
              {mode === 'login' ? 'Daftar' : 'Masuk'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
};
