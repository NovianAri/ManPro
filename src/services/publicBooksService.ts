
export interface PublicBook {
  id: string;
  source: 'openlibrary' | 'gutenberg';
  title: string;
  author: string;
  coverImage?: string;
  year?: number;
  language?: string;
  description?: string;
  readUrl?: string;
  textUrl?: string;
}

interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  language?: string[];
}

interface OpenLibraryResponse {
  docs?: OpenLibraryDoc[];
}

interface GutenbergBook {
  id: number;
  title: string;
  authors?: { name: string }[];
  languages?: string[];
  formats?: Record<string, string>;
}

interface GutenbergResponse {
  results?: GutenbergBook[];
}

const OPEN_LIBRARY_API = 'https://openlibrary.org/search.json';
const GUTENBERG_API = 'https://gutendex.com/books/';

function getCoverUrl(coverId?: number): string | undefined {
  if (!coverId) return undefined;

  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
}

function getGutenbergTextUrl(
  formats?: Record<string, string>,
): string | undefined {
  if (!formats) return undefined;

  const candidates = [
    'text/plain; charset=utf-8',
    'text/plain; charset=us-ascii',
    'text/plain',
  ];

  for (const format of candidates) {
    const url = formats[format];

    if (url && url.startsWith('https://')) {
      return url;
    }
  }

  return undefined;
}

export const publicBooksService = {
  async search(query: string): Promise<PublicBook[]> {
    const keyword = query.trim();

    if (keyword.length < 2) {
      return [];
    }

    const results = await Promise.allSettled([
      this.searchOpenLibrary(keyword),
      this.searchGutenberg(keyword),
    ]);

    return results.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : [],
    );
  },

  async searchOpenLibrary(query: string): Promise<PublicBook[]> {
  if (query.trim().length < 3) {
    return [];
  }

  const params = new URLSearchParams({
      q: query,
      limit: '12',
      fields: 'key,title,author_name,first_publish_year,cover_i,language',
    });

    const response = await fetch(`${OPEN_LIBRARY_API}?${params}`);

        
    if (!response.ok) {
    const details = await response.text();
    console.error(
        'Open Library error:',
        response.status,
        details,
    );
    throw new Error('Pencarian Open Library gagal.');
    }


    const data: OpenLibraryResponse = await response.json();

    return (data.docs ?? []).map((item) => ({
      id: `ol:${item.key}`,
      source: 'openlibrary',
      title: item.title,
      author: item.author_name?.join(', ') ?? 'Penulis tidak diketahui',
      coverImage: getCoverUrl(item.cover_i),
      year: item.first_publish_year,
      language: item.language?.[0],
      readUrl: `https://openlibrary.org${item.key}`,
    }));
  },
  
    async getGutenbergBookById(id: string): Promise<PublicBook | undefined> {
    const response = await fetch(`${GUTENBERG_API}?ids=${encodeURIComponent(id)}`);

    if (!response.ok) {
        throw new Error('Buku Project Gutenberg gagal ditemukan.');
    }

    const data: GutenbergResponse = await response.json();
    const item = data.results?.find((book) => String(book.id) === id);

    if (!item) return undefined;

    return {
        id: `pg:${item.id}`,
        source: 'gutenberg',
        title: item.title,
        author:
        item.authors?.map((author) => author.name).join(', ') ||
        'Penulis tidak diketahui',
        language: item.languages?.[0],
        readUrl: `https://www.gutenberg.org/ebooks/${item.id}`,
        textUrl: getGutenbergTextUrl(item.formats),
    };
    },

  async searchGutenberg(query: string): Promise<PublicBook[]> {
    const params = new URLSearchParams({
      search: query,
      languages: 'en',
      page_size: '12',
    });

    const response = await fetch(`${GUTENBERG_API}?${params}`);

    if (!response.ok) {
      throw new Error('Pencarian Project Gutenberg gagal.');
    }

    const data: GutenbergResponse = await response.json();

    
    const seen = new Set<string>();

    return (data.results ?? [])
    .filter((item) => {
        const key = item.title.trim().toLowerCase();

        if (seen.has(key)) return false;

        seen.add(key);
        return true;
    })
    .map((item) => ({
        id: `pg:${item.id}`,
        source: 'gutenberg' as const,
        title: item.title,
        author:
        item.authors?.map((author) => author.name).join(', ') ||
        'Penulis tidak diketahui',
        language: item.languages?.[0],
        readUrl: `https://www.gutenberg.org/ebooks/${item.id}`,
        textUrl: getGutenbergTextUrl(item.formats),
    }));

  },

  
async getFullText(book: PublicBook): Promise<string> {
  if (book.id === 'pg:84') {
    const response = await fetch(
      'https://kqfkvfyqrklcqyhfixix.supabase.co/storage/v1/object/public/public-boooks/frankenstein.txt'
    );

    if (!response.ok) {
      throw new Error('Teks Frankenstein gagal dimuat dari Supabase.');
    }

    return response.text();
  }

  if (book.source !== 'gutenberg' || !book.textUrl) {
    throw new Error(
      'Teks penuh yang bisa dimuat langsung belum tersedia untuk buku ini.',
    );
  }

  const response = await fetch(book.textUrl);

  if (!response.ok) {
    throw new Error('Teks buku gagal dimuat.');
  }

  return response.text();
}
,
};
