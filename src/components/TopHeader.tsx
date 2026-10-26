import type { User } from '@supabase/supabase-js';
import React, { useState } from 'react';
import AuthStatus from './auth/AuthStatus';
import { CURRENT_USER } from '../services/dataService';

interface TopHeaderProps {
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
  onNavigate: (path: string) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onSearch,
  searchPlaceholder = 'Cari judul buku, penulis, atau genre...',
  onNavigate,
}) => {
  const [searchVal, setSearchVal] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [authUser, setAuthUser] = useState<User | null>(null);
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setSearchVal(v);
    if (onSearch) {
      onSearch(v);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      onNavigate(`/library?q=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  return (
    <header className="flex justify-between items-center w-full px-4 md:px-8 py-3.5 sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline-variant/20">
      {/* Left: Mobile Brand & Search Input */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={() => onNavigate('/home')}
          className="flex items-center gap-2 md:hidden cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-lg">cottage</span>
          </div>
          <span className="text-xl font-headline font-bold text-primary">RumaBaca</span>
        </button>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative w-full hidden sm:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-on-surface-variant/70">
            <span className="material-symbols-outlined text-lg">search</span>
          </span>
          <input
            type="search"
            value={searchVal}
            onChange={handleSearchChange}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-9 py-2 bg-surface-container-lowest border border-outline-variant/30 rounded-xl text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-xs"
          />
          {searchVal && (
            <button
              type="button"
              onClick={() => {
                setSearchVal('');
                if (onSearch) onSearch('');
              }}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-outline hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          )}
        </form>
      </div>

      {/* Right: User Greeting & Profile Actions */}
      <div className="flex items-center gap-3 sm:gap-4 ml-4">
        <div className="hidden md:block">
</div>
        <div className="hidden lg:flex flex-col text-right">
          <span className="text-xs font-semibold text-on-surface">Selamat sore, {authUser?.user_metadata?.full_name ||
            authUser?.user_metadata?.name ||
            authUser?.email ||
            'Pembaca RumaBaca'} ☕</span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            aria-label="Notifikasi"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-2xl p-4 shadow-xl border border-outline-variant/30 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20 mb-3">
                <span className="text-xs font-bold text-primary">Notifikasi Suaka</span>
                <span className="text-[10px] text-secondary">3 Baru</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20">
                  <p className="font-semibold text-primary">Target Baca Tercapai 75%</p>
                  <p className="text-on-surface-variant text-[11px] mt-0.5">
                    15 menit terbaca hari ini. 5 menit lagi untuk memenuhi target santai harianmu!
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20">
                  <p className="font-semibold text-primary">Klub Baca Sore Hari</p>
                  <p className="text-on-surface-variant text-[11px] mt-0.5">
                    14 pembaca hening sedang aktif membaca di Reading Room.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar Pill */}
        <button
          onClick={() => onNavigate('/settings')}
          className="flex items-center gap-2.5 pl-2 py-1 pr-1.5 border border-outline-variant/30 rounded-full bg-surface-container-lowest shadow-sm hover:bg-surface-container transition-colors cursor-pointer"
        >
          
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-primary">
            {(authUser?.email?.[0] || 'R').toUpperCase()}
          </div>

          
          <span className="text-xs font-semibold text-on-surface hidden sm:inline pr-1">
            {authUser?.user_metadata?.full_name ||
              authUser?.user_metadata?.name ||
              authUser?.email?.split('@')[0] ||
              'Pembaca'}
          </span>

        </button>
      </div>
    </header>
  );
};
