
import React, { useState, useEffect, useRef } from 'react';
import { dataService } from '../services/dataService';
import { publicBooksService, type PublicBook } from '../services/publicBooksService';
import { Book, BookChapter } from '../types';


interface ReaderProps {
  bookId: string;
  onNavigate: (path: string) => void;
  onShowToast: (message: string) => void;
}

export const Reader: React.FC<ReaderProps> = ({ bookId, onNavigate, onShowToast }) => {
  const [book, setBook] = useState<Book | undefined>(undefined);
  
  const [publicBook, setPublicBook] = useState<PublicBook | null>(null);
  const [publicBookText, setPublicBookText] = useState('');
  const [isLoadingPublicBook, setIsLoadingPublicBook] = useState(false);
  const [publicBookError, setPublicBookError] = useState('');

  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(42);
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(0); // -1: small (18px), 0: normal (20px), 1: large (23px)
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);

  // Active Session & Idle Tracking
  const [activeSeconds, setActiveSeconds] = useState<number>(0); // real active time for this session
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isIdle, setIsIdle] = useState<boolean>(false);
  const lastActivityTimeRef = useRef<number>(Date.now());
  const sessionStartedAtRef = useRef<number>(Date.now());
  const sessionFinishedRef = useRef<boolean>(false);

  // End-of-session modal
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState<boolean>(false);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [startSessionPage, setStartSessionPage] = useState<number>(12);

  // Load Book and saved progress
  
  // Load local books or public Project Gutenberg books
  useEffect(() => {
    let cancelled = false;

    const loadBook = async () => {
      setBook(undefined);
      setPublicBook(null);
      setPublicBookText('');
      setPublicBookError('');
      setIsLoadingPublicBook(false);
      setActiveSeconds(0);

      sessionStartedAtRef.current = Date.now();
      lastActivityTimeRef.current = Date.now();
      sessionFinishedRef.current = false;

      if (bookId.startsWith('pg:')) {
        setIsLoadingPublicBook(true);

        try {
          
          const foundBook = await publicBooksService.getGutenbergBookById(
            bookId.replace(/^pg:/, ''),
          );


          if (!foundBook) {
            throw new Error('Buku Project Gutenberg tidak ditemukan.');
          }

          const text = await publicBooksService.getFullText(foundBook);

          
if (!cancelled) {
  
const cleanText = text
  .replace(/^\uFEFF/, '')
  .replace(/\r\n/g, '\n')
  .replace(
    /\*\*\* START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i,
    ''
  )
  .replace(
    /\*\*\* END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[\s\S]*$/i,
    ''
  )
  .trim();

const paragraphs = cleanText
  .split(/\n\s*\n+/)
  .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
  .filter(Boolean);


  const chapters: BookChapter[] = [];
  let currentTitle = 'Awal Cerita';
  let currentParagraphs: string[] = [];

  const saveChapter = () => {
    if (currentParagraphs.length === 0) return;

    chapters.push({
      id: `pg84-ch${chapters.length + 1}`,
      chapterNumber: chapters.length + 1,
      title: currentTitle,
      estimatedMinutes: Math.max(
        1,
        Math.ceil(
          currentParagraphs.join(' ').split(/\s+/).length / 200
        )
      ),
      pageStart: chapters.length * 20 + 1,
      pageEnd: (chapters.length + 1) * 20,
      previewAllowed: true,
      content: currentParagraphs,
    });

    currentParagraphs = [];
  };

  
for (const paragraph of paragraphs) {
  const titleMatch = paragraph.match(
    /^(chapter\s+[ivxlcdm\d]+|letter\s+\d+|volume\s+[ivxlcdm\d]+)\s*$/i
  );

  if (titleMatch) {
    saveChapter();
    currentTitle = titleMatch[0];
  } else {
    currentParagraphs.push(paragraph);
  }
}

saveChapter();


  const readerBook: Book = {
    id: foundBook.id,
    title: foundBook.title,
    author: foundBook.author,
    publisher: 'Project Gutenberg',
    year: 1818,
    language: 'English',
    description: 'Novel klasik Mary Shelley.',
    synopsis:
      'Victor Frankenstein menciptakan makhluk hidup dan menghadapi konsekuensi dari ciptaannya.',
    category: 'Sastra Klasik',
    tags: ['Klasik', 'Gotik', 'Fiksi'],
    coverImage: '',
    availableFormats: ['Teks Digital'],
    digitalAccessStatus: 'gratis',
    accessStatusLabel: 'Gratis Dibaca',
    verifiedSource: 'Project Gutenberg',
    rightsInfo: 'Teks bersumber dari Project Gutenberg.',
    pageCount: Math.max(1, chapters.length * 20),
    rating: 4.5,
    chapters,
  };

  setBook(readerBook);
  setCurrentChapterIndex(0);
  setCurrentPage(1);
  setStartSessionPage(1);
  setTotalPages(readerBook.pageCount);
}

        } catch {
          if (!cancelled) {
            setPublicBookError(
              'Teks buku gagal dimuat. Silakan kembali ke Library dan coba lagi.',
            );
          }
        } finally {
          if (!cancelled) setIsLoadingPublicBook(false);
        }

        return;
      }

      const b = dataService.getBookById(bookId);
      if (cancelled) return;

      setBook(b);

      if (b) {
        const savedProg = dataService.getProgress(b.id);

        if (savedProg) {
          setCurrentPage(savedProg.lastSavedPage);
          setStartSessionPage(savedProg.lastSavedPage);
          setIsBookmarked(
            savedProg.savedBookmarks.includes(savedProg.lastSavedPage),
          );

          const chIdx = b.chapters.findIndex(
            (c) => c.id === savedProg.lastSavedChapterId,
          );
          if (chIdx !== -1) setCurrentChapterIndex(chIdx);
        } else {
          setCurrentChapterIndex(0);
          setCurrentPage(b.chapters[0]?.pageStart || 1);
          setStartSessionPage(b.chapters[0]?.pageStart || 1);
          setIsBookmarked(false);
        }

        setTotalPages(b.previewPagesCount || b.pageCount);
      }
    };

    void loadBook();

    return () => {
      cancelled = true;
    };
  }, [bookId]);

  // Idle timer & Active time counting
  useEffect(() => {
    const handleUserInteraction = () => {
      lastActivityTimeRef.current = Date.now();
      if (isIdle) {
        setIsIdle(false);
      }
    };

    window.addEventListener('scroll', handleUserInteraction, { passive: true });
    window.addEventListener('mousemove', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction, { passive: true });

    const interval = setInterval(() => {
      const timeSinceLastActivity = Date.now() - lastActivityTimeRef.current;
      const IDLE_THRESHOLD = 60 * 1000; // 60 seconds of inactivity triggers idle pause

      if (timeSinceLastActivity > IDLE_THRESHOLD) {
        setIsIdle(true);
      } else if (!isPaused) {
        setActiveSeconds((prev) => {
          const next = prev + 1;

          if (next % 10 === 0) {
            console.log('Timer aktif:', next, 'detik', {
              isPaused,
              isIdle,
              timeSinceLastActivity:
                Date.now() - lastActivityTimeRef.current,
            });
          }

          return next;
      });
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('scroll', handleUserInteraction);
      window.removeEventListener('mousemove', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
    };
  }, [isPaused, isIdle]);
    
  useEffect(() => {
    if (!book) return;

    const completedSeconds =
      dataService.getTotalReadingSecondsForBook(book.id);

    const currentSessionSeconds =
      isPaused || isIdle ? 0 : activeSeconds;

    const totalBookMinutes = Math.floor(
      (completedSeconds + currentSessionSeconds) / 60,
    );
    
    console.log('Sinkronisasi Reading Room:', {
      activeSeconds,
      completedSeconds,
      totalBookMinutes,
      isPaused,
      isIdle,
    });

    dataService.syncReaderActivity(
      book.id,
      totalBookMinutes,
      !isPaused && !isIdle,
    );
  }, [book, activeSeconds, isPaused, isIdle]);

  // Auto-save progress periodically and on unmount
  useEffect(() => {
    if (!book) return;

    const currentCh = book.chapters[currentChapterIndex];
    if (!currentCh) return;

    const autoSave = () => {
      const percentage = Math.round((currentPage / totalPages) * 100);
      dataService.saveProgress({
        userId: 'user_amanda_s',
        bookId: book.id,
        lastSavedChapterId: currentCh.id,
        lastSavedPage: currentPage,
        totalPagesInFormat: totalPages,
        percentage,
        lastUpdated: new Date().toISOString(),
        savedBookmarks: isBookmarked ? [currentPage] : [],
        progressSharingPreference: dataService.getProgress(book.id)?.progressSharingPreference ?? false,
        status: percentage >= 100 ? 'completed' : 'reading',
      });
    };

    const saveTimer = setInterval(autoSave, 15000); // every 15s
    return () => {
      clearInterval(saveTimer);
      autoSave();
    };
  }, [book, currentChapterIndex, currentPage, totalPages, isBookmarked]);

  
  // Public book loading and reading view
  if (isLoadingPublicBook) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-center">
        <div>
          <h2 className="text-xl font-headline font-semibold text-primary mb-2">
            Memuat Teks Buku...
          </h2>
          <p className="text-sm text-secondary">
            Mengambil teks dari Project Gutenberg.
          </p>
        </div>
      </div>
    );
  }

  if (publicBookError) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-center">
        <div className="max-w-md">
          <h2 className="text-xl font-headline font-semibold text-primary mb-2">
            Buku Belum Bisa Dibuka
          </h2>
          <p className="text-sm text-secondary mb-4">
            {publicBookError}
          </p>
          <button
            onClick={() => onNavigate('/library')}
            className="text-xs text-primary underline font-semibold"
          >
            Kembali ke Library
          </button>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-center">
        <div>
          <h2 className="text-xl font-headline font-semibold text-primary mb-2">Memuat Bacaan...</h2>
          <button
            onClick={() => onNavigate('/library')}
            className="text-xs text-primary underline font-semibold"
          >
            Kembali ke Library
          </button>
        </div>
      </div>
    );
  }

  const currentChapter: BookChapter = book.chapters[currentChapterIndex] || book.chapters[0] || {
    id: 'default',
    chapterNumber: 1,
    title: 'Bab 1',
    estimatedMinutes: 5,
    pageStart: 1,
    pageEnd: 18,
    previewAllowed: true,
    content: ['Teks bacaan sedang disiapkan...'],
  };

  const activeMinutes = Math.floor(activeSeconds / 60);
  
const paragraphsPerPage = 5;

const pageInChapter = Math.max(
  0,
  currentPage - currentChapter.pageStart
);

const pageCountInChapter = Math.max(
  1,
  Math.ceil(currentChapter.content.length / paragraphsPerPage)
);

const safePageInChapter = Math.min(
  pageInChapter,
  pageCountInChapter - 1
);

const visibleParagraphs = currentChapter.content.slice(
  safePageInChapter * paragraphsPerPage,
  (safePageInChapter + 1) * paragraphsPerPage
);

  const progressPercent = Math.min(100, Math.round((currentPage / totalPages) * 100));

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const nextP = currentPage + 1;
      setCurrentPage(nextP);
      onShowToast(`Posisi membaca diperbarui ke Halaman ${nextP}`);
    } else {
      setIsSummaryModalOpen(true);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      const prevP = currentPage - 1;
      setCurrentPage(prevP);
      onShowToast(`Kembali ke Halaman ${prevP}`);
    }
  };

  const handleNextChapter = () => {
    if (currentChapterIndex < book.chapters.length - 1) {
      const nextIdx = currentChapterIndex + 1;
      const nextCh = book.chapters[nextIdx];
      if (nextCh.previewAllowed) {
        setCurrentChapterIndex(nextIdx);
        setCurrentPage(nextCh.pageStart);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        onShowToast(`Membuka ${nextCh.title}`);
      } else {
        onShowToast('Bab selanjutnya berada di luar batas pratinjau resmi.');
        setIsSummaryModalOpen(true);
      }
    } else {
      setIsSummaryModalOpen(true);
    }
  };

  const handleFinishSession = () => {
    if (!book || sessionFinishedRef.current) return;
    sessionFinishedRef.current = true;
    const endedAt = Date.now();
    const durationSeconds = Math.max(0, Math.floor(activeSeconds));
    const durationMinutes = Math.round(durationSeconds / 60);
    dataService.recordSession({
      userId: dataService.getProgress(book.id)?.userId || 'user_amanda_s',
      bookId: book.id,
      bookTitle: book.title,
      author: book.author,
      coverImage: book.coverImage,
      startTime: new Date(sessionStartedAtRef.current).toISOString(),
      endTime: new Date(endedAt).toISOString(),
      durationMinutes,
      durationSeconds,
      startPage: startSessionPage,
      endPage: currentPage,
      chapterTitle: currentChapter.title,
      sessionStatus: 'completed',
      syncStatus: 'synced',
      type: 'digital',
      reflectionNote: reflectionText.trim() || undefined,
    });
        
    const totalSeconds =
      dataService.getTotalReadingSecondsForBook(book.id);

    const totalBookMinutes = Math.floor(totalSeconds / 60);

    dataService.syncReaderActivity(
      book.id,
      totalBookMinutes,
      false,
    );

    onShowToast(`Sesi membaca ${durationMinutes} menit berhasil diselesaikan dan dicatat ke Tracker!`);
    setIsSummaryModalOpen(false);
    onNavigate('/home');
  };

  // Font sizing styles
  const getProseSizeClass = () => {
    if (fontSizeLevel === -1) return 'text-[18px] leading-[30px]';
    if (fontSizeLevel === 1) return 'text-[23px] leading-[38px]';
    return 'text-[20px] leading-[34px]';
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col font-body selection:bg-secondary-container selection:text-primary">
      {/* ================= TOP TOOLBAR ================= */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant/30 transition-all duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Back Action */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate(`/books/${book.id}`)}
              className="group flex items-center gap-2 px-3 py-2 rounded-xl text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors duration-150 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] group-hover:-translate-x-0.5 transition-transform">
                arrow_back
              </span>
              <span className="text-xs font-semibold hidden sm:inline">Kembali ke Detail Buku</span>
              <span className="text-xs font-semibold sm:hidden">Detail</span>
            </button>
          </div>

          {/* Center: Book & Chapter Metadata */}
          <div className="flex flex-col items-center text-center max-w-md truncate px-2">
            <div className="flex items-center gap-2">
              <h1 className="font-headline text-lg sm:text-xl text-primary font-medium tracking-tight truncate">
                {book.title}
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-tertiary-fixed text-on-tertiary-fixed border border-tertiary/10">
                {book.accessStatusLabel}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant truncate">
              {book.author} • <span className="text-primary font-medium">{currentChapter.title}</span>
            </p>
          </div>

          {/* Right: Reader Controls & Session Indicator */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Session Indicator Pill (Active / Paused / Idle) */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-on-surface border transition-colors ${
                isPaused || isIdle
                  ? 'bg-tertiary-fixed/40 border-tertiary/30'
                  : 'bg-surface-container border-outline-variant/30'
              }`}
            >
              <span className="relative flex h-2 w-2">
                {!isPaused && !isIdle ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary"></span>
                )}
              </span>

              <span
                className={`text-xs font-semibold ${
                  isPaused || isIdle ? 'text-tertiary' : 'text-primary'
                }`}
              >
                {isPaused
                  ? `Sesi Dijeda: ${activeMinutes} mnt`
                  : isIdle
                  ? `Mode Hening (Idle)`
                  : `Sesi Aktif: ${activeMinutes} mnt`}
              </span>

              <button
                onClick={() => setIsPaused(!isPaused)}
                aria-label="Jeda atau Lanjutkan Sesi"
                className="text-on-surface-variant hover:text-primary p-0.5 rounded transition-colors flex items-center justify-center cursor-pointer"
                title={isPaused ? 'Lanjutkan Sesi' : 'Jeda Sesi'}
              >
                <span className="material-symbols-outlined text-[17px]">
                  {isPaused ? 'play_arrow' : 'pause'}
                </span>
              </button>
            </div>

            {/* Font Size Controls */}
            <div
              aria-label="Pengaturan Ukuran Huruf"
              className="hidden md:flex items-center bg-surface-container rounded-xl p-1 gap-1 border border-outline-variant/30"
              role="group"
            >
              <button
                onClick={() => setFontSizeLevel(-1)}
                className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  fontSizeLevel === -1
                    ? 'bg-surface text-primary shadow-xs font-bold'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface'
                }`}
                title="Kecilkan Teks (A-)"
              >
                A-
              </button>
              <button
                onClick={() => setFontSizeLevel(0)}
                className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs transition-colors cursor-pointer ${
                  fontSizeLevel === 0
                    ? 'bg-surface text-primary shadow-xs font-bold'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface'
                }`}
                title="Ukuran Standar (A)"
              >
                A
              </button>
              <button
                onClick={() => setFontSizeLevel(1)}
                className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  fontSizeLevel === 1
                    ? 'bg-surface text-primary shadow-xs font-bold'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface'
                }`}
                title="Besarkan Teks (A+)"
              >
                A+
              </button>
            </div>

            {/* Bookmark Toggle Button */}
            <button
              onClick={() => {
                const nextState = !isBookmarked;
                setIsBookmarked(nextState);
                onShowToast(
                  nextState
                    ? `Halaman ${currentPage} ditandai sebagai Tanda Buku.`
                    : 'Tanda buku dihapus.'
                );
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                isBookmarked
                  ? 'border-tertiary/40 bg-surface-container text-tertiary'
                  : 'border-outline-variant/40 bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
              title="Tandai Halaman Ini"
            >
              <span
                className={`material-symbols-outlined text-[19px] ${
                  isBookmarked ? 'material-symbols-fill text-tertiary' : ''
                }`}
              >
                bookmark
              </span>
              <span className="text-xs hidden xl:inline font-medium">
                {isBookmarked ? 'Tersimpan di Halaman Ini' : 'Tandai Halaman'}
              </span>
            </button>

            {/* Reading Room Quick Portal Button */}
            <button
              onClick={() => onNavigate('/rooms/room-1')}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-secondary/25 hover:border-secondary/50 bg-surface-container hover:bg-surface-container-high text-primary text-xs font-semibold transition-all active:scale-95 cursor-pointer"
              title="Buka Reading Room Terkait"
            >
              <span className="material-symbols-outlined text-[18px]">forum</span>
              <span>Reading Room Terkait</span>
              <span className="w-2 h-2 rounded-full bg-secondary"></span>
            </button>
          </div>
        </div>

        {/* Sub-header Status Notice Banner */}
        <div className="bg-surface-container-low/70 border-t border-outline-variant/20 px-4 py-1.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-xs text-on-surface-variant gap-2 px-2">
            <div className="flex items-center gap-1.5 text-primary font-medium">
              <span className="material-symbols-outlined text-[15px] text-secondary">
                cloud_done
              </span>
              <span>
                Tersimpan otomatis di {currentChapter.title}, Hal. {currentPage}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-on-surface-variant">
                Posisi halaman tercatat otomatis tanpa harus menyelesaikan sesi secara manual.
              </span>
              {(isPaused || isIdle) && (
                <span className="inline-flex text-tertiary font-medium items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">info</span>
                  Waktu aktif tidak bertambah saat jeda
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ================= CENTRAL READING SANCTUARY AREA ================= */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12 pb-44">
        {/* Paper Sheet Container */}
        <article className="bg-surface-container-lowest rounded-2xl p-6 sm:p-12 md:p-16 shadow-[0_4px_24px_-2px_rgba(31,65,45,0.06)] border border-outline-variant/30 transition-all duration-300">
          {/* Top Chapter Editorial Header */}
          <header className="mb-10 text-center border-b border-outline-variant/20 pb-8">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="h-px w-8 bg-outline-variant/50"></span>
              <span className="text-xs font-semibold text-secondary tracking-widest uppercase">
                {currentChapter.partTitle || 'Bagian I • Dasar Stoisisme'}
              </span>
              <span className="h-px w-8 bg-outline-variant/50"></span>
            </div>
            <h2 className="font-headline text-3xl sm:text-4xl text-primary tracking-tight font-normal max-w-2xl mx-auto leading-tight">
              {currentChapter.title}
            </h2>
            {currentChapter.subtitle && (
              <p className="font-headline text-lg sm:text-xl text-on-surface-variant mt-2 italic font-light">
                ({currentChapter.subtitle})
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-on-surface-variant text-xs">
              <span className="flex items-center gap-1 text-primary font-medium">
                <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                Estimasi Waktu Baca Bab: ~{currentChapter.estimatedMinutes} mnt
              </span>
              <span className="text-outline-variant">•</span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">visibility</span>
                Mode Tenang RumaBaca
              </span>
              <span className="text-outline-variant">•</span>
              <span className="flex items-center gap-1 text-secondary">
                <span className="material-symbols-outlined text-[16px]">bookmark</span>
                Halaman {currentPage} dari {totalPages}
              </span>
            </div>
          </header>

          {/* Editorial Body Prose */}
          <div
            className={`space-y-6 text-on-surface font-reading text-justify md:text-left selection:bg-secondary-container ${getProseSizeClass()}`}
          >
            {visibleParagraphs.map((paragraph, pIdx) => {
  if (pIdx === 0) {
    return (
      <p key={pIdx} className="prose-reading">
        {paragraph}
      </p>
    );
  }

  return <p key={pIdx}>{paragraph}</p>;
})}

            {/* Pull Quote Accent Ribbon */}
            {currentChapter.pullQuote && (
              <aside className="my-8 pl-6 py-4 pr-6 bg-surface-container-low rounded-xl border-l-4 border-tertiary shadow-xs">
                <p className="font-headline text-lg sm:text-xl text-primary italic leading-relaxed">
                  "{currentChapter.pullQuote.text}"
                </p>
                <p className="mt-2 text-xs text-on-surface-variant font-semibold">
                  — {currentChapter.pullQuote.author},{' '}
                  <span className="font-normal italic">{currentChapter.pullQuote.source}</span>
                </p>
              </aside>
            )}

            {/* Callout Box */}
            {currentChapter.callout && (
              <div className="my-6 p-5 rounded-xl bg-surface-container border border-outline-variant/30 flex items-start gap-4">
                <span className="material-symbols-outlined text-primary text-[24px] mt-0.5 flex-shrink-0">
                  spa
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-primary">
                    {currentChapter.callout.title}
                  </h4>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    {currentChapter.callout.text}
                  </p>
                </div>
              </div>
            )}

            {/* Preview Boundary Callout Card */}
            <div className="mt-12 pt-8 border-t border-outline-variant/30 text-center space-y-4 bg-surface-container-low/50 rounded-2xl p-6 sm:p-8 border">
              <div className="inline-flex p-3 rounded-full bg-secondary-container text-primary">
                <span className="material-symbols-outlined text-[28px]">bookmark_added</span>
              </div>
              <h3 className="font-headline text-xl text-primary font-medium">
                {currentChapterIndex < book.chapters.length - 1 &&
                book.chapters[currentChapterIndex + 1].previewAllowed
                  ? `Batas Akhir Pratinjau ${currentChapter.title}`
                  : 'Batas Akhir Pratinjau Resmi (Bab 1–3)'}
              </h3>
              <p className="text-sm text-on-surface-variant max-w-xl mx-auto leading-relaxed">
                Anda telah menyelesaikan pratinjau {currentChapter.title} (Hal.{' '}
                {currentChapter.pageStart}–{currentChapter.pageEnd}). Anda dapat melanjutkan ke bab
                pratinjau berikutnya, atau memperbarui catatan posisi membaca pada buku fisik Anda di
                perpustakaan pribadi RumaBaca tanpa terputus.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setIsSummaryModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-all active:scale-95 shadow-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Selesaikan Sesi Membaca</span>
                </button>

                {currentChapterIndex < book.chapters.length - 1 &&
                book.chapters[currentChapterIndex + 1].previewAllowed ? (
                  <button
                    onClick={handleNextChapter}
                    className="px-5 py-2.5 rounded-xl border border-secondary/40 text-primary text-xs font-semibold hover:bg-surface-container transition-all active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>
                      Lanjut ke Bab {book.chapters[currentChapterIndex + 1].chapterNumber} (Pratinjau)
                    </span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </article>
      </main>

      {/* ================= BOTTOM NAVIGATION & PROGRESS DOCK ================= */}
      <aside className="fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-lg border-t border-outline-variant/30 shadow-[0_-4px_24px_-2px_rgba(31,65,45,0.08)] py-3 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Progress Info & Bar */}
          <div className="w-full md:w-1/2 flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">menu_book</span>
                Hal. {currentPage} dari {totalPages} ({book.accessStatusLabel})
              </span>
              <span className="text-secondary font-medium">{progressPercent}% selesai</span>
            </div>
            {/* Progress Track */}
            <div className="relative w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px] text-outline">verified</span>
              Posisi baca terakhir disimpan. Bukan verifikasi pembacaan kata demi kata.
            </p>
          </div>

          {/* Navigation Buttons & Primary Selesaikan Sesi Trigger */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-2.5">
            <button
              onClick={handlePrevPage}
              disabled={currentPage <= 1}
              className="flex items-center gap-1 px-3 py-2 rounded-xl text-primary border border-secondary/30 hover:bg-surface-container text-xs font-semibold transition-all active:scale-95 disabled:opacity-40 cursor-pointer"
              title="Ke halaman sebelumnya"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>
            <button
              onClick={handleNextPage}
              disabled={currentPage >= totalPages}
              className="flex items-center gap-1 px-3 py-2 rounded-xl text-primary border border-secondary/30 hover:bg-surface-container text-xs font-semibold transition-all active:scale-95 disabled:opacity-40 cursor-pointer"
              title="Ke halaman selanjutnya"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button
              onClick={() => setIsSummaryModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>Selesaikan Sesi</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ================= END-OF-SESSION COMPLETION MODAL / SUMMARY ================= */}
      {isSummaryModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs transition-opacity duration-300"
        >
          <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl p-6 sm:p-8 shadow-2xl border border-outline-variant/30 max-h-[92vh] overflow-y-auto custom-scroll">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-outline-variant/20">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-surface-container-low flex items-center justify-center text-primary border border-secondary/20">
                  <span className="material-symbols-outlined text-[26px] material-symbols-fill">
                    spa
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-headline font-semibold text-primary">
                    Ringkasan Sesi Membaca 🌿
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Sesi reflektif tersimpan ke suaka bacaan pribadi Anda.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSummaryModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface p-1.5 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
                aria-label="Tutup ringkasan"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Book Pill */}
            <div className="mt-4 p-3 rounded-xl bg-surface-container flex items-center gap-3">
              <div className="w-9 h-12 bg-primary-container rounded flex-shrink-0 flex items-center justify-center text-on-primary shadow-xs">
                <span className="material-symbols-outlined text-[18px]">auto_stories</span>
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-primary truncate">{book.title}</p>
                <p className="text-xs text-on-surface-variant truncate">
                  {book.author} • {currentChapter.title}
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="text-xs text-secondary uppercase font-semibold">
                  Durasi Sesi Aktif
                </span>
                <p className="text-2xl font-headline text-primary font-bold mt-1">
                  {activeMinutes} Menit
                </p>
                <span className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
                  <span className="material-symbols-outlined text-[14px] text-tertiary">bolt</span>{' '}
                  Sesi fokus tercatat
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="text-xs text-secondary uppercase font-semibold">
                  Perubahan Halaman
                </span>
                <p className="text-2xl font-headline text-primary font-bold mt-1">
                  Hal. {startSessionPage} → {currentPage}
                </p>
                <span className="text-xs text-primary flex items-center gap-1 mt-0.5 font-medium">
                  <span className="material-symbols-outlined text-[14px] text-secondary">
                    trending_up
                  </span>{' '}
                  +{Math.max(1, currentPage - startSessionPage)} halaman dibuka
                </span>
              </div>
            </div>

            {/* Reassurance Banner */}
            <div className="mt-3.5 p-3 rounded-xl bg-surface-bright border border-secondary/30 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5 flex-shrink-0">
                cloud_done
              </span>
              <p className="text-xs text-on-surface leading-relaxed">
                <strong>Progres telah tersimpan otomatis ke akun Anda.</strong> Catatan posisi baca
                dihitung dari halaman terakhir yang dibuka.
              </p>
            </div>

            {/* Quick Reflection Note */}
            <div className="mt-4">
              <label
                className="block text-xs font-semibold text-on-surface mb-1"
                htmlFor="reflectionInput"
              >
                Refleksi Singkat dari {currentChapter.title}
              </label>
              <textarea
                id="reflectionInput"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Tuliskan renungan atau intisari yang didapat hari ini (opsional)..."
                rows={2}
                className="w-full rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-3 text-xs text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all resize-none"
              />
            </div>

            {/* Dual Actions */}
            <div className="mt-5 flex flex-col sm:flex-row items-center gap-2.5">
              <button
                onClick={handleFinishSession}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-all active:scale-95 text-center shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Simpan & Selesai</span>
              </button>
              <button
                onClick={() => {
                  handleFinishSession();
                  onNavigate('/rooms/room-1');
                }}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl border border-secondary/30 text-primary text-xs font-semibold hover:bg-surface-container transition-all active:scale-95 text-center flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Buka Reading Room</span>
                <span className="material-symbols-outlined text-[18px]">forum</span>
              </button>
            </div>

            <div className="mt-3 text-center">
              <button
                onClick={() => setIsSummaryModalOpen(false)}
                className="text-on-surface-variant hover:text-primary text-xs transition-colors cursor-pointer"
              >
                Kembali Membaca Halaman Ini
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
