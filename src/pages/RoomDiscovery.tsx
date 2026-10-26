import React, { useState, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { ReadingRoom } from '../types';

interface RoomDiscoveryProps {
  onNavigate: (path: string) => void;
  onOpenCreateRoom: () => void;
  onShowToast: (message: string) => void;
}

export const RoomDiscovery: React.FC<RoomDiscoveryProps> = ({
  onNavigate,
  onOpenCreateRoom,
  onShowToast,
}) => {
  const [rooms, setRooms] = useState<ReadingRoom[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'scheduled'>('active');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'hening' | 'diskusi'>('all');
  const [isTestEmpty, setIsTestEmpty] = useState<boolean>(false);

  useEffect(() => {
    setRooms(dataService.getRooms());
  }, []);

  const filteredRooms = rooms.filter((r) => {
    if (isTestEmpty) return false;

    // Status filter
    if (r.status !== statusFilter) return false;

    // Category filter
    if (categoryFilter === 'hening' && r.roomMode !== 'hening') return false;
    if (categoryFilter === 'diskusi' && r.roomMode !== 'diskusi') return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = r.title.toLowerCase().includes(q);
      const matchBook = r.associatedBookTitle?.toLowerCase().includes(q) || false;
      const matchDesc = r.description.toLowerCase().includes(q);
      if (!matchTitle && !matchBook && !matchDesc) return false;
    }

    return true;
  });

  const activeCount = rooms.filter((r) => r.status === 'active').length;
  const scheduledCount = rooms.filter((r) => r.status === 'scheduled').length;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-6 flex flex-col gap-6 pb-24 md:pb-12">
      {/* Prototype Status Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-surface-container-high/60 border border-outline-variant/30 text-xs font-semibold text-secondary">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px] text-tertiary">info</span>
          <span>
            <strong>Data Pratinjau Prototipe</strong> — Menampilkan simulasi 8 reading room komunal
            aktif dan terjadwal.
          </span>
        </div>
        <span className="text-outline font-medium hidden sm:inline">Suaka Tenang Non-Kompetitif</span>
      </div>

      {/* Page Header & Action */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-secondary tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
            <span>Ruang Bersama</span>
            <span className="text-outline-variant">•</span>
            <span>Suaka Membaca Komunal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-normal text-primary tracking-tight">
            Reading Room
          </h1>
          <p className="text-sm text-on-surface-variant">
            Temukan teman membaca dan berbagi cerita dalam ruang tenang tanpa distraksi.
          </p>
        </div>

        {/* Create Room Button */}
        <button
          onClick={onOpenCreateRoom}
          className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container transition-all active:scale-95 duration-150 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Buat Room Baru</span>
        </button>
      </section>

      {/* Filter, Tabs & Status Toggle Bar */}
      <section className="bg-surface-container-low rounded-2xl p-4 sm:p-5 border border-outline-variant/30 shadow-xs flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama room atau judul buku..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* Active vs Scheduled Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-surface-container-lowest border border-outline-variant/30 self-stretch sm:self-auto justify-center">
            <button
              onClick={() => {
                setStatusFilter('active');
                setIsTestEmpty(false);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
              <span>Aktif Saat Ini ({activeCount})</span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('scheduled');
                setIsTestEmpty(false);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'scheduled'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-outline-variant"></span>
              <span>Terjadwal ({scheduledCount})</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 custom-scroll border-t border-outline-variant/20">
          <button
            onClick={() => {
              setCategoryFilter('all');
              setIsTestEmpty(false);
            }}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant border border-outline-variant/30'
            }`}
          >
            Semua Room ({rooms.length})
          </button>

          <button
            onClick={() => {
              setCategoryFilter('hening');
              setIsTestEmpty(false);
            }}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              categoryFilter === 'hening'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant border border-outline-variant/30'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] text-secondary">volume_off</span>
            <span>Membaca Bersama (Hening) (5)</span>
          </button>

          <button
            onClick={() => {
              setCategoryFilter('diskusi');
              setIsTestEmpty(false);
            }}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              categoryFilter === 'diskusi'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant border border-outline-variant/30'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] text-tertiary">forum</span>
            <span>Diskusi & Bedah Bab (3)</span>
          </button>
        </div>
      </section>

      {/* ================= ROOM CARDS GRID ================= */}
      {filteredRooms.length === 0 ? (
        <section className="mb-12 rounded-2xl border border-dashed border-outline-variant/60 bg-surface-container-low/40 p-8 text-center flex flex-col items-center justify-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-secondary mb-3">
            <span className="material-symbols-outlined text-[24px]">filter_alt_off</span>
          </div>
          <h3 className="text-xl font-headline text-primary mb-1 font-semibold">
            Tidak Ada Room Ditemukan
          </h3>
          <p className="text-xs text-on-surface-variant max-w-md mb-5 leading-relaxed">
            Tidak ada reading room yang sesuai dengan kriteria pencarian atau filter saat ini. Anda
            dapat menyetel ulang filter atau membuat sesi baru.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setStatusFilter('active');
                setIsTestEmpty(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              <span>Reset Semua Filter</span>
            </button>
            <button
              onClick={() => onNavigate('/library')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-primary text-xs font-semibold hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">local_library</span>
              <span>Jelajahi Library</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room, idx) => {
            const isFeatured = idx === 0 && room.id === 'room-1';
            const isHening = room.roomMode === 'hening';

            return (
              <article
                key={room.id}
                className={`bg-surface-container-lowest rounded-2xl p-6 sm:p-7 border border-outline-variant/40 shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between relative overflow-hidden group ${
                  isFeatured ? 'lg:col-span-2' : ''
                }`}
              >
                {isFeatured && (
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-container"></div>
                )}

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                        isHening
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-tertiary-fixed text-on-tertiary-fixed'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isHening ? 'bg-primary animate-ping' : 'bg-tertiary'
                        }`}
                      ></span>
                      <span>{room.roomModeLabel}</span>
                    </span>

                    <span className="text-xs text-secondary flex items-center gap-1 font-medium">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      {room.durationTag || (room.scheduledTime ? room.scheduledTime : '25 menit fokus')}
                    </span>
                  </div>

                  <h2
                    onClick={() => onNavigate(`/rooms/${room.id}`)}
                    className="text-xl sm:text-2xl font-headline text-primary mb-2 group-hover:text-primary-container transition-colors cursor-pointer"
                  >
                    {room.title}
                  </h2>

                  {/* Book Reference */}
                  {room.associatedBookTitle && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/60 border border-outline-variant/20 mb-4 max-w-lg">
                      {room.associatedBookCover ? (
                        <img
                          src={room.associatedBookCover}
                          alt="Cover"
                          className="w-10 h-14 object-cover rounded-md shadow-xs flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-14 rounded-md bg-surface-container flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-lg">book</span>
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold text-secondary uppercase tracking-wider">
                          Buku Terkait
                        </span>
                        <span className="text-xs font-semibold text-on-surface line-clamp-1">
                          {room.associatedBookTitle}
                        </span>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-on-surface-variant mb-6 leading-relaxed line-clamp-3">
                    {room.description}
                  </p>
                </div>

                {/* Bottom Meta & Actions */}
                <div className="pt-4 border-t border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-on-surface font-semibold">
                      <span className="material-symbols-outlined text-[18px] text-primary">
                        groups
                      </span>
                      <span>{room.membersCount} pembaca bergabung</span>
                    </div>
                    <span className="text-[11px] text-secondary mt-0.5">
                      {room.recentActivityText}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => onNavigate(`/rooms/${room.id}`)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-secondary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      Detail Room
                    </button>
                    <button
                      onClick={() => onNavigate(`/rooms/${room.id}`)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container transition-all active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">menu_book</span>
                      <span>Gabung Sesi</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Test Empty State Button Bar */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs text-secondary">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px] text-primary">visibility</span>
          <span>Pratinjau Status: Menampilkan {filteredRooms.length} kartu kamar.</span>
        </div>
        <button
          onClick={() => setIsTestEmpty(!isTestEmpty)}
          className="px-3 py-1 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-xs"
        >
          {isTestEmpty ? 'Tampilkan Kembali Semua Room' : 'Uji Pratinjau Status Kosong'}
        </button>
      </div>

      {/* Integrity Note Banner */}
      <aside className="rounded-2xl bg-surface-container-high/60 border border-outline-variant/40 p-5 flex items-start gap-4">
        <div className="p-2 rounded-xl bg-primary-container text-on-primary-container flex-shrink-0 mt-0.5">
          <span className="material-symbols-outlined text-[20px]">spa</span>
        </div>
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-bold text-primary">Ketenangan Suaka RumaBaca</h4>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Reading Room RumaBaca dirancang untuk kebersamaan yang tenang tanpa tekanan metrik
            sosial, algoritma kompetisi, atau distraksi multimedia berlebih. Nikmati lembar demi
            lembar bacaan Anda.
          </p>
        </div>
      </aside>
    </div>
  );
};
