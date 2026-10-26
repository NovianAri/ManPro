import React, { useState, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { Book, ReadingRoom } from '../types';

interface BookDetailProps {
  bookId: string;
  onNavigate: (path: string) => void;
  onOpenPhysicalLog: (bookId?: string, bookTitle?: string) => void;
  onShowToast: (message: string) => void;
}

export const BookDetail: React.FC<BookDetailProps> = ({
  bookId,
  onNavigate,
  onOpenPhysicalLog,
  onShowToast,
}) => {
  const [book, setBook] = useState<Book | undefined>(undefined);
  const [associatedRooms, setAssociatedRooms] = useState<ReadingRoom[]>([]);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);

  useEffect(() => {
    const b = dataService.getBookById(bookId);
    setBook(b);
    if (b) {
      setIsBookmarked(!!b.isBookmarked);
      const rooms = dataService.getRooms().filter((r) => r.associatedBookId === b.id);
      setAssociatedRooms(rooms);
    }
  }, [bookId]);

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-headline text-primary font-semibold mb-2">
          Buku Tidak Ditemukan
        </h2>
        <p className="text-sm text-secondary mb-6">
          Karya yang Anda cari mungkin belum tersedia di katalog suaka kami.
        </p>
        <button
          onClick={() => onNavigate('/library')}
          className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
        >
          Kembali ke Library
        </button>
      </div>
    );
  }

  const handleToggleBookmark = () => {
    const state = dataService.toggleBookmark(book.id);
    setIsBookmarked(state);
    onShowToast(
      state
        ? 'Buku telah ditambahkan ke Rak Koleksi Anda.'
        : 'Buku dihapus dari Rak Koleksi.'
    );
  };

  const copyQuote = () => {
    const q =
      book.featuredQuote?.text ||
      '“Bukan hal-hal di luar diri yang membuat kita resah, melainkan interpretasi dan penilaian pikiran kita sendiri tentang hal-hal itu.” — Henry Manampiring, Filosofi Teras';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(q);
      onShowToast('Kutipan disalin ke papan klip!');
    } else {
      onShowToast('Kutipan siap dibagikan.');
    }
  };

  const isGratis = book.digitalAccessStatus === 'gratis';
  const isPratinjau = book.digitalAccessStatus === 'pratinjau';
  const isPhysicalOnly = book.digitalAccessStatus === 'belum_tersedia';

  return (
    <div className="max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 pb-28 md:pb-16 flex flex-col gap-10">
      {/* Breadcrumb Bar */}
      <div className="flex items-center justify-between pb-2">
        <button
          onClick={() => onNavigate('/library')}
          className="inline-flex items-center gap-2 py-1.5 px-3 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-high transition-colors text-xs font-semibold group cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-0.5">
            arrow_back
          </span>
          <span>Kembali ke Library</span>
        </button>
      </div>

      {/* ================= SECTION 1: Book Overview Hero ================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Book Cover Column */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="w-full max-w-[270px] lg:max-w-none flex flex-col items-center">
            {/* Cover Mockup */}
            <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden shadow-xl bg-surface-container-high border border-outline-variant/30 transition-transform duration-300 hover:scale-[1.01]">
              <img
                src={book.coverImage}
                alt={book.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/25 via-white/10 to-transparent pointer-events-none"></div>

              {/* Floating Format Pill */}
              <div className="absolute top-3 right-3 bg-inverse-surface/85 backdrop-blur-md text-inverse-on-surface px-2.5 py-1 rounded-full text-[11px] font-medium tracking-tight shadow-md flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">auto_stories</span>
                <span>{book.availableFormats.join(' + ')}</span>
              </div>
            </div>

            {/* Format Badge & Shelf Indicator */}
            <div className="w-full mt-4 flex items-center justify-between text-secondary bg-surface-container-low px-3.5 py-2.5 rounded-xl border border-outline-variant/30 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Format Resmi
              </span>
              <span className="font-semibold text-primary">{book.accessStatusLabel}</span>
            </div>
          </div>
        </div>

        {/* Book Details & Metadata Column */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Access Status Pill & Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-fixed px-3 py-1 rounded-full text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              {isGratis ? 'Gratis Dibaca' : isPratinjau ? 'Pratinjau Resmi' : 'Belum Tersedia'}
            </span>
            {book.tags.map((tag) => (
              <span
                key={tag}
                className="bg-surface-container-high/80 text-secondary border border-outline-variant/30 px-2.5 py-1 rounded-full text-xs font-medium"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Title & Editorial Credits */}
          <div>
            <h1 className="font-headline text-3xl sm:text-4xl text-primary tracking-tight leading-tight">
              {book.title}
            </h1>
            <p className="font-sans text-base text-secondary mt-1.5">
              Oleh <span className="text-on-surface font-semibold">{book.author}</span> • Penerbit{' '}
              <span className="text-on-surface">
                {book.publisher || 'Penerbit Terverifikasi'} ({book.year || 2021})
              </span>
            </p>
          </div>

          {/* Metadata Spec Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-1">
            <div className="bg-surface-container-lowest/80 p-3 rounded-xl border border-outline-variant/20 flex flex-col">
              <span className="text-xs text-secondary flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[16px]">menu_book</span> Halaman
              </span>
              <span className="text-sm font-semibold text-on-surface mt-1">
                {book.pageCount} Hlm.
              </span>
            </div>
            <div className="bg-surface-container-lowest/80 p-3 rounded-xl border border-outline-variant/20 flex flex-col">
              <span className="text-xs text-secondary flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[16px]">translate</span> Bahasa
              </span>
              <span className="text-sm font-semibold text-on-surface mt-1">{book.language}</span>
            </div>
            <div className="bg-surface-container-lowest/80 p-3 rounded-xl border border-outline-variant/20 flex flex-col">
              <span className="text-xs text-secondary flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[16px]">book</span> Edisi Cetak
              </span>
              <span className="text-sm font-semibold text-primary mt-1">
                {book.edition || 'Tersedia'}
              </span>
            </div>
            <div className="bg-surface-container-lowest/80 p-3 rounded-xl border border-outline-variant/20 flex flex-col">
              <span className="text-xs text-secondary flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[16px]">visibility</span> Akses Digital
              </span>
              <span className="text-sm font-semibold text-primary mt-1">
                {isGratis ? 'Penuh (Gratis)' : isPratinjau ? 'Pratinjau' : 'Hanya Fisik'}
              </span>
            </div>
          </div>

          {/* Main Actions & Interaction Palette */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
            {/* Primary Reading CTA */}
            {!isPhysicalOnly ? (
              <button
                onClick={() => onNavigate(`/reader/${book.id}`)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2.5 bg-primary text-on-primary px-6 py-3.5 rounded-xl text-xs font-semibold hover:bg-primary-container transition-all shadow-sm active:scale-[0.98] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] material-symbols-fill">
                  play_circle
                </span>
                <span>
                  {isGratis ? 'Mulai Membaca Teks Lengkap' : 'Baca Pratinjau (Bab 1–3)'}
                </span>
              </button>
            ) : null}

            {/* Bookmark button */}
            <button
              onClick={handleToggleBookmark}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-colors text-xs font-semibold active:scale-95 cursor-pointer ${
                isBookmarked
                  ? 'border-primary/40 bg-secondary-container/50 text-primary'
                  : 'border-outline-variant text-primary hover:bg-surface-container-high bg-surface-container-lowest/70'
              }`}
            >
              <span className={`material-symbols-outlined text-[20px] ${isBookmarked ? 'material-symbols-fill text-tertiary' : ''}`}>
                {isBookmarked ? 'bookmark' : 'bookmark_border'}
              </span>
              <span>{isBookmarked ? 'Tersimpan di Rak' : 'Simpan ke Rak'}</span>
            </button>

            {/* Log Physical Reading */}
            <button
              onClick={() => onOpenPhysicalLog(book.id, book.title)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-outline-variant text-primary hover:bg-surface-container-high transition-colors text-xs font-semibold active:scale-95 bg-surface-container-lowest/70 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">edit_note</span>
              <span>Catat Bacaan Fisik</span>
            </button>

            {/* Share Quote */}
            <button
              onClick={copyQuote}
              title="Salin Kutipan"
              className="inline-flex items-center justify-center gap-2 p-3 rounded-xl border border-outline-variant text-secondary hover:text-primary hover:bg-surface-container-high transition-colors active:scale-95 bg-surface-container-lowest/70 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">format_quote</span>
            </button>
          </div>

          {/* Copyright notice */}
          <div className="flex items-start gap-2.5 bg-surface-container-low/70 border border-outline-variant/30 px-4 py-3 rounded-xl text-xs text-secondary leading-relaxed">
            <span className="material-symbols-outlined text-secondary mt-0.5 text-[18px]">
              info
            </span>
            <p>
              {isGratis
                ? 'Karya ini berlisensi terbuka atau domain publik. Bebas dibaca secara penuh tanpa pembatasan.'
                : 'Buku ini adalah pratinjau bab resmi berlisensi. Untuk kelanjutan buku fisik dapat dicatat progresnya secara mandiri ke dalam suaka bacaan pribadi Anda.'}
            </p>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2: Synopsis & Chapters ================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        {/* Editorial Synopsis */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="border-b border-outline-variant/30 pb-3 flex items-center justify-between">
            <h2 className="font-headline text-2xl text-primary font-semibold">Tentang Buku Ini</h2>
            <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
              Sinopsis Kurasi
            </span>
          </div>

          <div className="font-reading text-base sm:text-lg text-on-surface space-y-4 leading-relaxed pt-1 whitespace-pre-line">
            {book.synopsis}

            {book.featuredQuote && (
              <div className="bg-surface-container-lowest border-l-4 border-tertiary-container p-4 rounded-r-xl my-4 shadow-xs">
                <p className="italic text-on-surface-variant font-headline text-lg sm:text-xl">
                  {book.featuredQuote.text}
                </p>
                <span className="block text-xs font-semibold text-secondary mt-2">
                  — {book.featuredQuote.source}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Chapters & Quick Access */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="border-b border-outline-variant/30 pb-3 flex items-center justify-between">
            <h3 className="font-headline text-xl text-primary font-semibold">
              Daftar Bab & Akses Cepat
            </h3>
            <span className="text-xs text-secondary">
              {book.chapters.filter((c) => c.previewAllowed).length} Bab Tersedia
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {book.chapters.length > 0 ? (
              book.chapters.map((ch, idx) => (
                <div
                  key={ch.id}
                  onClick={() => {
                    if (ch.previewAllowed) {
                      onNavigate(`/reader/${book.id}`);
                    } else {
                      onOpenPhysicalLog(book.id, book.title);
                    }
                  }}
                  className={`group p-4 rounded-xl bg-surface-container-lowest border transition-all flex items-center justify-between cursor-pointer ${
                    ch.previewAllowed
                      ? 'border-outline-variant/30 hover:border-primary/40 hover:bg-surface-container-high/40'
                      : 'border-dashed border-outline-variant/60 bg-surface-container/30 opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                        ch.previewAllowed
                          ? idx === 1
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-high text-primary'
                          : 'bg-surface-container text-outline'
                      }`}
                    >
                      {String(ch.chapterNumber).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">
                          {ch.title}
                        </h4>
                        {ch.previewAllowed ? (
                          <span className="bg-secondary-container text-on-secondary-fixed text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            Dapat Dibaca
                          </span>
                        ) : (
                          <span className="bg-surface-container-high text-secondary text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            Komersial
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-secondary mt-0.5">
                        {ch.subtitle || `${ch.estimatedMinutes} mnt baca`} • Hal. {ch.pageStart}–
                        {ch.pageEnd}
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary group-hover:translate-x-1 transition-all">
                    {ch.previewAllowed ? 'chevron_right' : 'lock'}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-surface-container/50 border border-dashed border-outline-variant/60 text-secondary text-xs leading-relaxed">
                <p className="font-semibold text-primary mb-1">Edisi Cetak Komersial Penuh</p>
                <p>
                  Seluruh teks digital dilindungi hak cipta penerbit. Anda dapat mencatat riwayat
                  halaman buku fisik Anda secara mandiri di RumaBaca.
                </p>
              </div>
            )}

            {/* Notice for remaining chapters */}
            {isPratinjau && (
              <div className="p-4 rounded-xl bg-surface-container/50 border border-dashed border-outline-variant/60 flex items-center justify-between text-secondary">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-outline">lock</span>
                  <div>
                    <p className="text-xs font-semibold text-on-surface-variant">
                      Bab 4 sampai 12 (Edisi Lengkap)
                    </p>
                    <p className="text-[11px] text-secondary">
                      Tersedia pada buku cetak penerbit komersial resmi.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onOpenPhysicalLog(book.id, book.title)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Catat Fisik
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= SECTION 3: Reading Room untuk Buku Ini ================= */}
      {associatedRooms.length > 0 && (
        <section className="flex flex-col gap-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 border-b border-outline-variant/30 pb-3">
            <div>
              <h2 className="font-headline text-2xl text-primary font-semibold">
                Reading Room untuk Buku Ini
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Temukan teman membaca hening atau diskusikan refleksi bab bersama komunitas.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/rooms')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-container cursor-pointer"
            >
              <span>Lihat Semua Room</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {associatedRooms.map((room) => (
              <div
                key={room.id}
                className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 flex flex-col justify-between gap-4 hover:border-primary/30 transition-all shadow-xs"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary-container text-on-secondary-fixed">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                      {room.badgeLabel}
                    </span>
                    <span className="text-xs text-secondary flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">history</span>
                      {room.durationTag || 'Aktif'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      {room.title}
                    </h3>
                    <p className="text-xs text-secondary mt-1 leading-relaxed">
                      {room.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
                  <span className="text-xs text-secondary">{room.membersCount} Anggota Aktif</span>
                  <button
                    onClick={() => onNavigate(`/rooms/${room.id}`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-all active:scale-95 shadow-xs cursor-pointer"
                  >
                    <span>Masuk Room</span>
                    <span className="material-symbols-outlined text-[16px]">forum</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= SECTION 4: Clear Availability State & Copyright Notice ================= */}
      <section className="rounded-2xl bg-surface-container-low p-6 border border-outline-variant/30 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0 border border-outline-variant/20">
              <span className="material-symbols-outlined text-[24px]">policy</span>
            </div>
            <div>
              <h3 className="font-headline text-lg font-semibold text-primary">
                Status Ketersediaan Buku & Integritas Hak Cipta
              </h3>
              <p className="text-xs text-secondary mt-1 max-w-2xl leading-relaxed">
                Buku berbayar komersial tidak disediakan dalam format e-book penuh demi menghormati
                hak cipta penulis dan penerbit. Gunakan fitur{' '}
                <strong className="text-on-surface font-semibold">Catat Bacaan Fisik</strong> untuk
                mendokumentasikan progres membaca buku cetak Anda secara mandiri.
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpenPhysicalLog(book.id, book.title)}
            className="shrink-0 w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-on-primary hover:bg-primary text-xs font-semibold transition-all active:scale-95 shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">edit_note</span>
            <span>Catat Bacaan Fisik</span>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-8 border-t border-outline-variant/30 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-secondary">
        <div>
          <p className="font-medium text-on-surface-variant">
            © 2025 RumaBaca — Suaka Membaca & Rumah Narasi Digital Bebas Gangguan.
          </p>
          <p className="text-[11px] text-outline mt-0.5">
            Didesain dengan perhatian mendalam terhadap kenyamanan tipografi dan ketenangan membaca.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => onNavigate('/settings')} className="hover:text-primary transition-colors cursor-pointer">
            Pedoman Hak Cipta
          </button>
          <span>•</span>
          <button onClick={() => onNavigate('/settings')} className="hover:text-primary transition-colors cursor-pointer">
            Pusat Bantuan
          </button>
        </div>
      </footer>
    </div>
  );
};
