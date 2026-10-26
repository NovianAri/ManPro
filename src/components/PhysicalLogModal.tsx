import React, { useState, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { saveReadingLog } from '../services/readingLogService';
import { Book } from '../types';

interface PhysicalLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  defaultBookId?: string;
  defaultBookTitle?: string;
}

export const PhysicalLogModal: React.FC<PhysicalLogModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  defaultBookId,
  defaultBookTitle,
}) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBookKey, setSelectedBookKey] = useState<string>('bumi-manusia');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [startPage, setStartPage] = useState<number>(140);
  const [endPage, setEndPage] = useState<number>(165);
  const [readingDate, setReadingDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const allBooks = dataService.getBooks();
    setBooks(allBooks);

    if (defaultBookId) {
      setSelectedBookKey(defaultBookId);
    } else if (defaultBookTitle) {
      const match = allBooks.find(
        (b) => b.title.toLowerCase() === defaultBookTitle.toLowerCase()
      );
      if (match) {
        setSelectedBookKey(match.id);
      } else {
        setSelectedBookKey('other');
        setCustomTitle(defaultBookTitle);
      }
    }
  }, [defaultBookId, defaultBookTitle, isOpen]);

  if (!isOpen) return null;

  const pageDiff = endPage - startPage;
  const isInvalidPage = endPage < startPage || startPage < 1;

  
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (isInvalidPage) {
    setError('Halaman akhir harus lebih besar atau sama dengan halaman awal.');
    return;
  }

  if (durationMinutes < 1) {
    setError('Durasi membaca minimal 1 menit.');
    return;
  }

  let finalTitle = customTitle;
  let finalAuthor = 'Penulis Buku Cetak';
  let finalCover: string | undefined = undefined;

  if (selectedBookKey !== 'other') {
    const b = books.find((x) => x.id === selectedBookKey);
    if (b) {
      finalTitle = b.title;
      finalAuthor = b.author;
      finalCover = b.coverImage;
    }
  }

  if (!finalTitle.trim()) {
    setError('Silakan pilih atau masukkan judul buku fisik.');
    return;
  }

  setError(null);
  setIsSaving(true);

  
  // 1. Simpan ke penyimpanan lokal agar tracker tetap bekerja.
  let savedLog: ReturnType<typeof dataService.addPhysicalLog>;

  try {
    savedLog = dataService.addPhysicalLog({
      bookId: selectedBookKey !== 'other' ? selectedBookKey : undefined,
      bookTitle: finalTitle.trim(),
      author: finalAuthor,
      coverImage: finalCover,
      readingDate,
      startPage,
      endPage,
      durationMinutes: Math.max(1, durationMinutes),
      note: note.trim() || undefined,
    });
  } catch (localError) {
    console.error('Gagal menyimpan catatan lokal:', localError);
    setError('Catatan gagal disimpan secara lokal. Silakan coba lagi.');
    setIsSaving(false);
    return;
  }


  // 2. Kirim salinan catatan ke Supabase.
  try {
    await saveReadingLog({
  local_id: savedLog.id,
  book_title: finalTitle.trim(),
  duration_minutes: Math.max(1, durationMinutes),
  pages_read: Math.max(0, pageDiff),
  notes: note.trim() || undefined,
  read_at: new Date(`${readingDate}T12:00:00`).toISOString(),
});

    onSaved(
      `Catatan "${finalTitle}" tersimpan di perangkat dan Supabase (+${pageDiff} halaman).`
    );
  } catch (cloudError) {
    console.error('Gagal menyinkronkan catatan ke Supabase:', cloudError);

    onSaved(
      `Catatan "${finalTitle}" tersimpan di perangkat (+${pageDiff} halaman), tetapi gagal dikirim ke Supabase. Catatan lokal tetap aman.`
    );
  }

  setIsSaving(false);
  onClose();
};


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs transition-opacity duration-200">
      <div
        className="relative w-full max-w-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-2xl p-6 sm:p-7 flex flex-col gap-5 max-h-[90vh] overflow-y-auto custom-scroll"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-3 border-b border-outline-variant/15">
          <div>
            <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider block">
              Log Manual
            </span>
            <h2 className="text-xl font-headline font-semibold text-primary">
              Catat Sesi Membaca Buku Fisik
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Select Printed Book */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Pilih Buku Cetak
            </label>
            <div className="relative">
              <select
                value={selectedBookKey}
                onChange={(e) => setSelectedBookKey(e.target.value)}
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all appearance-none pr-10 cursor-pointer"
              >
                <option value="bumi-manusia">Bumi Manusia — Pramoedya Ananta Toer</option>
                <option value="atomic-habits">Atomic Habits — James Clear</option>
                <option value="laut-bercerita">Laut Bercerita — Leila S. Chudori</option>
                <option value="filosofi-teras">Filosofi Teras — Henry Manampiring</option>
                <option value="cantik-itu-luka">Cantik Itu Luka — Eka Kurniawan</option>
                <option value="other">+ Tambah Judul Buku Fisik Lain...</option>
              </select>
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                expand_more
              </span>
            </div>
          </div>

          {/* Custom title if 'other' is selected */}
          {selectedBookKey === 'other' && (
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Judul Buku Fisik Lainnya
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Masukkan judul buku cetak..."
                required
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          )}

          {/* Page Range Grid */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Halaman Awal
              </label>
              <input
                type="number"
                min="1"
                value={startPage}
                onChange={(e) => setStartPage(parseInt(e.target.value) || 0)}
                placeholder="misal: 140"
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Halaman Akhir
              </label>
              <input
                type="number"
                min="1"
                value={endPage}
                onChange={(e) => setEndPage(parseInt(e.target.value) || 0)}
                placeholder="misal: 165"
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>

          {/* Calculation Badge & Validation */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">menu_book</span>
              <span className="text-xs text-secondary font-medium">Kemajuan Sesi:</span>
            </div>
            <div>
              {isInvalidPage ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-error-container text-on-error-container">
                  Halaman tidak valid
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-tertiary-fixed text-tertiary">
                  +{pageDiff} Halaman dibaca
                </span>
              )}
            </div>
          </div>
          <p className="text-[11px] text-secondary -mt-2">
            * Halaman akhir harus lebih besar atau sama dengan halaman awal.
          </p>

          {/* Date & Duration Grid */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Tanggal Membaca
              </label>
              <input
                type="date"
                value={readingDate}
                onChange={(e) => setReadingDate(e.target.value)}
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Estimasi Durasi (Menit)
              </label>
              <input
                type="number"
                min="1"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 0)}
                placeholder="30"
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>

          {/* Reflection Note */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Catatan Refleksi Singkat (Opsional)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Kesan atau kutipan berkesan dari sesi ini..."
              className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all resize-none"
            />
          </div>

          {error && (
            <p className="text-xs text-error font-medium">{error}</p>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-outline-variant/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-secondary hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isInvalidPage || isSaving}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Catatan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
