import React, { useState } from 'react';
import { dataService } from '../services/dataService';
import { Book } from '../types';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoomCreated: (roomId: string) => void;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  onClose,
  onRoomCreated,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('filosofi-teras');
  const [roomMode, setRoomMode] = useState<'hening' | 'diskusi'>('hening');
  const [ambientSound, setAmbientSound] = useState('Hujan Rintik di Hutan');
  const [durationTag, setDurationTag] = useState('25 menit fokus');

  if (!isOpen) return null;

  const books: Book[] = dataService.getBooks();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const chosenBook = books.find((b) => b.id === selectedBookId);

    const newRoom = dataService.createRoom({
      title: title.trim(),
      description: description.trim() || 'Ruang membaca bersama yang tenang dan minim distraksi.',
      associatedBookId: chosenBook?.id,
      associatedBookTitle: chosenBook ? `${chosenBook.title} — ${chosenBook.author}` : undefined,
      associatedBookAuthor: chosenBook?.author,
      associatedBookCover: chosenBook?.coverImage,
      associatedBookPages: chosenBook?.pageCount,
      roomMode,
      roomModeLabel: roomMode === 'hening' ? 'Membaca Bersama • Hening' : 'Diskusi • Refleksi Bab',
      badgeLabel: roomMode === 'hening' ? 'Hening (Silent)' : 'Diskusi Teks',
      accessRules: 'open',
      durationTag,
      ambientSound,
    });

    onRoomCreated(newRoom.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs transition-opacity duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-2xl p-6 sm:p-7 flex flex-col gap-5 max-h-[90vh] overflow-y-auto custom-scroll">
        <div className="flex items-start justify-between pb-3 border-b border-outline-variant/15">
          <div>
            <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider block">
              Reading Room Komunal
            </span>
            <h2 className="text-xl font-headline font-semibold text-primary">
              Buat Reading Room Baru
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Nama Room
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Hening Sore: Filosofi Teras"
              className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Deskripsi & Suasana Room
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan fokus membaca atau etika hening ruangan..."
              className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all resize-none"
            />
          </div>

          {/* Mode Room Selector */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Mode Room
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRoomMode('hening')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  roomMode === 'hening'
                    ? 'border-primary bg-secondary-container/50 text-primary font-semibold'
                    : 'border-outline-variant/40 bg-surface-container-low text-secondary'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-xs">
                  <span className="material-symbols-outlined text-base">volume_off</span>
                  <span>Membaca Hening</span>
                </div>
                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  Tanpa obrolan audio/video, fokus membaca mandiri.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoomMode('diskusi')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  roomMode === 'diskusi'
                    ? 'border-primary bg-tertiary-fixed/40 text-tertiary font-semibold'
                    : 'border-outline-variant/40 bg-surface-container-low text-secondary'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-xs">
                  <span className="material-symbols-outlined text-base">forum</span>
                  <span>Diskusi Teks</span>
                </div>
                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  Berbagi kutipan & refleksi tertulis santai.
                </p>
              </button>
            </div>
          </div>

          {/* Associated Book Selection */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Buku Terkait (Opsional)
            </label>
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author}
                </option>
              ))}
            </select>
          </div>

          {/* Ambient Sound Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Suara Ambien Latar
              </label>
              <select
                value={ambientSound}
                onChange={(e) => setAmbientSound(e.target.value)}
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-3 py-2 text-xs text-on-surface focus:border-primary cursor-pointer"
              >
                <option value="Hujan Rintik di Hutan">Hujan Rintik di Hutan</option>
                <option value="Perapian Lembut">Perapian Lembut</option>
                <option value="Kafe Buku Tenang">Kafe Buku Tenang</option>
                <option value="Ombak Tenang">Ombak Tenang</option>
                <option value="Hening Total">Hening Total</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                Estimasi Target Durasi
              </label>
              <select
                value={durationTag}
                onChange={(e) => setDurationTag(e.target.value)}
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 px-3 py-2 text-xs text-on-surface focus:border-primary cursor-pointer"
              >
                <option value="15 menit fokus">15 menit fokus</option>
                <option value="25 menit fokus">25 menit fokus (Pomodoro)</option>
                <option value="45 menit santai">45 menit santai</option>
                <option value="Bebas Waktu">Bebas Waktu</option>
              </select>
            </div>
          </div>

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
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              Buka Room Baru
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
