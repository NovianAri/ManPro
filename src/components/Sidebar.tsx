import React from 'react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onStartReading: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate, onStartReading }) => {
  const isBeranda = currentPath === '/' || currentPath === '/home';
  const isLibrary = currentPath.startsWith('/library') || currentPath.startsWith('/books');
  const isRoom = currentPath.startsWith('/rooms');
  const isTracker = currentPath.startsWith('/tracker');
  const isFriends = currentPath.startsWith('/friends');
  const isSettings = currentPath === '/settings';

  return (
    <aside className="hidden md:flex flex-col h-screen fixed left-0 top-0 z-40 bg-surface-container-low border-r border-outline-variant/30 shadow-sm w-64 justify-between py-6 px-4 select-none">
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <button
          onClick={() => onNavigate('/home')}
          className="flex items-center gap-3 px-2 text-left cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-2xl">cottage</span>
          </div>
          <div>
            <span className="text-xl font-headline font-bold text-primary tracking-tight block">RumaBaca</span>
            <span className="text-xs font-medium text-secondary">Cozy Reading Space</span>
          </div>
        </button>

        {/* Main Navigation Tabs */}
        <nav aria-label="Navigasi Utama" className="flex flex-col gap-1.5">
          {/* Beranda */}
          <button
            onClick={() => onNavigate('/home')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] text-left cursor-pointer ${
              isBeranda
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">cottage</span>
            <span className="text-sm">Beranda</span>
          </button>

          {/* Book Library */}
          <button
            onClick={() => onNavigate('/library')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] text-left cursor-pointer ${
              isLibrary
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${isLibrary ? 'material-symbols-fill' : ''}`}
            >
              local_library
            </span>
            <span className="text-sm">Book Library</span>
          </button>

          {/* Reading Room */}
          <button
            onClick={() => onNavigate('/rooms')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] text-left cursor-pointer ${
              isRoom
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${isRoom ? 'material-symbols-fill' : ''}`}
            >
              menu_book
            </span>
            <span className="text-sm">Reading Room</span>
          </button>

          {/* Add Friends */}
          <button
            onClick={() => onNavigate('/friends')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] text-left cursor-pointer ${
              isFriends
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className={`material-symbols-outlined text-[20px] ${isFriends ? 'material-symbols-fill' : ''}`}>group_add</span>
            <span className="text-sm">Add Friends</span>
          </button>

          {/* Reading Tracker */}
          <button
            onClick={() => onNavigate('/tracker')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] text-left cursor-pointer ${
              isTracker
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${isTracker ? 'material-symbols-fill' : ''}`}
            >
              auto_graph
            </span>
            <span className="text-sm">Reading Tracker</span>
          </button>
        </nav>

        {/* Action CTA */}
        <button
          onClick={onStartReading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-all duration-150 active:scale-[0.98] shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">menu_book</span>
          <span>Mulai Sesi Membaca</span>
        </button>
      </div>

      {/* Footer Side Info & Settings */}
      <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant/30">
        {/* Tip Box */}
        <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex gap-2.5 items-start">
          <span className="material-symbols-outlined text-tertiary-container text-lg mt-0.5">lightbulb</span>
          <div>
            <span className="text-xs font-semibold text-primary block">Tip: Baca 15 menit per hari</span>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
              Membaca sebelum tidur menenangkan pikiran & memperbaiki ritme tidur.
            </p>
          </div>
        </div>

        {/* Settings Link */}
        <button
          onClick={() => onNavigate('/settings')}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer ${
            isSettings
              ? 'bg-surface-container text-primary font-semibold'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-lg">settings</span>
          <span className="text-xs font-semibold">Pengaturan</span>
        </button>
      </div>
    </aside>
  );
};
