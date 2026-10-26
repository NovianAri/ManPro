import React, { useState, useEffect } from 'react';
import { dataService, CURRENT_USER } from '../services/dataService';
import { Book, WeeklyStats } from '../types';

interface HomeProps {
  onNavigate: (path: string) => void;
  onOpenPhysicalLog: (bookId?: string, bookTitle?: string) => void;
  onShowToast: (message: string) => void;
}

export const Home: React.FC<HomeProps> = ({
  onNavigate,
  onOpenPhysicalLog,
  onShowToast,
}) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);

  useEffect(() => {
    setBooks(dataService.getBooks());
    setWeeklyStats(dataService.getWeeklyStats('minggu'));
  }, []);

  const handleBookmarkToggle = (bookId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = dataService.toggleBookmark(bookId);
    setBooks(dataService.getBooks());
    onShowToast(
      newState ? 'Buku telah disimpan ke Rak Koleksi.' : 'Buku dihapus dari Rak Koleksi.'
    );
  };

  const filteredBooks = books.filter((b) => {
    if (selectedCategory === 'Semua') return true;
    if (selectedCategory === 'Klasik Indonesia')
      return b.category === 'Sastra Klasik' || b.tags.includes('Klasik Nusantara');
    if (selectedCategory === 'Pengembangan Diri') return b.category === 'Pengembangan Diri';
    if (selectedCategory === 'Akses Gratis') return b.digitalAccessStatus === 'gratis';
    if (selectedCategory === 'Fiksi Pendek') return b.category === 'Fiksi';
    return true;
  });

  return (
    <div className="flex flex-col gap-6 pt-2">
      {/* ==================== HERO EDITORIAL BANNER ==================== */}
      <section className="relative overflow-hidden rounded-2xl bg-surface-container border border-outline-variant/30 p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-secondary-container/40 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container/70 text-on-secondary-fixed-variant text-xs font-semibold w-fit border border-outline-variant/30">
            <span className="material-symbols-outlined text-sm">local_library</span>
            <span>Suaka Membaca Tenang</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-normal text-primary tracking-tight leading-tight">
            Baca sedikit, tumbuh setiap hari.
          </h1>
          <p className="text-sm font-sans text-on-surface-variant leading-relaxed">
            Bangun kebiasaan membaca tanpa tekanan. Temukan ratusan buku akses terbuka, catat bacaan
            fisikmu, dan temukan teman membaca di ruangan bersama yang tenang.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('/library')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
            >
              <span>Jelajahi Book Library</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <button
              onClick={() => onOpenPhysicalLog()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant/40 bg-surface-container-lowest/80 text-primary hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">edit_note</span>
              <span>Catat Buku Fisik</span>
            </button>
          </div>
        </div>
      </section>

      {/* ==================== TWO-COLUMN DASHBOARD GRID ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT / MAIN CONTENT (approx 68% - 8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* 1. "LANJUTKAN MEMBACA" (Currently Reading) */}
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/20 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">auto_stories</span>
                <h2 className="text-xl font-headline text-primary font-semibold">
                  Lanjutkan Membaca
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-primary-fixed text-on-primary-fixed-variant font-medium">
                  E-Book Digital (Tersinkronisasi Otomatis)
                </span>
              </div>
              <span className="text-xs text-on-surface-variant flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-full">
                <span className="material-symbols-outlined text-sm text-primary">sync</span>
                Tersimpan otomatis 10 menit lalu
              </span>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
              <div
                onClick={() => onNavigate('/reader/filosofi-teras')}
                className="w-28 sm:w-32 flex-shrink-0 aspect-[2/3] rounded-xl overflow-hidden shadow-md border border-outline-variant/40 relative cursor-pointer group"
              >
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAn9BwyxnmfFsVD7g4oHNQXjAtp_Ba6LJly1pjb9bLvSsTGLd7YcuRDS7lWpsU9CdqStW4tmpYtJHcPM7-5D72hy2iIJqPZC7fAy8bfpruEMq3gZm-OyZ19Zqev7x9tGwdKitEnWk9a_dBSl2Ci9cJ9CdCzHuh5CZNm0JxK7JNVjdAwAxCrHENjduEub4YV1NKaVGHEYyUpinHGcdfsLmfNMb7wkS86OcyCHlZuzaEshbUw-xK5uQV_Qg"
                  alt="Sampul Filosofi Teras"
                />
                <div className="absolute top-2 right-2 bg-surface/90 backdrop-blur-xs rounded-full p-1 shadow-xs text-primary">
                  <span className="material-symbols-outlined text-xs material-symbols-fill">
                    bookmark
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between w-full">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs bg-secondary-container/60 text-on-secondary-fixed-variant">
                      Filsafat Stoa
                    </span>
                    <span className="text-xs text-secondary font-medium">
                      Bab 1: Suatu Hari di Jakarta
                    </span>
                  </div>
                  <h3
                    onClick={() => onNavigate('/books/filosofi-teras')}
                    className="text-2xl font-headline text-on-surface font-semibold leading-tight hover:text-primary transition-colors cursor-pointer"
                  >
                    Filosofi Teras
                  </h3>
                  <p className="text-xs text-secondary mt-0.5">Henry Manampiring</p>
                  <p className="text-xs text-on-surface-variant mt-2.5 line-clamp-2 leading-relaxed italic bg-surface-container-low/60 p-2.5 rounded-lg border-l-2 border-l-primary/40">
                    “Bukan hal-hal di luar diri kita yang membuat kita resah, melainkan pertimbangan
                    dan penilaian keliru yang kita buat sendiri atas hal-hal tersebut...”
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-outline-variant/20">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-on-surface-variant font-medium">
                      Bab 1: Suatu Hari di Jakarta • Halaman 18 dari 42
                    </span>
                    <span className="font-bold text-primary bg-primary-fixed/60 px-2 py-0.5 rounded">
                      43% Selesai
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: '43%' }}
                    ></div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <button
                      onClick={() => onNavigate('/reader/filosofi-teras')}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-all shadow-sm active:scale-[0.98] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-lg">menu_book</span>
                      <span>Lanjutkan Membaca (Hal. 18)</span>
                    </button>
                    <button
                      onClick={(e) => handleBookmarkToggle('filosofi-teras', e)}
                      className="p-3 rounded-xl border border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:bg-surface-container hover:border-primary transition-colors cursor-pointer"
                      title="Kelola Tanda Buku"
                    >
                      <span className="material-symbols-outlined text-lg material-symbols-fill text-tertiary">
                        bookmark
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. "REKOMENDASI BUKU PILIHAN" */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-headline text-primary font-semibold">
                  Rekomendasi Buku Pilihan
                </h2>
                <p className="text-xs text-secondary">
                  Kurasi karya bermakna yang dapat kamu nikmati hari ini
                </p>
              </div>
              <button
                onClick={() => onNavigate('/library')}
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Lihat Katalog</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>

            {/* Filter Categories */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scroll">
              {[
                'Semua',
                'Klasik Indonesia',
                'Pengembangan Diri',
                'Akses Gratis',
                'Fiksi Pendek',
              ].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex-shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Book Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {filteredBooks.slice(0, 4).map((book) => (
                <div
                  key={book.id}
                  onClick={() => onNavigate(`/books/${book.id}`)}
                  className="rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-3 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-surface-container mb-2.5">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        src={book.coverImage}
                        alt={book.title}
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary text-on-primary shadow-xs">
                        {book.digitalAccessStatus === 'gratis'
                          ? 'Domain Publik'
                          : book.digitalAccessStatus === 'pratinjau'
                          ? 'Pratinjau'
                          : 'Buku Fisik'}
                      </span>
                      <button
                        onClick={(e) => handleBookmarkToggle(book.id, e)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-surface/90 backdrop-blur-xs flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                        title="Simpan ke Rak"
                      >
                        <span
                          className={`material-symbols-outlined text-xs ${
                            book.isBookmarked ? 'material-symbols-fill text-tertiary' : ''
                          }`}
                        >
                          bookmark
                        </span>
                      </button>
                    </div>
                    <span className="text-[11px] font-medium text-secondary">{book.category}</span>
                    <h4 className="text-sm font-semibold text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
                      {book.title}
                    </h4>
                    <p className="text-xs text-on-surface-variant/80 mt-0.5">{book.author}</p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-outline-variant/20 flex items-center justify-between text-[11px] text-secondary">
                    <span className="flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[13px] text-tertiary-container">
                        star
                      </span>
                      {book.rating}
                    </span>
                    <span>{book.pageCount} hal</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. "READING ROOM AKTIF" (Community Quiet Rooms) */}
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-headline text-primary font-semibold">Reading Room Aktif</h3>
                <p className="text-xs text-secondary">
                  Ruang baca hening bersama komunitas untuk menjaga fokus
                </p>
              </div>
              <button
                onClick={() => onNavigate('/rooms')}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Semua Ruang (8)</span>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Room 1 */}
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></span>
                    <span className="text-xs font-bold text-on-surface">Klub Baca Sore Hari</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-secondary-container text-on-secondary-fixed-variant">
                    Hening (Silent)
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Fokus membaca mandiri dengan latar suara gemerisik hujan ringan. Tanpa suara mikrofon.
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                  <div className="flex items-center -space-x-2">
                    <div className="w-7 h-7 rounded-full bg-primary-fixed flex items-center justify-center text-[10px] font-bold text-primary ring-2 ring-surface">
                      DS
                    </div>
                    <div className="w-7 h-7 rounded-full bg-secondary-fixed flex items-center justify-center text-[10px] font-bold text-secondary ring-2 ring-surface">
                      RM
                    </div>
                    <div className="w-7 h-7 rounded-full bg-tertiary-fixed flex items-center justify-center text-[10px] font-bold text-tertiary ring-2 ring-surface">
                      +12
                    </div>
                    <span className="pl-3 text-xs text-secondary">14 pembaca hening</span>
                  </div>
                  <button
                    onClick={() => onNavigate('/rooms/room-1')}
                    className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors cursor-pointer"
                  >
                    Gabung
                  </button>
                </div>
              </div>

              {/* Room 2 */}
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container"></span>
                    <span className="text-xs font-bold text-on-surface">Bedah Bab: Filosofi Teras</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-tertiary-fixed text-on-tertiary-fixed-variant">
                    Diskusi Teks
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Berbagi kutipan favorit & refleksi praktis penerapan stoikisme pada kehidupan harian.
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                  <div className="flex items-center -space-x-2">
                    <div className="w-7 h-7 rounded-full bg-secondary-fixed flex items-center justify-center text-[10px] font-bold text-secondary ring-2 ring-surface">
                      AN
                    </div>
                    <div className="w-7 h-7 rounded-full bg-primary-fixed flex items-center justify-center text-[10px] font-bold text-primary ring-2 ring-surface">
                      LK
                    </div>
                    <span className="pl-3 text-xs text-secondary">6 anggota</span>
                  </div>
                  <button
                    onClick={() => onNavigate('/rooms/room-2')}
                    className="px-3.5 py-1.5 rounded-lg border border-outline-variant/50 text-primary text-xs font-semibold hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Masuk
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT / ASIDE WIDGET COLUMN (approx 32% - 4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* WIDGET A: WEEKLY READING TRACKER */}
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">auto_graph</span>
                <h3 className="text-lg font-headline font-semibold text-primary">
                  Aktivitas Pekanan
                </h3>
              </div>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-tertiary-fixed/60 text-on-tertiary-fixed-variant text-xs">
                <span className="material-symbols-outlined text-xs">local_fire_department</span>
                <span>5 Hari Rutin</span>
              </div>
            </div>

            {/* Chart Bars */}
            <div className="mt-4">
              <div className="flex items-end justify-between h-28 pt-4 px-1 gap-2">
                {weeklyStats?.dailyData.map((day) => {
                  const barHeight = Math.min(96, Math.max(12, day.totalMinutes * 1.8));
                  return (
                    <div key={day.dayKey} className="flex flex-col items-center gap-1.5 flex-1">
                      <div
                        className={`w-full rounded-t-md relative group transition-all ${
                          day.isToday
                            ? 'bg-primary ring-2 ring-primary/20'
                            : day.totalMinutes > 25
                            ? 'bg-primary-container'
                            : 'bg-surface-container-high'
                        }`}
                        style={{ height: `${barHeight}px` }}
                      >
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                          {day.totalMinutes}m
                        </div>
                      </div>
                      <span
                        className={`text-[11px] ${
                          day.isToday ? 'font-bold text-primary' : 'text-secondary'
                        }`}
                      >
                        {day.dayName}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats Triad */}
            <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-outline-variant/20 text-center">
              <div className="p-2.5 rounded-xl bg-surface-container-low text-center">
                <span className="text-lg font-headline font-bold text-primary block leading-tight">
                  {weeklyStats?.totalDurationMinutes || 175}m
                </span>
                <span className="text-[11px] font-medium text-secondary block mt-0.5">
                  Total Durasi
                </span>
                <span className="text-[10px] text-on-surface-variant/70">~2j 55m</span>
              </div>
              <div className="p-2.5 rounded-xl bg-surface-container-low text-center">
                <span className="text-lg font-headline font-bold text-primary block leading-tight">
                  {weeklyStats?.uniquePagesRead || 320}
                </span>
                <span className="text-[11px] font-medium text-secondary block mt-0.5">
                  Hal. Selesai
                </span>
                <span className="text-[10px] text-on-surface-variant/70">Pekan ini</span>
              </div>
              <div className="p-2.5 rounded-xl bg-surface-container-low text-center">
                <span className="text-lg font-headline font-bold text-primary block leading-tight">
                  5
                </span>
                <span className="text-[11px] font-medium text-secondary block mt-0.5">
                  Hari Aktif
                </span>
                <span className="text-[10px] text-on-surface-variant/70">Konsisten</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('/tracker')}
              className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-primary text-xs font-semibold hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span>Buka Reading Tracker Lengkap</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>

          {/* WIDGET B: KOLEKSI PRIBADI & BUKU FISIK */}
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">menu_book</span>
                <h3 className="text-lg font-headline font-semibold text-primary">
                  Buku Fisik Tersambung
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary-container text-on-secondary-fixed-variant">
                Log Manual
              </span>
            </div>

            <div className="flex flex-col gap-3 mt-3">
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 flex gap-3.5 items-center">
                <div className="w-11 h-16 rounded-lg bg-surface-container-high border border-outline-variant/30 flex-shrink-0 flex items-center justify-center text-primary shadow-xs">
                  <span className="material-symbols-outlined text-2xl">book</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-tertiary-fixed text-on-tertiary-fixed-variant">
                      Buku Fisik
                    </span>
                    <span className="text-[11px] text-secondary">Cetakan Gramedia</span>
                  </div>
                  <h4 className="text-sm font-semibold text-on-surface truncate mt-0.5">
                    Atomic Habits
                  </h4>
                  <p className="text-xs text-on-surface-variant">James Clear</p>
                  <p className="text-[11px] text-tertiary-container font-medium mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">history</span>
                    Terakhir dicatat: Hal. 142 (Kemarin)
                  </p>
                </div>
              </div>

              <button
                onClick={() => onOpenPhysicalLog('atomic-habits', 'Atomic Habits')}
                className="w-full py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary border border-outline-variant/40 hover:border-primary text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">edit_note</span>
                <span>Perbarui Catatan Halaman</span>
              </button>
            </div>
          </div>

          {/* WIDGET C: KUTIPAN HARI INI */}
          <div className="rounded-2xl bg-surface-container-lowest border-l-4 border-l-primary border border-outline-variant/30 p-5 relative overflow-hidden">
            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-primary text-sm">format_quote</span>
                <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
                  Kutipan Hari Ini
                </span>
              </div>
              <blockquote className="font-reading italic text-on-surface text-sm leading-relaxed">
                “Buku adalah cermin: kamu hanya melihat di dalamnya apa yang sudah kamu miliki di
                dalam dirimu.”
              </blockquote>
              <cite className="text-[11px] text-secondary block mt-2 not-italic">
                — Carlos Ruiz Zafón, <span className="italic">The Shadow of the Wind</span>
              </cite>
            </div>
          </div>
        </div>
      </div>

      {/* EDITORIAL FOOTER NOTE */}
      <footer className="pt-6 pb-4 border-t border-outline-variant/20 text-center flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-secondary">
        <p>© 2025 RumaBaca — Suaka Membaca & Rumah Narasi Digital Bebas Gangguan.</p>
        <div className="flex items-center gap-4 text-xs">
          <button onClick={() => onNavigate('/settings')} className="hover:text-primary transition-colors cursor-pointer">
            Etika Ruang Tenang
          </button>
          <button onClick={() => onNavigate('/library')} className="hover:text-primary transition-colors cursor-pointer">
            Akses Terbuka
          </button>
          <button onClick={() => onNavigate('/settings')} className="hover:text-primary transition-colors cursor-pointer">
            Bantuan
          </button>
        </div>
      </footer>
    </div>
  );
};
