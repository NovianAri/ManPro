export type DigitalAccessStatus = 'gratis' | 'pratinjau' | 'belum_tersedia';
export type BookCategory = 'Fiksi' | 'Pengembangan Diri' | 'Filsafat' | 'Sejarah' | 'Sastra Klasik';

export interface BookChapter {
  id: string;
  chapterNumber: number;
  title: string;
  partTitle?: string;
  subtitle?: string;
  estimatedMinutes: number;
  pageStart: number;
  pageEnd: number;
  previewAllowed: boolean;
  content: string[];
  pullQuote?: {
    text: string;
    author: string;
    source: string;
  };
  callout?: {
    title: string;
    text: string;
  };
}

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  year?: number;
  language: string;
  description: string;
  synopsis: string;
  category: BookCategory;
  tags: string[];
  coverImage: string;
  availableFormats: string[]; // e.g. ['E-Pub', 'Fisik']
  digitalAccessStatus: DigitalAccessStatus;
  accessStatusLabel: string; // e.g. 'Gratis Dibaca' | 'Pratinjau Resmi (Bab 1–3)' | 'Belum Tersedia'
  verifiedSource: string;
  rightsInfo: string;
  edition?: string;
  pageCount: number;
  previewPagesCount?: number;
  rating: number;
  isBookmarked?: boolean;
  chapters: BookChapter[];
  featuredQuote?: {
    text: string;
    source: string;
  };
}

export interface UserWork extends Book {
  ownerId: string;
  status: 'draft' | 'published';
}

export interface UserBookProgress {
  userId: string;
  bookId: string;
  lastSavedChapterId: string;
  lastSavedPage: number;
  totalPagesInFormat: number;
  percentage: number;
  lastUpdated: string;
  savedBookmarks: number[];
  progressSharingPreference: boolean;
  status: 'reading' | 'completed' | 'on_hold';
}

export interface ReadingSession {
  id: string;
  userId: string;
  bookId: string;
  bookTitle: string;
  author: string;
  coverImage?: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  /** Exact active duration when available; legacy records may only have minutes. */
  durationSeconds?: number;
  startPage: number;
  endPage: number;
  chapterTitle: string;
  sessionStatus: 'completed' | 'active';
  syncStatus: 'synced' | 'pending';
  type: 'digital' | 'physical';
  reflectionNote?: string;
}

export interface PhysicalReadingLog {
  id: string;
  userId: string;
  bookId?: string;
  bookTitle: string;
  author?: string;
  coverImage?: string;
  readingDate: string;
  startPage: number;
  endPage: number;
  durationMinutes: number;
  note?: string;
  createdAt: string;
}

export interface ReadingRoom {
  id: string;
  title: string;
  description: string;
  associatedBookId?: string;
  associatedBookTitle?: string;
  associatedBookAuthor?: string;
  associatedBookCover?: string;
  associatedBookPages?: number;
  roomMode: 'hening' | 'diskusi';
  roomModeLabel: string;
  badgeLabel: string;
  accessRules: 'open' | 'invite';
  creator: {
    name: string;
    avatar: string;
  };
  membersCount: number;
  presentCount: number;
  activeReadersCount: number;
  status: 'active' | 'scheduled';
  scheduledTime?: string;
  durationTag?: string;
  ambientSound: string;
  recentActivityText: string;
}

export interface RoomMemberActivity {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  isCurrentUser?: boolean;
  membershipStatus: 'member' | 'guest';
  presenceStatus: 'present' | 'offline';
  isReadingActive: boolean;
  activeMinutes?: number;
  readingFormat: 'digital' | 'physical';
  formatLabel: string;
  readingDetails: string;
  currentPage: number;
  totalPages: number;
  percentage: number;
  progressSharingPreference: boolean; // if false, progress hidden
  lastActiveNote: string;
}

export interface Reflection {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  isCurrentUser?: boolean;
  text: string;
  quoteReference?: string;
  tag?: string;
  timestamp: string;
  likes: number;
  isLiked?: boolean;
  replies: Array<{
    id: string;
    userName: string;
    userAvatar: string;
    text: string;
    timestamp: string;
  }>;
}

export interface WeeklyStats {
  totalDurationMinutes: number;
  uniquePagesRead: number;
  readingDaysCount: number;
  totalDays: number;
  activeBooksCount: number;
  digitalDurationMinutes: number;
  physicalDurationMinutes: number;
  dailyData: Array<{
    dayName: string;
    dayKey: string;
    digitalMinutes: number;
    physicalMinutes: number;
    totalMinutes: number;
    isToday?: boolean;
  }>;
}
