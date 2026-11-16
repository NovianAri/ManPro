import React, { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { CURRENT_USER, dataService, INDEPENDENT_WORK_TAG } from '../services/dataService';
import type { UserPreferences } from '../services/dataService';
import type { BookCategory, UserWork } from '../types';

interface SettingsProps {
  onNavigate: (path: string) => void;
  onShowToast: (message: string) => void;
}

const DEFAULT_WORK_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 600'%3E%3Crect width='400' height='600' fill='%23e4e9df'/%3E%3Ctext x='200' y='285' text-anchor='middle' font-family='serif' font-size='36' fill='%23365843'%3EKarya%3C/text%3E%3Ctext x='200' y='335' text-anchor='middle' font-family='serif' font-size='24' fill='%23365843'%3ERumaBaca%3C/text%3E%3C/svg%3E";

export const Settings: React.FC<SettingsProps> = ({ onNavigate, onShowToast }) => {
  const [shareProgress, setShareProgress] = useState<boolean>(true);
  const [silentMode, setSilentMode] = useState<boolean>(true);
  const [autoIdleTimeout, setAutoIdleTimeout] = useState<number>(60);
  const [userWorks, setUserWorks] = useState<UserWork[]>([]);
  const [isAddWorkOpen, setIsAddWorkOpen] = useState<boolean>(false);
  const [editingWorkId, setEditingWorkId] = useState<string | null>(null);
  const [selectedWorkList, setSelectedWorkList] = useState<'published' | 'draft' | null>(null);
  const [workForm, setWorkForm] = useState({
    title: '',
    description: '',
    category: 'Fiksi' as BookCategory,
    tags: '',
    coverImage: '',
    chapters: [{ title: 'Bab 1', text: '' }],
    status: 'draft' as UserWork['status'],
  });

useEffect(() => {
  const preferences = dataService.getUserPreferences();

  setShareProgress(preferences.shareProgress);
  setSilentMode(preferences.silentMode);
  setAutoIdleTimeout(preferences.autoIdleTimeout);
}, []);
  const [authUser, setAuthUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;

      if (!error) {
        setAuthUser(data.user);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const ownerId = authUser?.id || CURRENT_USER.id;

  useEffect(() => {
    setUserWorks(dataService.getUserWorks(ownerId));
  }, [ownerId]);

  const authorName =
    authUser?.user_metadata?.full_name ||
    authUser?.user_metadata?.name ||
    authUser?.email?.split('@')[0] ||
    CURRENT_USER.name;

  const publishedWorks = userWorks.filter((work) => work.status === 'published');
  const draftWorks = userWorks.filter((work) => work.status === 'draft');

  const resetWorkForm = () => {
    setWorkForm({
      title: '',
      description: '',
      category: 'Fiksi',
      tags: '',
      coverImage: '',
      chapters: [{ title: 'Bab 1', text: '' }],
      status: 'draft',
    });
  };

  const handleEditWork = (work: UserWork) => {
    setEditingWorkId(work.id);
    setWorkForm({
      title: work.title,
      description: work.description,
      category: work.category,
      tags: work.tags
        .filter((tag) => tag.toLowerCase() !== INDEPENDENT_WORK_TAG.toLowerCase())
        .join(', '),
      coverImage: work.coverImage === DEFAULT_WORK_COVER ? '' : work.coverImage,
      chapters: work.chapters.length > 0
        ? work.chapters.map((chapter) => ({
            title: chapter.title,
            text: chapter.content.join('\n\n'),
          }))
        : [{ title: 'Bab 1', text: '' }],
      status: work.status,
    });
    setSelectedWorkList(null);
    setIsAddWorkOpen(true);
  };

  const handleDeleteWork = (work: UserWork) => {
    const itemType = work.status === 'published' ? 'karya yang telah diterbitkan' : 'draf';
    if (!window.confirm(`Hapus ${itemType} "${work.title}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }

    if (!dataService.deleteUserWork(ownerId, work.id)) {
      onShowToast('Karya gagal dihapus. Coba lagi setelah memeriksa penyimpanan perangkat.');
      return;
    }

    setUserWorks(dataService.getUserWorks(ownerId));
    if (editingWorkId === work.id) {
      setEditingWorkId(null);
      setIsAddWorkOpen(false);
      resetWorkForm();
    }
    onShowToast('Karya berhasil dihapus.');
  };

  const handleCreateWork = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const chapterContent = workForm.chapters.map((chapter) =>
      chapter.text
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    );

    if (chapterContent.some((paragraphs, index) => paragraphs.length === 0 || !workForm.chapters[index].title.trim())) {
      onShowToast('Lengkapi judul dan naskah untuk setiap bab sebelum menyimpan karya.');
      return;
    }

    const existingWork = editingWorkId
      ? userWorks.find((work) => work.id === editingWorkId)
      : undefined;
    if (editingWorkId && !existingWork) {
      onShowToast('Karya tidak ditemukan atau bukan milik akun ini.');
      return;
    }

    const workId = editingWorkId || `karya-${crypto.randomUUID()}`;
    let nextPageStart = 1;
    const chapters = workForm.chapters.map((chapter, index) => {
      const content = chapterContent[index];
      const chapterPageCount = Math.max(1, Math.ceil(content.length / 5));
      const pageStart = nextPageStart;
      const pageEnd = pageStart + chapterPageCount - 1;
      nextPageStart = pageEnd + 1;
      const wordCount = content.join(' ').split(/\s+/).filter(Boolean).length;

      return {
        id: `${workId}-bab-${index + 1}`,
        chapterNumber: index + 1,
        title: chapter.title.trim(),
        estimatedMinutes: Math.max(1, Math.ceil(wordCount / 200)),
        pageStart,
        pageEnd,
        previewAllowed: true,
        content,
      };
    });
    const work: UserWork = {
      id: workId,
      ownerId,
      status: workForm.status,
      title: workForm.title.trim(),
      author: authorName,
      language: 'Indonesia',
      description: workForm.description.trim(),
      synopsis: workForm.description.trim(),
      category: workForm.category,
      tags: workForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      coverImage: workForm.coverImage.trim() || DEFAULT_WORK_COVER,
      availableFormats: ['Teks Digital'],
      digitalAccessStatus: 'gratis',
      accessStatusLabel: 'Gratis Dibaca',
      verifiedSource: 'Karya Komunitas RumaBaca',
      rightsInfo: 'Karya dibagikan oleh penulis melalui komunitas RumaBaca.',
      pageCount: nextPageStart - 1,
      rating: 0,
      isBookmarked: existingWork?.isBookmarked ?? false,
      chapters,
    };

    if (!dataService.saveUserWork(work)) {
      onShowToast('Karya gagal disimpan. Periksa ruang penyimpanan perangkat Anda.');
      return;
    }

    setUserWorks(dataService.getUserWorks(ownerId));
    resetWorkForm();
    setIsAddWorkOpen(false);
    setEditingWorkId(null);
    setSelectedWorkList(work.status);
    onShowToast(
      work.status === 'published'
        ? 'Karyamu berhasil diterbitkan dan kini dapat dibaca.'
        : 'Draf karyamu berhasil disimpan.',
    );
  };

  const handleSave = () => {
  const preferences: UserPreferences = {
    shareProgress,
    silentMode,
    autoIdleTimeout,
  };

  dataService.saveUserPreferences(preferences);
  onShowToast('Preferensi membaca Anda berhasil disimpan.');
};

  const handleResetData = () => {
    if (window.confirm('Kembalikan seluruh data prototipe ke kondisi awal?')) {
      dataService.resetPrototypeData();
      onShowToast('Data prototipe telah diatur ulang ke kondisi awal.');
      window.location.reload();
    }
  };

  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    onShowToast('Gagal logout. Silakan coba lagi.');
    return;
  }

  onShowToast('Berhasil logout.');
  onNavigate('/');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8 pb-24 md:pb-12">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-secondary mb-1">
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>Konfigurasi Suaka</span>
        </div>
        <h1 className="text-3xl font-headline font-normal text-primary tracking-tight">
          Pengaturan & Etika Membaca
        </h1>
        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
          Atur kenyamanan ruang baca pribadi Anda, kendalikan privasi di Reading Room, dan pahami
          etika akses buku di RumaBaca.
        </p>
      </div>

      {/* User Profile Card */}
      
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center text-2xl font-bold ring-2 ring-primary/20">
          {(authUser?.email?.[0] || 'R').toUpperCase()}
        </div>

        <div>
          <h2 className="text-lg font-headline font-bold text-primary">
            {authUser?.user_metadata?.full_name ||
              authUser?.user_metadata?.name ||
              authUser?.email?.split('@')[0] ||
              'Pembaca RumaBaca'}
          </h2>

          <p className="text-xs text-secondary">
            {authUser?.email || 'Email belum tersedia'}
          </p>

          <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary-container text-on-secondary-fixed">
            Akun Supabase
          </span>
        </div>
      </section>

      {/* User Works */}
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-4">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined">auto_stories</span>
            <h3 className="text-base font-headline font-semibold">
              Mari Hadirkan Lebih Banyak Cerita
            </h3>
          </div>

          {userWorks.length === 0 ? (
            <p className="text-xs text-on-surface-variant leading-relaxed mt-2">
              Setiap tulisan punya tempat dan pembacanya sendiri. Yuk, bagikan karyamu dan jadilah
              bagian dari komunitas kami.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="rounded-xl bg-surface-container-low p-3">
                  <p className="text-2xl font-headline font-semibold text-primary">
                    {publishedWorks.length}
                  </p>
                  <p className="text-xs text-on-surface-variant">Karya ter-publish</p>
                </div>
                <div className="rounded-xl bg-surface-container-low p-3">
                  <p className="text-2xl font-headline font-semibold text-primary">
                    {draftWorks.length}
                  </p>
                  <p className="text-xs text-on-surface-variant">Draf</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  aria-expanded={selectedWorkList === 'published'}
                  onClick={() =>
                    setSelectedWorkList(selectedWorkList === 'published' ? null : 'published')
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-primary hover:bg-surface-container transition cursor-pointer"
                >
                  Karya saya <span aria-hidden="true">&gt;</span>
                </button>
                <button
                  type="button"
                  aria-expanded={selectedWorkList === 'draft'}
                  onClick={() =>
                    setSelectedWorkList(selectedWorkList === 'draft' ? null : 'draft')
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-primary hover:bg-surface-container transition cursor-pointer"
                >
                  Draf saya <span aria-hidden="true">&gt;</span>
                </button>
              </div>

              {selectedWorkList && (
                <div className="space-y-2 border-t border-outline-variant/30 pt-3">
                  {(selectedWorkList === 'published' ? publishedWorks : draftWorks).length === 0 ? (
                    <p className="text-xs text-on-surface-variant">
                      Belum ada {selectedWorkList === 'published' ? 'karya terbit' : 'draf'}.
                    </p>
                  ) : (
                    (selectedWorkList === 'published' ? publishedWorks : draftWorks).map((work) => (
                      <div
                        key={work.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-surface-container-low px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-on-surface">{work.title}</p>
                          <p className="text-[11px] text-secondary">
                            {work.status === 'published' ? 'Terbit' : 'Draf'}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {work.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => onNavigate(`/books/${work.id}`)}
                              className="text-[11px] font-medium text-secondary hover:text-primary cursor-pointer"
                            >
                              Baca
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleEditWork(work)}
                            className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteWork(work)}
                            aria-label={`Hapus ${work.title}`}
                            className="text-[11px] font-semibold text-error hover:underline cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedWorkList(null);
            if (isAddWorkOpen && !editingWorkId) {
              setIsAddWorkOpen(false);
              resetWorkForm();
            } else {
              setEditingWorkId(null);
              resetWorkForm();
              setIsAddWorkOpen(true);
            }
          }}
          aria-expanded={isAddWorkOpen}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary shadow-xs transition hover:bg-primary-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">edit_note</span>
          {userWorks.length === 0 ? 'bagikan tulisanmu' : 'tambah karya baru'}
        </button>

        {isAddWorkOpen && (
          <form
            onSubmit={handleCreateWork}
            className="space-y-4 border-t border-outline-variant/30 pt-4"
          >
            <h4 className="text-sm font-semibold text-primary">
              {editingWorkId ? 'Edit karya' : 'Detail karya'}
            </h4>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-on-surface">Judul karya</span>
              <input
                required
                maxLength={120}
                value={workForm.title}
                onChange={(event) =>
                  setWorkForm({ ...workForm, title: event.target.value })
                }
                className="w-full rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                placeholder="Masukkan judul karya"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-on-surface">Ringkasan</span>
              <textarea
                required
                maxLength={500}
                rows={3}
                value={workForm.description}
                onChange={(event) =>
                  setWorkForm({ ...workForm, description: event.target.value })
                }
                className="w-full resize-y rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                placeholder="Ceritakan secara singkat tentang karya ini"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-on-surface">Kategori</span>
                <select
                  value={workForm.category}
                  onChange={(event) =>
                    setWorkForm({ ...workForm, category: event.target.value as BookCategory })
                  }
                  className="w-full rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="Fiksi">Fiksi</option>
                  <option value="Pengembangan Diri">Pengembangan Diri</option>
                  <option value="Filsafat">Filsafat</option>
                  <option value="Sejarah">Sejarah</option>
                  <option value="Sastra Klasik">Sastra Klasik</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-on-surface">Tag (pisahkan dengan koma)</span>
                <input
                  value={workForm.tags}
                  onChange={(event) => setWorkForm({ ...workForm, tags: event.target.value })}
                  className="w-full rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                  placeholder="Contoh: keluarga, petualangan"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-on-surface">URL sampul (opsional)</span>
              <input
                type="url"
                value={workForm.coverImage}
                onChange={(event) =>
                  setWorkForm({ ...workForm, coverImage: event.target.value })
                }
                className="w-full rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                placeholder="https://..."
              />
            </label>

            <div className="border-t border-outline-variant/20 pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-primary">Isi karya</h4>
                <button
                  type="button"
                  onClick={() =>
                    setWorkForm({
                      ...workForm,
                      chapters: [
                        ...workForm.chapters,
                        { title: `Bab ${workForm.chapters.length + 1}`, text: '' },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  + Tambah bab
                </button>
              </div>
              {workForm.chapters.map((chapter, index) => (
                <div
                  key={index}
                  className="space-y-3 rounded-xl border border-outline-variant/30 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="text-xs font-semibold text-on-surface">Bab {index + 1}</h5>
                    {workForm.chapters.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setWorkForm({
                            ...workForm,
                            chapters: workForm.chapters.filter((_, chapterIndex) => chapterIndex !== index),
                          })
                        }
                        className="text-[11px] font-medium text-error hover:underline cursor-pointer"
                      >
                        Hapus bab
                      </button>
                    )}
                  </div>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Judul bab</span>
                    <input
                      required
                      maxLength={120}
                      value={chapter.title}
                      onChange={(event) =>
                        setWorkForm({
                          ...workForm,
                          chapters: workForm.chapters.map((item, chapterIndex) =>
                            chapterIndex === index ? { ...item, title: event.target.value } : item,
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Naskah</span>
                    <textarea
                      required
                      rows={8}
                      value={chapter.text}
                      onChange={(event) =>
                        setWorkForm({
                          ...workForm,
                          chapters: workForm.chapters.map((item, chapterIndex) =>
                            chapterIndex === index ? { ...item, text: event.target.value } : item,
                          ),
                        })
                      }
                      className="w-full resize-y rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs leading-relaxed text-on-surface focus:outline-none focus:border-primary"
                      placeholder="Tulis naskah bab. Pisahkan paragraf dengan baris kosong."
                    />
                    <span className="block text-[11px] text-secondary">
                      Pisahkan paragraf dengan satu baris kosong agar nyaman dibaca.
                    </span>
                  </label>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-on-surface">Simpan sebagai</span>
                <select
                  value={workForm.status}
                  onChange={(event) =>
                    setWorkForm({
                      ...workForm,
                      status: event.target.value as UserWork['status'],
                    })
                  }
                  className="block rounded-lg border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="draft">Draf pribadi</option>
                  <option value="published">Terbitkan untuk komunitas</option>
                </select>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddWorkOpen(false);
                    setEditingWorkId(null);
                    resetWorkForm();
                  }}
                  className="rounded-xl border border-outline-variant/50 px-4 py-2.5 text-xs font-semibold text-secondary hover:bg-surface-container transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-container transition cursor-pointer"
                >
                  {editingWorkId
                    ? 'Simpan perubahan'
                    : workForm.status === 'draft'
                      ? 'Simpan draf'
                      : 'Terbitkan karya'}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Privacy & Reading Room Preferences */}
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-4">
        <h3 className="text-base font-headline font-semibold text-primary">
          Privasi di Reading Room Komunal
        </h3>

        <div className="space-y-3.5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={shareProgress}
              onChange={(e) => setShareProgress(e.target.checked)}
              className="mt-1 rounded border-outline-variant text-primary focus:ring-primary w-4 h-4 cursor-pointer"
            />
            <div>
              <span className="text-xs font-bold text-on-surface block">
                Bagikan Progres Bacaan di Reading Room
              </span>
              <span className="text-xs text-on-surface-variant leading-relaxed">
                Bila dimatikan, kehadiran Anda tetap tercatat di ruang hening namun nomor halaman dan
                persentase bacaan Anda disembunyikan dalam Mode Privat.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={silentMode}
              onChange={(e) => setSilentMode(e.target.checked)}
              className="mt-1 rounded border-outline-variant text-primary focus:ring-primary w-4 h-4 cursor-pointer"
            />
            <div>
              <span className="text-xs font-bold text-on-surface block">
                Notifikasi Sepenuhnya Hening
              </span>
              <span className="text-xs text-on-surface-variant leading-relaxed">
                Tanpa suara dering atau bunyi pop-up yang mengagetkan saat membaca di ruang santai.
              </span>
            </div>
          </label>
        </div>
      </section>

      {/* Active Reading Timer Idle Sensitivity */}
      <section className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-3">
        <h3 className="text-base font-headline font-semibold text-primary">
          Sensitivitas Pelacak Waktu Aktif
        </h3>
        <p className="text-xs text-on-surface-variant leading-relaxed">
          Reader secara otomatis menjeda akumulasi waktu jika tidak ada interaksi (gulir/klik) untuk
          mencegah pencatatan waktu tidur tab peramban.
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-secondary">Ambang Batas Jeda Otomatis:</span>
          <select
            value={autoIdleTimeout}
            onChange={(e) => setAutoIdleTimeout(Number(e.target.value))}
            className="rounded-xl border border-outline-variant/50 px-3 py-1.5 text-xs text-on-surface bg-surface-container-low"
          >
            <option value={45}>45 Detik</option>
            <option value={60}>60 Detik (Standar)</option>
            <option value={120}>2 Menit</option>
          </select>
        </div>
      </section>

      {/* Save & Reset Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <button
          onClick={handleResetData}
          className="text-xs font-semibold text-error hover:underline cursor-pointer"
        >
          Reset Data Prototipe ke Awal
        </button>

        <button
          onClick={handleSave}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs active:scale-95 transition-all cursor-pointer"
        >
          Simpan Preferensi
        </button>
      </div>
      
      <button
        type="button"
        onClick={handleLogout}
        className="w-full rounded-xl bg-[#A74740] px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-[#8F3934] active:bg-[#762F2B]"
      >
        <span className="flex items-center justify-center gap-2">
          <span className="material-symbols-outlined">logout</span>
          Logout
        </span>
      </button>
        
      {/* Manifesto */}
      <section className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 text-xs text-secondary leading-relaxed space-y-2">
        <h4 className="font-bold text-primary text-xs">Etika Ruang Tenang & Hak Cipta RumaBaca</h4>
        <p>
          RumaBaca menjunjung tinggi integritas akses buku legal. Buku domain publik tersedia dalam
          teks lengkap digital, sedangkan buku komersial berhak cipta hanya menampilkan pratinjau
          resmi berlisensi. Untuk bacaan fisik Anda, silakan gunakan fitur Log Buku Fisik mandiri.
        </p>
      </section>
    </div>
  );
};
