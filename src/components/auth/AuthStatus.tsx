
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';

interface AuthStatusProps {
  onUserChange?: (user: User | null) => void;
}

export default function AuthStatus({ onUserChange }: AuthStatusProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error) {
        setMessage('Tidak dapat memeriksa sesi login.');
      } else {
        setUser(data.user);
        onUserChange?.(data.user);
      }

      setLoading(false);
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setMessage('');
      setLoading(false);
      onUserChange?.(nextUser);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [onUserChange]);

  async function handleLogout() {
    setMessage('');

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage('Logout gagal. Silakan coba lagi.');
    } else {
      setUser(null);
      onUserChange?.(null);
      setMessage('Kamu sudah logout.');
    }
  }

  if (loading) {
    return <p className="text-sm">Memeriksa status login...</p>;
  }

  return (
    <section className="flex flex-wrap items-center gap-3">
      {user ? (
        <>
          <span className="text-sm">
            Login sebagai {user.email ?? 'pengguna RumaBaca'}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            Keluar
          </button>
        </>
      ) : (
        <span className="text-sm">Belum login dengan Supabase.</span>
      )}

      {message && (
        <span role="status" className="text-sm">
          {message}
        </span>
      )}
    </section>
  );
}
