import React, { useCallback, useEffect, useState } from 'react';
import { friendService, type FriendOverview, type FriendProfile } from '../services/friendService';

interface FriendsProps {
  onNavigate: (path: string) => void;
  onShowToast: (message: string) => void;
}

const emptyOverview: FriendOverview = { friends: [], incoming: [], outgoing: [] };

type Tab = 'discover' | 'requests' | 'friends';

function Avatar({ profile }: { profile: FriendProfile }) {
  if (profile.avatar_url) {
    return <img src={profile.avatar_url} alt="" className="h-12 w-12 rounded-full object-cover border border-outline-variant/40" />;
  }
  const initials = profile.display_name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'RB';
  return <div className="h-12 w-12 rounded-full bg-secondary-container text-primary flex items-center justify-center font-bold border border-outline-variant/40">{initials}</div>;
}

export const Friends: React.FC<FriendsProps> = ({ onNavigate, onShowToast }) => {
  const [tab, setTab] = useState<Tab>('discover');
  const [overview, setOverview] = useState<FriendOverview>(emptyOverview);
  const [results, setResults] = useState<FriendProfile[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await friendService.ensureMyProfile();
      setOverview(await friendService.getOverview());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Data pertemanan belum dapat dimuat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim().length < 2) {
      setResults([]);
      setError('Masukkan minimal 2 karakter untuk mencari pembaca.');
      return;
    }
    setSearching(true);
    setError('');
    try {
      setResults(await friendService.searchUsers(query));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pencarian gagal.');
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (profile: FriendProfile) => {
    setBusyId(profile.id);
    setError('');
    try {
      await friendService.sendRequest(profile.id);
      onShowToast(`Permintaan pertemanan dikirim ke ${profile.display_name}.`);
      await refresh();
      setResults((current) => current.filter((item) => item.id !== profile.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Permintaan pertemanan gagal dikirim.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRespond = async (requestId: string, accept: boolean) => {
    setBusyId(requestId);
    setError('');
    try {
      await friendService.respondToRequest(requestId, accept);
      onShowToast(accept ? 'Permintaan diterima. Kalian sekarang berteman!' : 'Permintaan pertemanan ditolak.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Permintaan tidak dapat diproses.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (requestId: string, name: string) => {
    if (!window.confirm(`Hapus ${name} dari daftar teman?`)) return;
    setBusyId(requestId);
    setError('');
    try {
      await friendService.removeFriend(requestId);
      onShowToast(`${name} dihapus dari daftar teman.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Teman tidak dapat dihapus.');
    } finally {
      setBusyId(null);
    }
  };

  const tabClass = (value: Tab) => `rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === value ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-high'}`;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 pb-28 sm:px-6 md:py-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Komunitas RumaBaca</p>
          <h1 className="mt-1 text-3xl font-headline font-semibold text-primary">Teman Membaca</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">Temukan pembaca lain, bangun koneksi, dan lanjutkan perjalanan membaca bersama.</p>
        </div>
        <button onClick={() => onNavigate('/rooms')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant/50 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-surface-container transition">
          <span className="material-symbols-outlined text-lg">groups</span> Buka Reading Room
        </button>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4"><p className="text-xs text-secondary">Teman</p><p className="mt-1 text-2xl font-bold text-primary">{overview.friends.length}</p></div>
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4"><p className="text-xs text-secondary">Permintaan masuk</p><p className="mt-1 text-2xl font-bold text-primary">{overview.incoming.length}</p></div>
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4"><p className="text-xs text-secondary">Terkirim</p><p className="mt-1 text-2xl font-bold text-primary">{overview.outgoing.length}</p></div>
      </div>

      <nav className="flex flex-wrap gap-2 rounded-2xl bg-surface-container-low p-2" aria-label="Tab pertemanan">
        <button className={tabClass('discover')} onClick={() => setTab('discover')}>Temukan Pembaca</button>
        <button className={tabClass('requests')} onClick={() => setTab('requests')}>Permintaan {overview.incoming.length > 0 && <span className="ml-1 rounded-full bg-tertiary-fixed px-2 py-0.5 text-[10px] text-on-tertiary-fixed">{overview.incoming.length}</span>}</button>
        <button className={tabClass('friends')} onClick={() => setTab('friends')}>Daftar Teman</button>
      </nav>

      {error && <div role="alert" className="rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface">{error}</div>}

      {tab === 'discover' && <section className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-primary">Cari teman membaca</h2>
        <p className="mt-1 text-sm text-on-surface-variant">Cari berdasarkan nama atau username. Email pengguna tidak ditampilkan.</p>
        <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Contoh: Twiska atau @twiska" className="min-w-0 flex-1 rounded-xl border border-outline-variant/50 bg-surface px-4 py-3 text-sm outline-none focus:border-primary" />
          <button disabled={searching} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary disabled:opacity-60">{searching ? 'Mencari...' : 'Cari pembaca'}</button>
        </form>
        <div className="mt-5 space-y-3">
          {results.map((profile) => <div key={profile.id} className="flex items-center gap-3 rounded-xl border border-outline-variant/30 p-3">
            <Avatar profile={profile} />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-on-surface">{profile.display_name}</p><p className="text-xs text-secondary">@{profile.username || 'pembaca'}</p>{profile.bio && <p className="mt-1 line-clamp-2 text-xs text-on-surface-variant">{profile.bio}</p>}</div>
            <button disabled={busyId === profile.id} onClick={() => void handleSendRequest(profile)} className="shrink-0 rounded-lg bg-secondary-container px-3 py-2 text-xs font-semibold text-primary disabled:opacity-50">{busyId === profile.id ? 'Mengirim...' : 'Tambah teman'}</button>
          </div>)}
          {!searching && results.length === 0 && <p className="rounded-xl bg-surface-container-low px-4 py-6 text-center text-sm text-on-surface-variant">Cari nama atau username untuk menemukan pembaca RumaBaca.</p>}
        </div>
      </section>}

      {tab === 'requests' && <section className="space-y-5">
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-primary">Permintaan masuk</h2>
          <div className="mt-4 space-y-3">
            {overview.incoming.map((request) => <div key={request.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-outline-variant/30 p-3"><Avatar profile={request.profile}/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{request.profile.display_name}</p><p className="text-xs text-secondary">@{request.profile.username || 'pembaca'} ingin berteman</p></div><button disabled={busyId === request.id} onClick={() => void handleRespond(request.id, true)} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary disabled:opacity-50">Terima</button><button disabled={busyId === request.id} onClick={() => void handleRespond(request.id, false)} className="rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold text-on-surface-variant disabled:opacity-50">Tolak</button></div>)}
            {overview.incoming.length === 0 && <p className="py-5 text-center text-sm text-on-surface-variant">Belum ada permintaan pertemanan masuk.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-primary">Permintaan terkirim</h2>
          <div className="mt-4 space-y-3">
            {overview.outgoing.map((request) => <div key={request.id} className="flex items-center gap-3 rounded-xl border border-outline-variant/30 p-3"><Avatar profile={request.profile}/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{request.profile.display_name}</p><p className="text-xs text-secondary">Menunggu respons</p></div><span className="rounded-full bg-surface-container px-3 py-1.5 text-xs text-secondary">Terkirim</span></div>)}
            {overview.outgoing.length === 0 && <p className="py-5 text-center text-sm text-on-surface-variant">Belum ada permintaan yang kamu kirim.</p>}
          </div>
        </div>
      </section>}

      {tab === 'friends' && <section className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-primary">Daftar teman</h2>
        <div className="mt-4 space-y-3">
          {overview.friends.map((friend) => <div key={friend.id} className="flex items-center gap-3 rounded-xl border border-outline-variant/30 p-3"><Avatar profile={friend.profile}/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{friend.profile.display_name}</p><p className="text-xs text-secondary">@{friend.profile.username || 'pembaca'}</p></div><button onClick={() => void handleRemove(friend.id, friend.profile.display_name)} disabled={busyId === friend.id} className="rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold text-on-surface-variant hover:border-error hover:text-error disabled:opacity-50">Hapus teman</button></div>)}
          {overview.friends.length === 0 && <div className="py-8 text-center"><span className="material-symbols-outlined text-4xl text-outline">group_add</span><p className="mt-2 text-sm text-on-surface-variant">Kamu belum memiliki teman. Temukan pembaca baru untuk memulai.</p><button onClick={() => setTab('discover')} className="mt-3 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary">Temukan teman</button></div>}
        </div>
      </section>}

      {loading && <div className="fixed inset-0 z-40 flex items-center justify-center bg-surface/60 backdrop-blur-[1px]"><div className="rounded-xl bg-surface-container-lowest px-5 py-3 text-sm font-medium text-primary shadow-lg">Memuat pertemanan...</div></div>}
    </div>
  );
};
