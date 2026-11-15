import React, { useState, useEffect } from 'react';
import { dataService, CURRENT_USER } from '../services/dataService';
import { ReadingRoom, RoomMemberActivity, Reflection } from '../types';

interface RoomDetailProps {
  roomId: string;
  onNavigate: (path: string) => void;
  onOpenPhysicalLog: (bookId?: string, bookTitle?: string) => void;
  onShowToast: (message: string) => void;
}

export const RoomDetail: React.FC<RoomDetailProps> = ({
  roomId,
  onNavigate,
  onOpenPhysicalLog,
  onShowToast,
}) => {
  const [room, setRoom] = useState<ReadingRoom | undefined>(undefined);
  const [members, setMembers] = useState<RoomMemberActivity[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [selectedReflectionTag, setSelectedReflectionTag] = useState<string>('');
  const [mobileTab, setMobileTab] = useState<'progress' | 'reflections'>('progress');

  // Ambient sound simulation
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(true);
  const [ambientSound, setAmbientSound] = useState<string>('Hujan Rintik di Hutan');

  // Reflection composer state
  const [reflectionText, setReflectionText] = useState<string>('');
  const [quoteRef, setQuoteRef] = useState<string>('');
  const [isHeningModeChecked, setIsHeningModeChecked] = useState<boolean>(true);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [expandedReplyIds, setExpandedReplyIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const r = dataService.getRoomById(roomId) || dataService.getRooms()[0];
    setRoom(r);
    setSelectedReflectionTag('');
    setExpandedReplyIds(new Set());
    if (r) {
      setAmbientSound(r.ambientSound || 'Hujan Rintik di Hutan');
      setMembers(dataService.getRoomActivities(r.id));
      setReflections(dataService.getReflections(r.id));
    }
  }, [roomId]);

  if (!room) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-headline font-semibold text-primary mb-2">Room Tidak Ditemukan</h2>
        <button
          onClick={() => onNavigate('/rooms')}
          className="text-xs text-primary underline font-semibold"
        >
          Kembali ke Reading Room
        </button>
      </div>
    );
  }

  const handlePostReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;

    dataService.addReflection(
      room.id,
      reflectionText.trim(),
      quoteRef.trim() || undefined,
      quoteRef ? 'Kutipan Halaman' : 'Refleksi Santai'
    );
    setReflections(dataService.getReflections(room.id));
    setReflectionText('');
    setQuoteRef('');
    onShowToast('Refleksi hening Anda berhasil dibagikan.');
  };

  const handleToggleLike = (refId: string) => {
    dataService.toggleLikeReflection(refId);
    setReflections(dataService.getReflections(room.id));
  };

  const handleSendReply = (refId: string) => {
    if (!replyText.trim()) return;
    dataService.addReply(refId, replyText.trim());
    setReflections(dataService.getReflections(room.id));
    setReplyText('');
    setReplyingToId(null);
    onShowToast('Tanggapan santai berhasil dikirim.');
  };

  const handleToggleReplies = (refId: string) => {
    setExpandedReplyIds((current) => {
      const next = new Set(current);
      if (next.has(refId)) {
        next.delete(refId);
      } else {
        next.add(refId);
      }
      return next;
    });
  };

  const handleQuoteInsert = () => {
    setQuoteRef(
      '“Hal yang berada di bawah kendali kita sangatlah terbatas, yakni pikiran kita, pertimbangan kita...”'
    );
    onShowToast('Kutipan Bab 1 berhasil disematkan ke komposer.');
  };
  
  const handleTogglePrivacy = () => {
    const newPref = dataService.toggleUserProgressSharing(room.id);

    // Muat ulang aktivitas terbaru setelah preferensi berubah.
    const latestMembers = dataService.getRoomActivities(room.id);
    setMembers(latestMembers);

    onShowToast(
      newPref
        ? 'Mode privat dinonaktifkan: progres baca Anda kini terlihat di ruangan bersama.'
        : 'Mode hening privat diaktifkan: progres baca Anda disembunyikan.'
    );
  };

  const reflectionTags = Array.from(
    new Set(reflections.map((reflection) => reflection.tag).filter((tag): tag is string => Boolean(tag)))
  );
  const filteredReflections = selectedReflectionTag
    ? reflections.filter((reflection) => reflection.tag === selectedReflectionTag)
    : reflections;

  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pt-4 flex flex-col gap-6 pb-24 md:pb-12">
      {/* Top Header / Breadcrumb */}
      <div className="flex justify-between items-center pb-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/rooms')}
            className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors py-1.5 px-3 rounded-lg hover:bg-surface-container text-xs font-semibold cursor-pointer group"
          >
            <span className="material-symbols-outlined text-base transition-transform group-hover:-translate-x-1">
              arrow_back
            </span>
            <span>Kembali ke Reading Room</span>
          </button>
          <span className="hidden md:inline-block w-1 h-1 rounded-full bg-outline-variant"></span>
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-secondary-container/60 border border-outline-variant/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-xs font-semibold text-primary">Sesi Hening Aktif</span>
          </div>
        </div>
      </div>

      {/* Room Header Area (Warm Paper Card) */}
      <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 border border-outline-variant/30 shadow-xs relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-surface-container-high/40 blur-2xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 justify-between items-start">
          {/* Room Details */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 flex-wrap text-xs text-secondary font-semibold">
              <span className="material-symbols-outlined text-base">local_library</span>
              <span>Reading Room</span>
              <span>•</span>
              <span className="text-primary font-bold">Membaca Bersama</span>
              <span className="bg-surface-container px-2 py-0.5 rounded-md text-[11px] border border-outline-variant/30">
                Mode Tenang
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-headline font-bold text-primary tracking-tight">
              {room.title}
            </h1>

            <p className="text-xs sm:text-sm text-on-surface-variant max-w-2xl leading-relaxed">
              {room.description}
            </p>

            {/* Participant Avatars & Stats */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <div className="flex -space-x-2 overflow-hidden items-center py-1">
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-surface-container-lowest object-cover"
                  src={CURRENT_USER.avatar}
                  alt="Amanda S."
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-surface-container-lowest object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxNvLf3MIbegFakSUdjYi-lztA2QPmihp5DWRBh7ALi3wIhw7w1hDQhB43Kd1BKIABhIY-OikeTkDMOYSI0T3dwn2AwRtc1q5t-eBk4ARYrYgmK8L6YyGem1DDYVM77TmW9HiAdqUzr8VdCbpn40SimwEOB2KRIBVwtAP-0AXcL9PkvsjILcB5pM6-ZQFSwgZn_UpeH57o7LIfHNV53lHmSL0osf5GcXA7cy_OepBnx1wRLM8YVq8cXA"
                  alt="Citra D."
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-surface-container-lowest object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBawFpFBnPtG3Ap00nzx2TiiRGO85_y5fNSniktv7xrf1d4Q9kOH97o5FU0wWXp-xyiL_KbK2qf_Zn2_UcJK1lxJ4roUOcX2qXV4zHmAVblENFs9hKQTS4ECCullMIQk9OVdJ9x6Q6pPhVu84hacNjppvfvQMnlQCQZtHsybPyZdJ9kMu5-zpvmpt7oe93xRMWIC6dLNi1bHaW5lWSW6La-JJvPfXUTcAM-MDU-UT8UpZvPQhv4xsly3A"
                  alt="Budi W."
                />
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold ring-2 ring-surface-container-lowest">
                  +7
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-secondary">
                  <span className="material-symbols-outlined text-sm">group</span>
                  {room.membersCount} Terdaftar
                </span>
                <span className="inline-flex items-center gap-1 text-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  {room.presentCount} Hadir di Room
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container text-primary font-bold border border-outline-variant/30">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  {room.activeReadersCount} Sedang Membaca Aktif
                </span>
              </div>
            </div>
          </div>

          {/* Associated Book Card */}
          {room.associatedBookTitle && (
            <div className="w-full lg:w-96 bg-surface-container-low rounded-xl p-4 border border-outline-variant/30 flex flex-col sm:flex-row lg:flex-col gap-4 shadow-xs">
              <div className="flex gap-3.5 items-start">
                <div className="w-16 h-22 sm:w-20 sm:h-28 flex-shrink-0 rounded-lg overflow-hidden shadow-sm border border-outline-variant/40 bg-surface-container">
                  <img
                    src={
                      room.associatedBookCover ||
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuAn9BwyxnmfFsVD7g4oHNQXjAtp_Ba6LJly1pjb9bLvSsTGLd7YcuRDS7lWpsU9CdqStW4tmpYtJHcPM7-5D72hy2iIJqPZC7fAy8bfpruEMq3gZm-OyZ19Zqev7x9tGwdKitEnWk9a_dBSl2Ci9cJ9CdCzHuh5CZNm0JxK7JNVjdAwAxCrHENjduEub4YV1NKaVGHEYyUpinHGcdfsLmfNMb7wkS86OcyCHlZuzaEshbUw-xK5uQV_Qg'
                    }
                    alt="Book Cover"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-between py-0.5">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-tertiary-container bg-tertiary-fixed/60 px-2 py-0.5 rounded">
                      Pratinjau Resmi (Bab 1–3) Tersedia
                    </span>
                    <h2 className="text-base font-headline font-semibold text-primary leading-snug mt-1">
                      {room.associatedBookTitle.split('—')[0].trim()}
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      {room.associatedBookAuthor || 'Henry Manampiring'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-secondary mt-1 font-medium">
                    <span className="material-symbols-outlined text-sm">import_contacts</span>
                    <span>Pratinjau 42 Halaman</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons for Book */}
              <div className="flex flex-col sm:flex-row lg:flex-col gap-2 pt-2 border-t border-outline-variant/20">
                <button
                  onClick={() =>
                    onNavigate(`/reader/${room.associatedBookId || 'filosofi-teras'}`)
                  }
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-all active:scale-[0.98] shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">chrome_reader_mode</span>
                  <span>Buka di E-book Reader</span>
                </button>
                <button
                  onClick={() =>
                    onOpenPhysicalLog(
                      room.associatedBookId || 'filosofi-teras',
                      room.associatedBookTitle
                    )
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors text-xs font-semibold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">edit_note</span>
                  <span>Catat Buku Fisik</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Room Actions Bar Footer */}
        <div className="mt-6 pt-5 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => onNavigate(`/reader/${room.associatedBookId || 'filosofi-teras'}`)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg material-symbols-fill">
                play_arrow
              </span>
              <span>Mulai Sesi Membaca</span>
            </button>
            <button
              onClick={() => {
                onShowToast(`Anda telah keluar dari ${room.title}.`);
                onNavigate('/rooms');
              }}
              className="px-4 py-2.5 rounded-xl border border-outline-variant/30 hover:border-outline-variant/60 hover:bg-surface-container text-on-surface-variant hover:text-error transition text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">logout</span>
              <span>Tinggalkan Room</span>
            </button>
          </div>

          {/* Ambient Sound Controller */}
          <div className="flex items-center gap-2 text-xs text-secondary bg-surface-container-high/40 px-3.5 py-2 rounded-xl border border-outline-variant/20 font-medium">
            <button
              onClick={() => {
                setIsPlayingAudio(!isPlayingAudio);
                onShowToast(isPlayingAudio ? 'Suara ambien dijeda.' : 'Suara ambien dimainkan.');
              }}
              className="text-primary hover:scale-110 transition-transform cursor-pointer"
              title={isPlayingAudio ? 'Jeda Ambien' : 'Putar Ambien'}
            >
              <span className="material-symbols-outlined text-base">
                {isPlayingAudio ? 'volume_up' : 'volume_off'}
              </span>
            </button>
            <span className="font-semibold text-on-surface">Ambien Alam:</span>
            <span>{ambientSound}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary mx-1"></span>
            <button
              onClick={() => {
                const sounds = [
                  'Hujan Rintik di Hutan',
                  'Perapian Lembut',
                  'Kafe Buku Tenang',
                  'Ombak Tenang',
                ];
                const currentIdx = sounds.indexOf(ambientSound);
                const nextSound = sounds[(currentIdx + 1) % sounds.length];
                setAmbientSound(nextSound);
                onShowToast(`Ambien berganti ke: ${nextSound}`);
              }}
              className="text-primary font-bold hover:underline text-[11px] cursor-pointer"
            >
              Ganti Suara
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Sub-Navigation Tabs */}
      <div className="flex md:hidden border-b border-outline-variant/30 text-xs font-semibold">
        <button
          onClick={() => setMobileTab('progress')}
          className={`flex-1 py-3 text-center flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === 'progress'
              ? 'border-b-2 border-primary text-primary font-bold'
              : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-base">auto_graph</span>
          <span>Progres Bersama ({members.length})</span>
        </button>
        <button
          onClick={() => setMobileTab('reflections')}
          className={`flex-1 py-3 text-center flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === 'reflections'
              ? 'border-b-2 border-primary text-primary font-bold'
              : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-base">forum</span>
          <span>Catatan & Diskusi</span>
        </button>
      </div>

      {/* Main Two-Column Balanced Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= COLUMN 1: Shared Reading Progress (7 cols) ================= */}
        <section
          className={`lg:col-span-7 flex flex-col gap-4 ${
            mobileTab === 'reflections' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="flex items-center justify-between pb-1">
            <div>
              <h2 className="text-xl font-headline font-semibold text-primary flex items-center gap-2">
                <span>Ritme Baca Anggota</span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container">
                  Progress Bersama
                </span>
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Progres hanya ditampilkan jika anggota mengaktifkan izin berbagi. Menggunakan data
                tersinkronisasi dari E-book Reader atau log mandiri buku fisik.
              </p>
            </div>
          </div>

          {/* Member Progress Cards */}
          <div className="space-y-3.5">
            {members.map((mem) => {
              const isHiddenPrivacy = !mem.progressSharingPreference;

              if (isHiddenPrivacy) {
                return (
                  <div
                    key={mem.id}
                    className="bg-surface-container-lowest rounded-xl p-4 sm:p-5 border border-dashed border-outline-variant/60 shadow-xs flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-surface-container-low flex items-center justify-center text-primary border border-outline-variant/40 flex-shrink-0">
                        <span className="material-symbols-outlined text-xl">spa</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-on-surface">
                            {mem.userName}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-secondary bg-surface-container px-2 py-0.5 rounded-full border border-outline-variant/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                            Hadir di Room
                          </span>
                        </div>
                        <div className="text-xs text-secondary italic mt-0.5">
                          Hening Bersama • Progres Disembunyikan (Mode Privat)
                        </div>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-full bg-surface-container text-secondary text-xs font-medium border border-outline-variant/40 flex-shrink-0 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">visibility_off</span>
                      <span>Mode Privat</span>
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={mem.id}
                  className={`bg-surface-container-lowest rounded-xl p-4 sm:p-5 border shadow-xs relative overflow-hidden ${
                    mem.isCurrentUser
                      ? 'border-2 border-primary/30 ring-1 ring-primary/10'
                      : 'border-outline-variant/30'
                  }`}
                >
                  {mem.isCurrentUser && (
                    <div className="absolute top-0 right-0 bg-primary text-on-primary text-[10px] font-bold px-3 py-0.5 rounded-bl-lg tracking-wide uppercase">
                      Anda
                    </div>
                  )}

                  <div className="flex items-start gap-3.5">
                    <img
                      src={mem.userAvatar}
                      alt={mem.userName}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-primary/20 flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-on-surface">{mem.userName}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary bg-secondary-container/60 px-2 py-0.5 rounded-md">
                          <span className="material-symbols-outlined text-xs">
                            {mem.readingFormat === 'digital' ? 'devices' : 'menu_book'}
                          </span>
                          <span>{mem.formatLabel}</span>
                        </span>                        
                        {mem.isReadingActive ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary bg-surface-container px-2 py-0.5 rounded-full border border-outline-variant/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                            Sesi Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full border border-outline-variant/30">
                            Sesi Tidak Aktif
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary bg-secondary-container/60 px-2 py-0.5 rounded-full">
                          <span className="material-symbols-outlined text-xs">schedule</span>
                          Total {mem.activeMinutes ?? 0} mnt
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between mt-2 flex-wrap gap-2">
                        <div className="text-xs text-on-surface font-semibold">
                          Hal. {mem.currentPage} dari {mem.totalPages} Halaman{' '}
                          <span className="text-secondary font-normal">({mem.readingDetails})</span>
                        </div>
                        <span className="text-xs font-bold text-primary">{mem.percentage}%</span>
                      </div>

                      <div className="w-full bg-[#E5DEC9] h-2 rounded-full overflow-hidden mt-2">
                        <div
                          className="bg-primary-container h-full rounded-full transition-all duration-500"
                          style={{ width: `${mem.percentage}%` }}
                        ></div>
                      </div>

                      <div className="flex items-center justify-between mt-2.5 text-xs text-secondary">
                        <span className="text-primary font-medium flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">timer</span>
                          {mem.lastActiveNote}
                        </span>
                        {mem.isCurrentUser && (
                          <button
                            onClick={() =>
                              onNavigate(`/reader/${room.associatedBookId || 'filosofi-teras'}`)
                            }
                            className="hover:underline text-primary font-bold flex items-center gap-0.5 cursor-pointer text-xs"
                          >
                            <span>Lanjut Baca</span>
                            <span className="material-symbols-outlined text-xs">chevron_right</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Privacy Tip Alert Banner */}
          <div className="rounded-xl p-3.5 bg-surface-container-low border border-outline-variant/20 flex items-start gap-3 mt-1">
            <span className="material-symbols-outlined text-primary text-lg mt-0.5">lock</span>
            <div className="text-xs text-on-surface-variant flex-1 leading-relaxed">
              <span>Anda bebas mengubah preferensi privasi progres baca kapan saja.</span>
              <button
                onClick={handleTogglePrivacy}
                className="text-primary font-bold hover:underline ml-1 cursor-pointer"
              >
                Kelola Privasi Sesi (Klik untuk Toggle Mode Privat)
              </button>
            </div>
          </div>
        </section>

        {/* ================= COLUMN 2: Reflections & Discussion (5 cols) ================= */}
        <section
          className={`lg:col-span-5 flex flex-col gap-4 ${
            mobileTab === 'progress' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="pb-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-xl font-headline font-semibold text-primary flex items-center gap-2">
                <span>Catatan & Refleksi Hening</span>
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary bg-surface-container-low px-2.5 py-1 rounded-full border border-outline-variant/30">
                <span className="material-symbols-outlined text-xs text-primary">volume_off</span>
                <span>Mode Hening Aktif</span>
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Ruang berbagi kutipan dan impresi pribadi. Anda membaca bersama dalam ketenangan tanpa
              tuntutan membalas cepat.
            </p>
          </div>

          {/* Reflection Tag Filter */}
          <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/30">
            <label htmlFor="reflection-tag-filter" className="text-xs font-semibold text-on-surface">
              Filter berdasarkan tag
            </label>
            <select
              id="reflection-tag-filter"
              aria-label="Filter refleksi berdasarkan tag"
              value={selectedReflectionTag}
              onChange={(e) => setSelectedReflectionTag(e.target.value)}
              className="min-w-40 rounded-lg bg-surface-container-low border border-outline-variant/40 px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="">Semua tag ({reflections.length})</option>
              {reflectionTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag} ({reflections.filter((reflection) => reflection.tag === tag).length})
                </option>
              ))}
            </select>
          </div>

          {/* Reflections Stream */}
          <div className="flex flex-col gap-3.5">
            {filteredReflections.length === 0 && (
              <p className="rounded-xl border border-dashed border-outline-variant/50 bg-surface-container-lowest p-4 text-center text-xs text-on-surface-variant">
                {selectedReflectionTag
                  ? 'Tidak ada refleksi dengan tag ini.'
                  : 'Belum ada refleksi di ruangan ini.'}
              </p>
            )}
            {filteredReflections.map((ref) => (
              <article
                key={ref.id}
                className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/30 shadow-xs relative pl-4 border-l-4 border-l-primary-container"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">{ref.userName}</span>
                    <span className="text-outline text-xs">•</span>
                    <span className="text-[11px] text-secondary">{ref.timestamp}</span>
                  </div>
                  {ref.tag && (
                    <span className="text-[11px] font-semibold text-primary bg-secondary-container/70 px-2 py-0.5 rounded-full">
                      {ref.tag}
                    </span>
                  )}
                </div>

                {ref.quoteReference && (
                  <blockquote className="font-reading text-sm sm:text-base text-primary italic leading-relaxed my-2 pl-2 bg-surface-container-low/50 py-1.5 rounded-r">
                    "{ref.quoteReference}"
                  </blockquote>
                )}

                <p className="text-xs text-on-surface-variant leading-relaxed">{ref.text}</p>

                {/* Replies if any */}
                {ref.replies && ref.replies.length > 0 && (
                  <div
                    id={`replies-${ref.id}`}
                    hidden={!expandedReplyIds.has(ref.id)}
                    className="mt-2.5 pt-2 border-t border-outline-variant/15 space-y-2"
                  >
                    {ref.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="bg-surface-container-low/70 p-2.5 rounded-lg text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-primary mb-0.5">
                          <span>{rep.userName}</span>
                          <span className="text-outline text-[10px] font-normal">• {rep.timestamp}</span>
                        </div>
                        <p className="text-on-surface-variant leading-relaxed">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply composer if replying */}
                {replyingToId === ref.id && (
                  <div className="mt-3 pt-2 border-t border-outline-variant/20 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Tulis balasan santai..."
                      className="flex-1 bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-1.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                    />
                    <button
                      onClick={() => handleSendReply(ref.id)}
                      className="px-3 py-1.5 bg-primary text-on-primary text-xs font-semibold rounded-lg hover:bg-primary-container cursor-pointer"
                    >
                      Kirim
                    </button>
                    <button
                      onClick={() => setReplyingToId(null)}
                      className="px-2 py-1.5 text-secondary text-xs hover:text-on-surface cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                )}

                {/* Subtle Interactions */}
                <div className="flex items-center gap-4 mt-3 pt-2.5 border-t border-outline-variant/20 text-xs text-secondary font-medium">
                  {ref.replies && ref.replies.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleToggleReplies(ref.id)}
                      aria-expanded={expandedReplyIds.has(ref.id)}
                      aria-controls={`replies-${ref.id}`}
                      className="flex items-center gap-1 hover:text-primary transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">
                        {expandedReplyIds.has(ref.id) ? 'expand_less' : 'expand_more'}
                      </span>
                      <span>
                        {expandedReplyIds.has(ref.id) ? 'Sembunyikan diskusi' : 'Lihat diskusi'} (
                        {ref.replies.length})
                      </span>
                    </button>
                  )}
                  <button
                    onClick={() => handleToggleLike(ref.id)}
                    className="flex items-center gap-1 hover:text-primary transition group cursor-pointer"
                  >
                    <span
                      className={`material-symbols-outlined text-base group-hover:scale-110 transition-transform ${
                        ref.isLiked ? 'material-symbols-fill text-tertiary' : ''
                      }`}
                    >
                      favorite
                    </span>
                    <span className={ref.isLiked ? 'font-bold text-tertiary' : ''}>
                      Suka ({ref.likes})
                    </span>
                  </button>

                  <button
                    onClick={() => setReplyingToId(ref.id)}
                    className="flex items-center gap-1 hover:text-primary transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">reply</span>
                    <span>Balas</span>
                  </button>
                </div>
              </article>
            ))}

            {/* Quiet Chat Composer */}
            <div className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/40 shadow-xs mt-1">
              <div className="text-xs text-secondary mb-1.5 flex items-center justify-between font-semibold">
                <span>Tulis Refleksi Santai</span>
                <span className="flex items-center gap-1 text-[11px] text-primary">
                  <span className="material-symbols-outlined text-xs">notifications_off</span>
                  Mode Tanpa Notifikasi
                </span>
              </div>

              {quoteRef && (
                <div className="mb-2 p-2 rounded-lg bg-surface-container-low border border-primary/20 flex items-start justify-between text-xs italic text-primary">
                  <span>{quoteRef}</span>
                  <button
                    onClick={() => setQuoteRef('')}
                    className="text-secondary hover:text-on-surface ml-2"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              )}

              <form onSubmit={handlePostReflection}>
                <div className="relative">
                  <textarea
                    rows={3}
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Bagikan catatan refleksi atau kutipan yang berkesan..."
                    className="w-full rounded-xl bg-surface-container-low/50 border border-outline-variant/40 p-3 text-xs text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition resize-none"
                  />
                </div>

                <div className="flex items-center justify-between mt-3 gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleQuoteInsert}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container text-xs transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base text-primary">
                        format_quote
                      </span>
                      <span>Kutip Halaman</span>
                    </button>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-secondary hover:bg-surface-container text-xs">
                      <input
                        type="checkbox"
                        checked={isHeningModeChecked}
                        onChange={(e) => setIsHeningModeChecked(e.target.checked)}
                        className="rounded border-outline-variant text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>Mode Hening</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition shadow-xs active:scale-95 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">send</span>
                    <span>Kirim Refleksi</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Focus Mode Note */}
            <div className="rounded-xl p-3 bg-surface-container-high/40 border border-outline-variant/20 flex items-center gap-2.5">
              <span className="material-symbols-outlined text-secondary text-base">
                visibility_off
              </span>
              <p className="text-[11px] text-on-surface-variant leading-normal">
                Bila ingin membaca sendiri dalam keheningan total, Anda dapat menonaktifkan bilah
                obrolan ini melalui mode fokus.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Ethos Note */}
      <footer className="mt-4 pt-6 pb-4 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-secondary">
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-primary">verified_user</span>
            <span>Tidak ada pelacakan produktivitas paksa atau mikrofon/kamera di RumaBaca.</span>
          </div>
          <span className="hidden sm:inline text-outline-variant">•</span>
          <span className="text-[11px] text-outline">
            Data tersinkronisasi otomatis dengan E-book Reader & Tracker.
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => onNavigate('/settings')} className="hover:text-primary transition underline-offset-2 hover:underline cursor-pointer">
            Etika Membaca Tenang
          </button>
          <span>•</span>
          <button onClick={() => onNavigate('/settings')} className="hover:text-primary transition underline-offset-2 hover:underline cursor-pointer">
            Bantuan Ruang
          </button>
        </div>
      </footer>
    </div>
  );
};
