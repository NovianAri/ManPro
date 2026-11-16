import React, { useState, useEffect } from 'react';
import { dataService, INDEPENDENT_WORK_TAG } from '../services/dataService';
import { publicBooksService, type PublicBook } from '../services/publicBooksService';
import { Book } from '../types';


interface LibraryProps {
  initialSearchQuery?: string;
  onNavigate: (path: string) => void;
  onOpenPhysicalLog: (bookId?: string, bookTitle?: string) => void;
  onShowToast: (message: string) => void;
}

export const Library: React.FC<LibraryProps> = ({
  initialSearchQuery = '',
  onNavigate,
  onOpenPhysicalLog,
  onShowToast,
}) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua Buku');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  
  const [publicBooks, setPublicBooks] = useState<PublicBook[]>([]);
  const [isSearchingPublic, setIsSearchingPublic] = useState(false);
  const [publicSearchError, setPublicSearchError] = useState('');

  const [sortBy, setSortBy] = useState<'terbaru' | 'az' | 'populer'>('terbaru');
  const [isTestEmpty, setIsTestEmpty] = useState<boolean>(false);
  const [hasLoadedMore, setHasLoadedMore] = useState<boolean>(false);

  useEffect(() => {
    setBooks(dataService.getBooks());
  }, []);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    const query = searchQuery.trim();
    let cancelled = false;

    if (query.length < 2) {
      setPublicBooks([]);
      setPublicSearchError('');
      setIsSearchingPublic(false);
      return;
    }

    const searchPublicBooks = async () => {
      setIsSearchingPublic(true);
      setPublicSearchError('');

      try {
        const results = await publicBooksService.search(query);

        if (!cancelled) {
          setPublicBooks(results);
        }
      } catch {
        if (!cancelled) {
          setPublicSearchError(
            'Buku publik belum dapat dimuat. Coba lagi nanti.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsSearchingPublic(false);
        }
      }
    };

    void searchPublicBooks();

    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const handleBookmarkToggle = (bookId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = dataService.toggleBookmark(bookId);
    setBooks(dataService.getBooks());
    onShowToast(
      newState ? 'Buku telah disimpan ke Rak Koleksi.' : 'Buku dihapus dari Rak Koleksi.'
    );
  };

  const filteredBooks = books.filter((b) => {
    if (isTestEmpty) return false;

    // Category filter
    if (selectedCategory === 'Fiksi' && b.category !== 'Fiksi' && b.category !== 'Sastra Klasik')
      return false;
    if (selectedCategory === 'Pengembangan Diri' && b.category !== 'Pengembangan Diri')
      return false;
    if (selectedCategory === 'Filsafat' && b.category !== 'Filsafat') return false;
    if (selectedCategory === 'Sejarah' && b.category !== 'Sejarah') return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = b.title.toLowerCase().includes(q);
      const matchAuthor = b.author.toLowerCase().includes(q);
      const matchTag = b.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchAuthor && !matchTag) return false;
    }

    return true;
  });

  // Sorting
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === 'az') return a.title.localeCompare(b.title);
    if (sortBy === 'populer') return b.rating - a.rating;
    return (b.year || 2020) - (a.year || 2020);
  });

  const displayedBooks = hasLoadedMore ? sortedBooks : sortedBooks.slice(0, 8);
  const independentWorks = sortedBooks.filter((book) =>
    book.tags.includes(INDEPENDENT_WORK_TAG),
  );
  const hasIndependentWorks = books.some((book) =>
    book.tags.includes(INDEPENDENT_WORK_TAG),
  );

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 flex-1 pb-16">
      {/* Header Section: Page Title & Subtitle */}
      <section className="mb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-outline-variant/30">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container/50 text-secondary text-xs font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">local_library</span>
              <span>Koleksi Terbuka</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-headline font-normal text-primary tracking-tight">
              Book Library
            </h1>
            <p className="text-sm font-sans text-secondary mt-1">
              Temukan bacaan yang cocok untukmu.
            </p>
          </div>

          {/* Total Count Display */}
          <div className="text-xs text-outline flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-primary-container"></span>
            <span>
              Menampilkan {displayedBooks.length} dari {books.length} buku terkurasi
            </span>
          </div>
        </div>

        {/* Filter Controls & Category Chips */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Chips Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scroll">
            {['Semua Buku', 'Fiksi', 'Pengembangan Diri', 'Filsafat', 'Sejarah'].map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setIsTestEmpty(false);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat && !isTestEmpty
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-[#FFFCF7] border border-outline-variant/50 text-on-surface-variant hover:border-primary/40 hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Control Dropdown */}
          <div className="flex items-center gap-2 self-end lg:self-auto shrink-0">
            <label className="text-xs text-outline hidden sm:inline">Urutkan:</label>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-[#FFFCF7] border border-outline-variant/50 rounded-xl pl-3 pr-8 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="terbaru">Terbaru</option>
                <option value="az">Judul A–Z</option>
                <option value="populer">Paling Banyak Dibaca</option>
              </select>
              <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-base">
                unfold_more
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Helper / Search Guidance Banner */}
      <div className="mb-6 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between text-xs text-secondary">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-lg">lightbulb</span>
          <span>
            {searchQuery
              ? `Hasil pencarian untuk "${searchQuery}"`
              : 'Mencari buku tertentu? Ketik nama penulis atau judul di atas.'}
          </span>
        </div>
        <button
          onClick={() => setIsTestEmpty(!isTestEmpty)}
          className="text-xs text-primary underline underline-offset-4 hover:text-primary-container shrink-0 cursor-pointer font-medium"
        >
          {isTestEmpty ? 'Kembalikan Koleksi' : 'Uji Tampilan Kosong'}
        </button>
      </div>

      {/* Empty State Container */}
      {displayedBooks.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FFFCF7] border border-outline-variant/30 mb-8">
          <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center mx-auto mb-4 text-secondary">
            <span className="material-symbols-outlined text-2xl">search_off</span>
          </div>
          <h3 className="text-xl font-headline text-primary mb-2">
            Tidak ada buku yang cocok dengan pencarian Anda
          </h3>
          <p className="text-sm font-sans text-secondary max-w-md mx-auto mb-6 leading-relaxed">
            Coba gunakan kata kunci lain seperti judul klasik, nama penulis, atau kembalikan pilihan
            ke semua kategori untuk menjelajah kembali koleksi suaka kami.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Semua Buku');
                setIsTestEmpty(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-all cursor-pointer shadow-xs"
            >
              Kembalikan Semua Koleksi
            </button>
          </div>
        </div>
      ) : (
        /* Responsive Grid of Book Cards */
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {displayedBooks.map((book) => {
            const isGratis = book.digitalAccessStatus === 'gratis';
            const isPratinjau = book.digitalAccessStatus === 'pratinjau';

            return (
              <article
                key={book.id}
                onClick={() => onNavigate(`/books/${book.id}`)}
                className="bg-[#FFFCF7] border border-[rgba(54,88,67,0.08)] rounded-2xl p-3 sm:p-4 flex flex-col justify-between transition-all duration-200 group cursor-pointer hover:shadow-md hover:border-[rgba(54,88,67,0.2)]"
              >
                <div>
                  <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-surface-container-high mb-3.5 shadow-xs group-hover:shadow-sm">
                    <img
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      src={book.coverImage}
                      alt={book.title}
                    />

                    {/* Status Badge on top left of cover */}
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-xs shadow-xs border ${
                        isGratis
                          ? 'bg-[#FFFCF7]/95 text-primary border-primary/20'
                          : isPratinjau
                          ? 'bg-[#FFFCF7]/95 text-tertiary-container border-tertiary-container/30'
                          : 'bg-[#FFFCF7]/95 text-secondary border-outline-variant/30'
                      }`}
                    >
                      {book.accessStatusLabel.split('(')[0].trim()}
                    </span>

                    {/* Bookmark icon on top right */}
                    <button
                      onClick={(e) => handleBookmarkToggle(book.id, e)}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFCF7]/95 shadow-xs flex items-center justify-center hover:scale-110 transition-transform cursor-pointer ${
                        book.isBookmarked ? 'text-tertiary-container' : 'text-outline hover:text-primary'
                      }`}
                      title="Simpan Buku"
                    >
                      <span
                        className={`material-symbols-outlined text-lg ${
                          book.isBookmarked ? 'material-symbols-fill' : ''
                        }`}
                      >
                        bookmark
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary-container/50 text-secondary">
                      {book.category}
                    </span>
                    {book.tags.includes(INDEPENDENT_WORK_TAG) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-tertiary-fixed/60 text-tertiary-container">
                        <span className="material-symbols-outlined text-xs">auto_stories</span>
                        Karya Independen
                      </span>
                    )}
                  </div>

                  <h3 className="font-headline font-semibold text-on-surface line-clamp-1 group-hover:text-primary transition-colors text-base">
                    {book.title}
                  </h3>
                  <p className="text-xs text-secondary mt-0.5">{book.author}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                  <span className="text-[11px] text-outline flex items-center gap-1 font-medium">
                    <span className="material-symbols-outlined text-sm">
                      {isGratis ? 'menu_book' : isPratinjau ? 'visibility' : 'book_online'}
                    </span>
                    {isGratis
                      ? 'Teks Lengkap'
                      : isPratinjau
                      ? 'Bab 1–3'
                      : 'Hanya Fisik'}
                  </span>

                  {isGratis ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(`/reader/${book.id}`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold transition-all cursor-pointer"
                    >
                      Mulai Baca
                    </button>
                  ) : isPratinjau ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(`/reader/${book.id}`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-primary-container/10 hover:bg-primary-container text-primary hover:text-on-primary text-xs font-semibold transition-all cursor-pointer"
                    >
                      Baca Pratinjau
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPhysicalLog(book.id, book.title);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-surface-container-high hover:bg-secondary-container text-primary text-xs font-semibold transition-all cursor-pointer"
                    >
                      Catat Fisik
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Secondary Action: Load More */}
      {!isTestEmpty && (
        <div className="mt-12 mb-8 text-center">
          <button
            onClick={() => setHasLoadedMore(!hasLoadedMore)}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-xl border border-primary/30 text-primary hover:bg-primary/5 active:scale-95 transition-all text-xs font-bold shadow-xs cursor-pointer"
          >
            <span>{hasLoadedMore ? 'Tampilkan Lebih Sedikit' : 'Muat Semua Koleksi Lainnya'}</span>
            <span className="material-symbols-outlined text-base">
              {hasLoadedMore ? 'expand_less' : 'expand_more'}
            </span>
          </button>
          <p className="text-xs text-outline mt-2.5">
            Menampilkan {displayedBooks.length} dari {books.length} buku kurasi RumaBaca
          </p>
        </div>
      )}

      {/* Independent Works Catalog */}
      <section className="mt-12 mb-8">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-fixed/60 text-tertiary-container text-[11px] font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">auto_stories</span>
              <span>Terbitan komunitas</span>
            </div>
            <h2 className="text-2xl font-headline font-semibold text-primary">
              Karya Independen
            </h2>
            <p className="text-sm text-secondary mt-1">
              Temukan cerita dan gagasan dari penulis independen komunitas RumaBaca.
            </p>
          </div>
          {independentWorks.length > 0 && (
            <span className="text-xs text-secondary shrink-0">
              {independentWorks.length} karya
            </span>
          )}
        </div>

        {independentWorks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {independentWorks.map((book) => (
              <article
                key={book.id}
                onClick={() => onNavigate(`/books/${book.id}`)}
                className="bg-[#FFFCF7] border border-tertiary-container/25 rounded-2xl p-3 sm:p-4 flex flex-col justify-between transition-all duration-200 group cursor-pointer hover:shadow-md hover:border-tertiary-container/50"
              >
                <div>
                  <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-surface-container-high mb-3.5 shadow-xs">
                    {book.coverImage ? (
                      <img
                        src={book.coverImage}
                        alt={`Sampul ${book.title}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4 text-center text-sm text-secondary">
                        Sampul tidak tersedia
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-tertiary-container/30 bg-[#FFFCF7]/95 px-2.5 py-1 text-[11px] font-semibold text-tertiary-container shadow-xs">
                      <span className="material-symbols-outlined text-sm">auto_stories</span>
                      Karya Independen
                    </span>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary-container/50 text-secondary mb-1.5">
                    {book.category}
                  </span>
                  <h3 className="font-headline font-semibold text-on-surface line-clamp-2 group-hover:text-primary transition-colors text-base">
                    {book.title}
                  </h3>
                  <p className="text-xs text-secondary mt-0.5">{book.author}</p>
                  <p className="text-xs text-on-surface-variant mt-2 line-clamp-3">
                    {book.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onNavigate(`/reader/${book.id}`);
                  }}
                  className="mt-4 w-full px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition cursor-pointer"
                >
                  Baca karya
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-outline-variant/50 bg-surface-container-low p-8 text-center">
            <p className="text-sm font-semibold text-primary">
              {hasIndependentWorks
                ? 'Tidak ada karya independen yang sesuai dengan filter saat ini.'
                : 'Belum ada karya independen yang diterbitkan.'}
            </p>
            {!hasIndependentWorks && (
              <p className="text-xs text-secondary mt-1">
                Karya komunitas yang telah diterbitkan akan tampil di sini.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Katalog Buku Publik */}
      <section className="mt-12 mb-8">
        <div className="mb-5">
          <h2 className="text-2xl font-headline font-semibold text-primary">
            Buku Publik
          </h2>
          <p className="text-sm text-secondary mt-1">
            Hasil pencarian dari Open Library dan Project Gutenberg.
          </p>
        </div>

        {isSearchingPublic && (
          <p className="text-sm text-secondary mb-4">
            Mencari buku publik...
          </p>
        )}

        {publicSearchError && (
          <p className="text-sm text-red-600 mb-4">
            {publicSearchError}
          </p>
        )}

        {!isSearchingPublic &&
          searchQuery.trim().length >= 2 &&
          publicBooks.length === 0 &&
          !publicSearchError && (
            <p className="text-sm text-secondary mb-4">
              Tidak ada hasil buku publik untuk kata kunci ini.
            </p>
          )}

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {publicBooks.map((book) => (
            <article
              key={book.id}
              className="bg-[#FFFCF7] border border-outline-variant/30 rounded-2xl p-3 sm:p-4"
            >
              <div className="w-full aspect-[2/3] rounded-xl overflow-hidden bg-surface-container-high mb-3">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={`Sampul ${book.title}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 text-center text-sm text-secondary">
                    Sampul tidak tersedia
                  </div>
                )}
              </div>

              <h3 className="font-semibold text-on-surface line-clamp-2">
                {book.title}
              </h3>
              <p className="text-xs text-secondary mt-1 line-clamp-2">
                {book.author}
              </p>
              <p className="text-xs text-outline mt-2">
                {book.source === 'gutenberg'
                  ? 'Project Gutenberg'
                  : 'Open Library'}
              </p>

              {book.source === 'gutenberg' && book.textUrl ? (
                <button
                  onClick={() =>
                    onNavigate(`/reader/${encodeURIComponent(book.id)}`)
                  }
                  className="mt-4 w-full px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold"
                >
                  Baca di RumaBaca
                </button>
              ) : (
                <a
                  href={book.readUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 block text-center px-3 py-2 rounded-xl border border-primary/30 text-primary text-xs font-semibold"
                >
                  Lihat Sumber Buku
                </a>
              )}
            </article>
          ))}
        </div>
</section>
    </div>
  );
};
