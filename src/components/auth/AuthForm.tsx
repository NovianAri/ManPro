
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type AuthMode = 'login' | 'signup';

interface AuthFormProps {
  initialMode?: AuthMode;
  onSuccess?: () => void;
}

export default function AuthForm({
  initialMode = 'login',
  onSuccess,
}: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setMessage('');
  }, [initialMode]);

  function getAuthErrorMessage(error: unknown, authMode: AuthMode): string {
    if (!(error instanceof Error)) {
      return 'Terjadi kesalahan. Silakan coba lagi.';
    }

    const normalizedMessage = error.message.toLowerCase();

    if (
      authMode === 'signup' &&
      (normalizedMessage.includes('signups not allowed') ||
        normalizedMessage.includes('signup is disabled'))
    ) {
      return 'Pendaftaran akun baru sedang dinonaktifkan di Supabase. Aktifkan opsi pendaftaran pengguna baru pada pengaturan Authentication proyek.';
    }

    if (
      authMode === 'signup' &&
      (normalizedMessage.includes('user already registered') ||
        normalizedMessage.includes('user already exists'))
    ) {
      return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.';
    }

    if (
      authMode === 'login' &&
      normalizedMessage.includes('invalid login credentials')
    ) {
      return 'Email atau kata sandi tidak cocok.';
    }

    return error.message || 'Terjadi kesalahan. Silakan coba lagi.';
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: displayName.trim() || email.trim().split('@')[0] } },
        });

        if (error) throw error;

        if (data.session) {
          setMessage('Pendaftaran berhasil. Mengarahkan ke RumaBaca...');
          onSuccess?.();
        } else {
          setMessage(
            'Pendaftaran berhasil. Silakan periksa email untuk konfirmasi, lalu masuk.'
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        setMessage('Login berhasil. Mengarahkan ke RumaBaca...');
        onSuccess?.();
      }
    } catch (error) {
      setMessage(getAuthErrorMessage(error, mode));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <div>
            <label htmlFor="auth-display-name" className="mb-2 block text-sm font-medium">Nama tampilan</label>
            <input
              id="auth-display-name"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-[#d5e0d2] bg-white px-4 py-3 outline-none transition focus:border-[#52765b] focus:ring-2 focus:ring-[#52765b]/15"
              placeholder="Nama yang terlihat oleh teman"
            />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="mb-2 block text-sm font-medium">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#d5e0d2] bg-white px-4 py-3 outline-none transition focus:border-[#52765b] focus:ring-2 focus:ring-[#52765b]/15"
            placeholder="nama@email.com"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mb-2 block text-sm font-medium"
          >
            Kata sandi
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#d5e0d2] bg-white px-4 py-3 outline-none transition focus:border-[#52765b] focus:ring-2 focus:ring-[#52765b]/15"
            placeholder="Minimal 6 karakter"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#294b38] px-4 py-3 font-semibold text-white transition hover:bg-[#1e392a] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? 'Memproses...'
            : mode === 'login'
              ? 'Masuk'
              : 'Buat akun'}
        </button>
      </form>

      <p aria-live="polite" role="status" className="mt-4 text-sm text-[#536b5b]">
        {message}
      </p>

      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setMode(mode === 'login' ? 'signup' : 'login');
          setMessage('');
        }}
        className="mt-3 text-sm font-semibold text-[#294b38] underline underline-offset-4 disabled:opacity-60"
      >
        {mode === 'login'
          ? 'Belum punya akun? Daftar'
          : 'Sudah punya akun? Masuk'}
      </button>
    </section>
  );
}
