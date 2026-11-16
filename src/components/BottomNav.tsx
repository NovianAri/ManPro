import React from 'react';

interface BottomNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentPath, onNavigate }) => {
  const isBeranda = currentPath === '/' || currentPath === '/home';
  const isLibrary = currentPath.startsWith('/library') || currentPath.startsWith('/books');
  const isRoom = currentPath.startsWith('/rooms');
  const isTracker = currentPath.startsWith('/tracker');
  const isFriends = currentPath.startsWith('/friends');

  return (
    <nav
      aria-label="Navigasi Bawah"
      className="fixed bottom-0 left-0 w-full z-50 md:hidden flex justify-around items-center px-4 py-2 pb-safe bg-surface/95 backdrop-blur-lg border-t border-outline-variant/20 shadow-[0_-4px_20px_-2px_rgba(54,88,67,0.06)]"
    >
      {/* Beranda */}
      <button
        onClick={() => onNavigate('/home')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 cursor-pointer ${
          isBeranda ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        <span className={`material-symbols-outlined text-2xl ${isBeranda ? 'material-symbols-fill' : ''}`}>
          cottage
        </span>
        <span className="text-[11px] font-medium mt-0.5">Beranda</span>
      </button>

      {/* Library */}
      <button
        onClick={() => onNavigate('/library')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 cursor-pointer ${
          isLibrary ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        <span className={`material-symbols-outlined text-2xl ${isLibrary ? 'material-symbols-fill' : ''}`}>
          local_library
        </span>
        <span className="text-[11px] font-medium mt-0.5">Library</span>
      </button>

      {/* Room */}
      <button
        onClick={() => onNavigate('/rooms')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 cursor-pointer ${
          isRoom ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        <span className={`material-symbols-outlined text-2xl ${isRoom ? 'material-symbols-fill' : ''}`}>
          menu_book
        </span>
        <span className="text-[11px] font-medium mt-0.5">Room</span>
      </button>

      {/* Friends */}
      <button
        onClick={() => onNavigate('/friends')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 cursor-pointer ${
          isFriends ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        <span className={`material-symbols-outlined text-2xl ${isFriends ? 'material-symbols-fill' : ''}`}>group_add</span>
        <span className="text-[11px] font-medium mt-0.5">Friends</span>
      </button>

      {/* Tracker */}
      <button
        onClick={() => onNavigate('/tracker')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 cursor-pointer ${
          isTracker ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        <span className={`material-symbols-outlined text-2xl ${isTracker ? 'material-symbols-fill' : ''}`}>
          auto_graph
        </span>
        <span className="text-[11px] font-medium mt-0.5">Tracker</span>
      </button>
    </nav>
  );
};
