import React, { useState, useEffect } from 'react';
import { Landing } from './pages/Landing';
import { AuthPage } from './pages/AuthPage';
import { supabase } from './lib/supabase';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { TopHeader } from './components/TopHeader';
import { PhysicalLogModal } from './components/PhysicalLogModal';
import { CreateRoomModal } from './components/CreateRoomModal';

// Pages
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { BookDetail } from './pages/BookDetail';
import { Reader } from './pages/Reader';
import { Tracker } from './pages/Tracker';
import { RoomDiscovery } from './pages/RoomDiscovery';
import { RoomDetail } from './pages/RoomDetail';
import { Settings } from './pages/Settings';
import { Friends } from './pages/Friends';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return hash ? (hash.startsWith('/') ? hash : `/${hash}`) : '/home';
  });
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      setIsAuthenticated(!error && !!data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setIsAuthenticated(!!session);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Modals state
  const [isPhysicalLogOpen, setIsPhysicalLogOpen] = useState<boolean>(false);
  const [physicalLogBookId, setPhysicalLogBookId] = useState<string | undefined>(undefined);
  const [physicalLogBookTitle, setPhysicalLogBookTitle] = useState<string | undefined>(undefined);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState<boolean>(false);

  // Search query for library
  const [librarySearchQuery, setLibrarySearchQuery] = useState<string>('');

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      const path = hash ? (hash.startsWith('/') ? hash : `/${hash}`) : '/home';
      setCurrentPath(path);
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (path: string) => {
    // If query string present (e.g. /library?q=...)
    const [cleanPath, query] = path.split('?');
    if (query && query.startsWith('q=')) {
      setLibrarySearchQuery(decodeURIComponent(query.replace('q=', '')));
    }
    window.location.hash = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    setCurrentPath(cleanPath);
    window.scrollTo(0, 0);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const handleOpenPhysicalLog = (bookId?: string, bookTitle?: string) => {
    setPhysicalLogBookId(bookId);
    setPhysicalLogBookTitle(bookTitle);
    setIsPhysicalLogOpen(true);
  };

  // Route parser
  const renderCurrentView = () => {
    // Tunggu sampai status sesi Supabase diketahui.
    if (authLoading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface">
          <p className="text-on-surface-variant">
            Memeriksa sesi RumaBaca...
          </p>
        </div>
      );
    }

    // Halaman yang boleh dibuka tanpa login.
    const isPublicPath =
      currentPath === '/' ||
      currentPath === '/login' ||
      currentPath === '/signup';

    // Pengguna yang belum login hanya boleh melihat halaman publik.
    if (!isAuthenticated) {
      if (currentPath === '/login' || currentPath === '/signup') {
        return (
          <AuthPage
            mode={currentPath === '/signup' ? 'signup' : 'login'}
            onNavigate={navigateTo}
          />
        );
      }

      return <Landing onNavigate={navigateTo} />;
    }

    // Pengguna yang sudah login tidak perlu melihat halaman login lagi.
    if (isPublicPath) {
      return (
        <Home
          onNavigate={navigateTo}
          onOpenPhysicalLog={handleOpenPhysicalLog}
          onShowToast={showToast}
        />
      );
    }
    // 1. Reader: /reader/:bookId
    if (currentPath.startsWith('/reader/')) {
      const bookId = currentPath.replace('/reader/', '') || 'filosofi-teras';
      return (
        <Reader
          bookId={bookId}
          onNavigate={navigateTo}
          onShowToast={showToast}
        />
      );
    }

    // 2. Book Detail: /books/:bookId
    if (currentPath.startsWith('/books/')) {
      const bookId = currentPath.replace('/books/', '') || 'filosofi-teras';
      return (
        <BookDetail
          bookId={bookId}
          onNavigate={navigateTo}
          onOpenPhysicalLog={handleOpenPhysicalLog}
          onShowToast={showToast}
        />
      );
    }

    // 3. Room Detail: /rooms/:roomId
    if (currentPath.startsWith('/rooms/') && currentPath !== '/rooms') {
      const roomId = currentPath.replace('/rooms/', '');
      return (
        <RoomDetail
          roomId={roomId}
          onNavigate={navigateTo}
          onOpenPhysicalLog={handleOpenPhysicalLog}
          onShowToast={showToast}
        />
      );
    }

    // 4. Book Library: /library
    if (currentPath.startsWith('/library')) {
      return (
        <Library
          initialSearchQuery={librarySearchQuery}
          onNavigate={navigateTo}
          onOpenPhysicalLog={handleOpenPhysicalLog}
          onShowToast={showToast}
        />
      );
    }

    // 5. Reading Rooms Discovery: /rooms
    if (currentPath.startsWith('/rooms')) {
      return (
        <RoomDiscovery
          onNavigate={navigateTo}
          onOpenCreateRoom={() => setIsCreateRoomOpen(true)}
          onShowToast={showToast}
        />
      );
    }

    // 6. Reading Tracker: /tracker
    if (currentPath.startsWith('/tracker')) {
      return (
        <Tracker
          onNavigate={navigateTo}
          onOpenPhysicalLog={handleOpenPhysicalLog}
          onShowToast={showToast}
        />
      );
    }

    // 7. Friends: /friends
    if (currentPath === '/friends') {
      return <Friends onNavigate={navigateTo} onShowToast={showToast} />;
    }

    // 8. Settings: /settings or /pengaturan
    if (currentPath === '/settings' || currentPath === '/pengaturan') {
      return <Settings onNavigate={navigateTo} onShowToast={showToast} />;
    }

    // 9. Default: Home Dashboard (/ or /home or /beranda)
    return (
      <Home
        onNavigate={navigateTo}
        onOpenPhysicalLog={handleOpenPhysicalLog}
        onShowToast={showToast}
      />
    );
  };

  // If we are in Reader mode, suppress Global SideNav & BottomNav according to Semantic Shell Rule
  const isReaderMode = currentPath.startsWith('/reader/');

  const isPublicPage =
    !isAuthenticated &&
    (currentPath === '/' ||
      currentPath === '/home' ||
      currentPath === '/login' ||
      currentPath === '/signup');

 
  return (
    <div className="min-h-screen bg-surface text-on-surface antialiased">
      {isPublicPage ? (
        /* Halaman publik: tanpa sidebar dan top header */
        <main className="min-h-screen w-full">
          {renderCurrentView()}
        </main>
      ) : (
        /* Kerangka aplikasi untuk pengguna yang sudah login */
        <div className="min-h-screen flex flex-col md:flex-row">
          {!isReaderMode && (
            <Sidebar
              currentPath={currentPath}
              onNavigate={navigateTo}
              onStartReading={() => navigateTo('/reader/filosofi-teras')}
            />
          )}

          <div
            className={`flex-1 flex flex-col min-h-screen ${
              !isReaderMode ? 'md:ml-64' : ''
            }`}
          >
            {!isReaderMode && (
              <TopHeader
                onNavigate={navigateTo}
                onSearch={(query) => {
                  setLibrarySearchQuery(query);
                  if (query && !currentPath.startsWith('/library')) {
                    navigateTo('/library');
                  }
                }}
              />
            )}

            <main className="flex-1 w-full">
              {renderCurrentView()}
            </main>
          </div>

          {!isReaderMode && (
            <BottomNav
              currentPath={currentPath}
              onNavigate={navigateTo}
            />
          )}
        </div>
      )}

      <PhysicalLogModal
        isOpen={isPhysicalLogOpen}
        onClose={() => {
          setIsPhysicalLogOpen(false);
          setPhysicalLogBookId(undefined);
          setPhysicalLogBookTitle(undefined);
        }}
        onSaved={(msg) => showToast(msg)}
        defaultBookId={physicalLogBookId}
        defaultBookTitle={physicalLogBookTitle}
      />

      <CreateRoomModal
        isOpen={isCreateRoomOpen}
        onClose={() => setIsCreateRoomOpen(false)}
        onRoomCreated={(newRoomId) => {
          showToast('Reading room baru Anda berhasil dibuat!');
          navigateTo(`/rooms/${newRoomId}`);
        }}
      />

      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-8 right-6 z-50 bg-primary text-on-primary px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xl flex items-center gap-2 transform transition-all duration-300 animate-bounce">
          <span className="material-symbols-outlined text-[18px]">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}