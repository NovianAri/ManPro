import {
  Book,
  UserBookProgress,
  ReadingSession,
  PhysicalReadingLog,
  ReadingRoom,
  RoomMemberActivity,
  Reflection,
  WeeklyStats,
  UserWork,
} from '../types';

const STORAGE_KEYS = {
  BOOKS: 'rumabaca_books_v1',
  PROGRESS: 'rumabaca_progress_v1',
  SESSIONS: 'rumabaca_sessions_v1',
  PHYSICAL_LOGS: 'rumabaca_physicallogs_v1',
  ROOMS: 'rumabaca_rooms_v1',
  ROOM_ACTIVITIES: 'rumabaca_room_activities_v1',
  REFLECTIONS: 'rumabaca_reflections_v1',
  USER_WORKS: 'rumabaca_user_works_v1',
  USER_PREFERENCES: 'rumabaca_user_prefs_v1',
};

export interface UserPreferences {
  shareProgress: boolean;
  silentMode: boolean;
  autoIdleTimeout: number;
}

const DEFAULT_USER_PREFERENCES: UserPreferences = {
  shareProgress: true,
  silentMode: true,
  autoIdleTimeout: 60,
};

export const INDEPENDENT_WORK_TAG = 'Karya Independen';

const applyIndependentWorkTag = (work: UserWork): UserWork => {
  const userTags = work.tags.filter(
    (tag) => tag.toLowerCase() !== INDEPENDENT_WORK_TAG.toLowerCase(),
  );
  return {
    ...work,
    tags:
      work.status === 'published'
        ? [...userTags, INDEPENDENT_WORK_TAG]
        : userTags,
  };
};

// Current logged in mock user: Amanda S.
export const CURRENT_USER = {
  id: 'user_amanda_s',
  name: 'Amanda S.',
  email: 'amanda.s@example.com',
  title: 'Pembaca Santai',
  avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWpo5eZZfhdSLoi_u5TCggANIPYdmllDfAY9uMZoXTd1BTDe0VdAefrakFRkoKsT-bMRpDtM6Kk7ix9LwSHON28hITwBJs32MdH8gxZW7xK-YkPsAyNrjZeZ0LXTZEasoWIn0Q9MhFxtOkBY0oi4l3ecQvIvjVplU8cnRZmPQwipHcIkM1cih-ikbHAmw9wnYW-wSNhGFuOTGLFIXUyQCw_VriYO18_e7wPOso64NX',
  dailyTargetMinutes: 20,
};

// Initial Seed Books
const INITIAL_BOOKS: Book[] = [
  {
    id: 'filosofi-teras',
    title: 'Filosofi Teras',
    author: 'Henry Manampiring',
    publisher: 'Kompas Gramedia',
    year: 2019,
    language: 'Indonesia',
    description: 'Panduan stoisisme praktis untuk mental yang tangguh dan tenang di era overthinking.',
    synopsis: `Lebih dari 2.000 tahun lalu, sebuah mazhab filsafat lahir di emperan bertiang (Stoa) kota Athena kuno untuk menjawab kegelisahan manusia tentang hidup yang di luar kendali. Di zaman yang serba riuh, cepat, dan penuh cemas saat ini, prinsip-prinsip Stoisisme (Filosofi Teras) hadir kembali sebagai panduan praktis nan menenangkan.

Henry Manampiring mengemas pemikiran klasik dari filsuf besar seperti Epictetus, Seneca, dan Marcus Aurelius ke dalam konteks keseharian masyarakat perkotaan kontemporer Indonesia: dari kekhawatiran karier, tekanan media sosial, hingga macetnya jalanan Jakarta. Intinya sederhana: kita tidak dapat mengendalikan peristiwa eksternal, tetapi kita mutlak berkuasa atas pikiran dan interpretasi kita sendiri.`,
    category: 'Filsafat',
    tags: ['Pengembangan Diri', 'Filsafat Stoa', 'Psikologi Populer'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAn9BwyxnmfFsVD7g4oHNQXjAtp_Ba6LJly1pjb9bLvSsTGLd7YcuRDS7lWpsU9CdqStW4tmpYtJHcPM7-5D72hy2iIJqPZC7fAy8bfpruEMq3gZm-OyZ19Zqev7x9tGwdKitEnWk9a_dBSl2Ci9cJ9CdCzHuh5CZNm0JxK7JNVjdAwAxCrHENjduEub4YV1NKaVGHEYyUpinHGcdfsLmfNMb7wkS86OcyCHlZuzaEshbUw-xK5uQV_Qg',
    availableFormats: ['E-Pub (Pratinjau)', 'Fisik'],
    digitalAccessStatus: 'pratinjau',
    accessStatusLabel: 'Pratinjau Resmi (Bab 1–3)',
    verifiedSource: 'Kompas Gramedia Official Preview Edition',
    rightsInfo: 'Pratinjau resmi berlisensi Bab 1 sampai 3 (42 halaman). Bab 4 sampai 12 tersedia dalam format cetak berlisensi komersial.',
    edition: 'Cetakan XIV, 2021',
    pageCount: 320,
    previewPagesCount: 42,
    rating: 4.8,
    isBookmarked: true,
    featuredQuote: {
      text: 'Bukan hal-hal di luar diri yang membuat kita resah, melainkan interpretasi dan penilaian pikiran kita sendiri tentang hal-hal itu.',
      source: 'Epiktetos, Enchiridion (Intisari Bab 2)',
    },
    chapters: [
      {
        id: 'ft-ch1',
        chapterNumber: 1,
        title: 'Bab 1: Suatu Hari di Jakarta',
        partTitle: 'Bagian I • Dasar Stoisisme',
        subtitle: 'Kekhawatiran & Hal yang Tak Terkendali',
        estimatedMinutes: 7,
        pageStart: 1,
        pageEnd: 18,
        previewAllowed: true,
        pullQuote: {
          text: 'Bukan hal-hal di luar diri kita yang membuat kita resah, melainkan pertimbangan dan penilaian keliru yang kita buat sendiri atas hal-hal tersebut.',
          author: 'Epiktetos',
          source: 'Enchiridion',
        },
        callout: {
          title: 'Renungan Pribadi Sejenak',
          text: 'Kapan terakhir kali Anda merasa sangat marah karena macet atau cuaca buruk? Apakah amarah tersebut berhasil melancarkan jalanan, atau justru merampas damai hati Anda sendiri sepanjang hari?',
        },
        content: [
          'Setiap pagi di Jakarta, jutaan orang bangun dengan satu beban yang sama: ketidakpastian. Apakah jalanan akan macet total di persimpangan Kuningan? Apakah kereta rel listrik (KRL) akan tertahan sinyal di Stasiun Manggarai selama setengah jam? Atau apakah atasan di kantor akan tiba-tiba meluapkan kekesalan yang tak ada hubungannya dengan pekerjaan kita? Kita hidup dalam pusaran kecemasan yang terus-menerus berulang, menguras energi batin bahkan sebelum hari benar-benar dimulai.',
          'Banyak di antara kita menganggap bahwa menjadi stres, panik, dan mengeluhkan hal-hal tersebut adalah reaksi yang wajar. Kita percaya bahwa kekesalan kita adalah konsekuensi logis dari keadaan eksternal yang tidak ideal. Padahal, lebih dari dua ribu tahun yang lalu di tepian Laut Mediterania, sekelompok filsuf Yunani dan Romawi kuno—yang kita kenal sebagai kaum Stoa atau Stoisis—sudah menyadari sebuah rahasia sederhana namun membebaskan mengenai ketenangan batin manusia.',
          'Inti dari ajaran Stoisisme bermuara pada satu prinsip elegan yang disebut dengan Dikotomi Kendali (The Dichotomy of Control). Epiktetos membagi segala hal di alam semesta ini menjadi dua kategori tegas: hal-hal yang berada di bawah kendali penuh kita, dan hal-hal yang sama sekali berada di luar kendali kita.',
          'Hal yang berada di bawah kendali kita sangatlah terbatas, yakni pikiran kita, pertimbangan kita, keinginan kita, dan tindakan kita sendiri. Sebaliknya, hal yang berada di luar kendali kita mencakup hampir segalanya: tindakan orang lain, opini publik, kondisi cuaca, bencana alam, kemacetan lalu lintas, hingga kesehatan tubuh kita di masa depan. Tragedi penderitaan modern terjadi ketika kita menghabiskan 90% waktu dan emosi untuk mencemaskan serta memaksakan hal-hal yang faktanya tidak bisa kita atur.',
          'Ketika Anda terjebak macet total di Jalan Gatot Subroto, macet itu adalah kenyataan objektif netral. Fakta jalanan padat tidak memiliki niat jahat untuk membuat Anda menderita. Yang membuat Anda tersiksa adalah interpretasi dalam kepala: "Kenapa nasibku selalu sial? Kenapa orang-orang tidak becus menyetir?" Ketika Anda menyadari bahwa kemacetan berada di luar kendali, Anda dapat mengalihkan energi pada hal yang bisa dikendalikan: mendengarkan siniar yang mendidik, mengatur napas secara teratur, atau merencanakan pekerjaan dengan tenang.',
        ],
      },
      {
        id: 'ft-ch2',
        chapterNumber: 2,
        title: 'Bab 2: Dikotomi Kendali',
        partTitle: 'Bagian I • Dasar Stoisisme',
        subtitle: 'Memilah Kuasa Kita dan Meredakan Beban Ekspektasi',
        estimatedMinutes: 8,
        pageStart: 19,
        pageEnd: 30,
        previewAllowed: true,
        pullQuote: {
          text: 'Segala hal terbagi menjadi dua: yang berada di bawah kuasa kita dan yang di luar kuasa kita. Buanglah kekhawatiran atas apa yang tak pernah bisa kita pegang.',
          author: 'Seneca',
          source: 'Surat-Surat Moral',
        },
        callout: {
          title: 'Latihan Menyelaraskan Pikiran',
          text: 'Tuliskan satu hal yang membuat Anda resah minggu ini. Pisahkan: mana yang murni bisa Anda ubah detik ini, dan mana yang sepenuhnya bergantung pada pihak ketiga.',
        },
        content: [
          'Bayangkan Anda seorang pemanah yang sedang bersiap membidik sasaran. Segala hal sebelum anak panah lepas berada di bawah kendali Anda: bagaimana Anda melatih otot tangan, seberapa cermat Anda memeriksa busur, bagaimana Anda memperhitungkan kecepatan angin, dan saat Anda melepaskan tali panah dengan penuh konsentrasi.',
          'Namun, begitu anak panah melesat dari busur, apakah sasaran akan terkena mutlak di bawah kendali Anda? Sama sekali tidak. Angin kencang yang mendadak berembus, burung yang melintas, atau hewan sasaran yang mendadak melompat berada di luar jangkauan sang pemanah.',
          'Stoisisme mengajarkan kita untuk menjadi pemanah yang bijak: lakukan persiapan dan niat sebaik mungkin dengan integritas penuh, namun terimalah hasil tembakan dengan lapang dada. Kedamaian sejati tercapai bukan ketika seluruh dunia tunduk pada kemauan kita, melainkan saat batin kita tidak bergantung pada hal yang rapuh.',
        ],
      },
      {
        id: 'ft-ch3',
        chapterNumber: 3,
        title: 'Bab 3: Mengendalikan Interpretasi (Metode S-T-A-R)',
        partTitle: 'Bagian II • Penerapan Praktis',
        subtitle: 'Stop, Think, Assess, React untuk Menjinakkan Emosi',
        estimatedMinutes: 9,
        pageStart: 31,
        pageEnd: 42,
        previewAllowed: true,
        pullQuote: {
          text: 'Pilihlah untuk tidak merasa dirugikan, maka engkau tidak akan merasa dirugikan. Jangan merasa dirugikan, dan kerugian itu pun lenyap.',
          author: 'Marcus Aurelius',
          source: 'Meditations',
        },
        callout: {
          title: 'Praktik S-T-A-R di Tempat Kerja',
          text: 'Saat menerima surel kritik pedas: berhenti sejenak 5 detik (Stop), periksa detak jantung (Think), uji apakah substansi kritik benar (Assess), lalu balas dengan dingin dan profesional (React).',
        },
        content: [
          'Salah satu kontribusi terbesar Stoisisme bagi psikologi modern—terutama Terapi Perilaku Kognitif (CBT)—adalah pemahaman bahwa manusia tidak langsung bereaksi terhadap suatu kejadian, melainkan bereaksi terhadap penafsiran atas kejadian tersebut.',
          'Ketika seseorang memotong antrean kita di kasir swalayan, ada jeda sepersekian detik antara kejadian (stimulus) dan kemarahan kita (respons). Dalam jeda kecil itulah terletak kemerdekaan batin kita.',
          'Metode S-T-A-R hadir sebagai jeda pengaman: Stop (berhenti sejenak tanpa membalas reflek), Think (sadari emosi yang naik), Assess (apakah prasangka kita objektif atau sekadar asumsi berlebihan?), dan React (ambil tindakan yang rasional dan bermartabat).',
        ],
      },
      {
        id: 'ft-ch4',
        chapterNumber: 4,
        title: 'Bab 4: Mengatasi Kekhawatiran Masa Depan',
        partTitle: 'Bagian II • Penerapan Praktis',
        subtitle: 'Premeditatio Malorum & Menghadapi Skenario Terburuk',
        estimatedMinutes: 10,
        pageStart: 43,
        pageEnd: 60,
        previewAllowed: false,
        content: [],
      },
    ],
  },
  {
    id: 'gadis-kretek',
    title: 'Gadis Kretek',
    author: 'Ratih Kumala',
    publisher: 'Gramedia Pustaka Utama',
    year: 2012,
    language: 'Indonesia',
    description: 'Kisah cinta, sejarah industri kretek Nusantara, dan pencarian rahasia masa lalu keluarga di Jawa Tengah.',
    synopsis: 'Pak Soeraja yang sudah sekarat terus memanggil nama Jeng Yah. Ketiga putranya, Tegar, Karim, dan Lebas, terpaksa menelusuri pelosok Jawa Tengah demi mencari sosok perempuan misterius dari masa lalu sang ayah sebelum semuanya terlambat.',
    category: 'Fiksi',
    tags: ['Sastra Kontemporer', 'Sejarah', 'Romansa Historis'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDfwOMxegVNZQaDjCyOGLh1hZVv6FKMe-ukYvIALq7c8gvR_LrFsqPh1ZIlri_FtTwXZo5ldBWUGJjtKlHQ2iUODaJvmSpiBgrzw9s3wsxoBVFImXa-KsvriIUbVNMMFXRcZrdll84m4ApUDRxbhr53b8r105qv_0cwjSl2eA0Cotqx8lfmzaPDtxcoj7mQnuWfuUV9NNhExGVes8c9PckGAAhb7SaP33xMf21VTC2s',
    availableFormats: ['E-Pub Digital', 'Fisik'],
    digitalAccessStatus: 'gratis',
    accessStatusLabel: 'Gratis Dibaca (Koleksi Perpustakaan)',
    verifiedSource: 'Mitra Penerbit Resmi',
    rightsInfo: 'Teks digital berlisensi untuk anggota RumaBaca.',
    edition: 'Cetakan V, 2023',
    pageCount: 270,
    rating: 4.8,
    isBookmarked: true,
    chapters: [
      {
        id: 'gk-ch8',
        chapterNumber: 8,
        title: 'Bab 8: Perjalanan ke Muntilan',
        estimatedMinutes: 12,
        pageStart: 170,
        pageEnd: 195,
        previewAllowed: true,
        content: [
          'Aroma cengkeh dan tembakau saus menguar dari sudut lemari tua di Losari, membuka jejak masa lalu Jeng Yah yang tersimpan rapi.',
          'Mobil tua itu melaju perlahan menembus kabut lereng Merapi. Di kursi belakang, Lebas membolak-balik bungkus kretek kusam bertuliskan Gadis yang tintanya hampir pudar tergerus waktu.',
        ],
      },
    ],
  },
  {
    id: 'tenggelamnya-kapal-van-der-wijck',
    title: 'Tenggelamnya Kapal Van der Wijck',
    author: 'Hamka',
    publisher: 'Balai Pustaka',
    year: 1938,
    language: 'Indonesia',
    description: 'Karya sastra klasik monumental tentang cinta suci Zainuddin dan Hayati yang terbentur adat Minangkabau.',
    synopsis: 'Roman klasik karangan Buya Hamka yang mengangkat pergulatan cinta murni antara Zainuddin, seorang pemuda berdarah campuran Makassar-Minang, dan Hayati, gadis jelita keturunan bangsawan Batipuh. Di tengah pertentangan adat yang kukuh, takdir membawa mereka pada pertemuan tragis di atas kapal megah Van der Wijck.',
    category: 'Sastra Klasik',
    tags: ['Klasik Nusantara', 'Domain Publik', 'Tragedi Romansa'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCW_LZw7QFKd6_6Fa1JEpAlCohAs5VzjhDKDQ9ANUeSFIzzbGVZRVADFhp3ksGCclGFkazH8TePbIA-nXH2r9vhAn6Fx-KXUam09soFL1U9WbGOMP8pDqWrltIB4t_r5MlLke5m-W-g34TJSlHye7bc2jOvBxS0sbyNkEyOo9DgfFXE-Yi6aNqnI52I2aesl1gU8jPsyhg7u-ncvOxJzhaxjNaEhqQh2jIcE3gt7WiQ',
    availableFormats: ['Teks Lengkap Digital', 'Fisik'],
    digitalAccessStatus: 'gratis',
    accessStatusLabel: 'Gratis Dibaca (Domain Publik)',
    verifiedSource: 'Domain Publik Terverifikasi (Koleksi Arsip Nasional)',
    rightsInfo: 'Karya sastra klasik domain publik. Teks lengkap digital bebas dibaca secara terbuka dan legal.',
    pageCount: 224,
    rating: 4.9,
    isBookmarked: true,
    chapters: [
      {
        id: 'vdw-ch1',
        chapterNumber: 1,
        title: 'Bab 1: Menuju Batipuh',
        estimatedMinutes: 10,
        pageStart: 1,
        pageEnd: 18,
        previewAllowed: true,
        content: [
          'Dalam sebuah nagari di lereng bukit yang tenang di tanah Minangkabau, seorang anak muda berdiri menatap lembah yang hijau. Zainuddin, anak yang yatim piatu sejak kecil di Mengkasar, akhirnya menginjakkan kaki di tanah asal ayahnya...',
        ],
      },
    ],
  },
  {
    id: 'bumi-manusia',
    title: 'Bumi Manusia',
    author: 'Pramoedya Ananta Toer',
    publisher: 'Hasta Mitra / Lentera Dipantara',
    year: 1980,
    language: 'Indonesia',
    description: 'Roman epik sejarah pembentukan kesadaran kebangsaan dan cinta Minke kepada Annelies di Hindia Belanda.',
    synopsis: 'Bumi Manusia adalah pembuka Tetralogi Buru yang termasyhur. Berkisah tentang Minke, pribumi yang berpendidikan Eropa di H.B.S. Surabaya, yang menyaksikan ketidakadilan sistem kolonial, pertemuannya dengan Nyai Ontosoroh perempuan mandiri yang luar biasa, serta jalinan kasihnya yang mengharukan dengan Annelies Mellema.',
    category: 'Sejarah',
    tags: ['Sastra Sejarah', 'Tetralogi Buru', 'Hanya Buku Fisik'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB5O4-WsuQFiYTq88Ail1uylPQqIx-yMMmdLbUsmhsXlqdw9jzr7ZeZAmWKvDH05UJjJr6I4Asbzh6RH7bfV_V0cLX3L-awPjZe_cOPDd5nGMtGn8hlgJVRSzFBjyQbuaarYz1yX6swtvF42mTDy9f8P_PkU9QpWACm1vELgnnHUbXbOsLGukGksf_FYSqCmtvtCEg8cdhclFKUKWvBObvSwEcyKPdoIf_SOoU0yY4Q',
    availableFormats: ['Buku Cetak Fisik'],
    digitalAccessStatus: 'belum_tersedia',
    accessStatusLabel: 'Belum Tersedia (Hanya Fisik)',
    verifiedSource: 'Katalog Komersial Lentera Dipantara',
    rightsInfo: 'Hak cipta digital dipegang penerbit komersial. RumaBaca mendukung pencatatan mandiri untuk pemilik buku cetak fisik.',
    pageCount: 535,
    rating: 5.0,
    isBookmarked: false,
    chapters: [],
  },
  {
    id: 'cantik-itu-luka',
    title: 'Cantik Itu Luka',
    author: 'Eka Kurniawan',
    publisher: 'Gramedia Pustaka Utama',
    year: 2002,
    language: 'Indonesia',
    description: 'Realisme magis Indonesia yang memukau tentang sejarah pedih Halimunda lewat sosok Dewi Ayu.',
    synopsis: 'Satu sore di akhir pekan, Dewi Ayu bangkit dari kuburnya setelah dua puluh satu tahun mati. Kebangkitannya menguak kembali rentetan sejarah kelam, mitos, keindahan tragis, serta luka generasi di kota fiktif Halimunda.',
    category: 'Fiksi',
    tags: ['Realisme Magis', 'Koleksi Komunitas', 'Sastra Indonesia'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJYLS6wXkJ9xeWEg6LZRsyUulG9kRHMLnkzoMDcPJdXhft4R8DreAAQAs3oBV9vIaQ1ut2gcwN6NghVc753H3f07KV7Ts5NStzTcXtrgfF9GSVmt5LAqyxy4xCfTN9YEYl89fLT-YL32q3yVM_TBIhYcj-sMk0uKPMmCCjqZpvRYuftBSK5iGJJ4YStUKe2HYXZT4HluMq8iqaodjyfOMWhCZp1qPf96PYzagFN2XM',
    availableFormats: ['Buku Fisik', 'Pratinjau Komunitas'],
    digitalAccessStatus: 'pratinjau',
    accessStatusLabel: 'Koleksi Komunitas',
    verifiedSource: 'Mitra Komunitas Pembaca',
    rightsInfo: 'Pratinjau bab awal berlisensi untuk bahan telaah klub buku.',
    pageCount: 508,
    rating: 4.9,
    isBookmarked: false,
    chapters: [],
  },
  {
    id: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    publisher: 'Arsip Filsafat Terbuka',
    year: 180,
    language: 'Indonesia (Terjemahan)',
    description: 'Catatan harian pribadi Kaisar Romawi yang menjadi rujukan kebijaksanaan stoisisme abadi.',
    synopsis: 'Marcus Aurelius menulis jurnal ini bukan untuk konsumsi publik, melainkan sebagai pengingat hening bagi dirinya sendiri saat memimpin imperium di garis depan pertempuran. Kumpulan refleksi singkat tentang kerendahan hati, kefanaan, dan ketenangan jiwa.',
    category: 'Filsafat',
    tags: ['Filsafat Stoa', 'Domain Publik', 'Refleksi Diri'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdfhTdeyaGKxG8kRWyvYn_rclSd1KLVKlAcPC71sQPuhffjqYD4IonYPZIpzuHYdx_yVa_lTgUgSL_3CKwyc1yZueCQJBuL6BbL9u2J-F59xPcDgpZm6ckX4tKgx0oIGerae1CXJd7cBjELa-ONLa3Mf3ToOEnCIqUqdyeBeqvn57cnQEUbI8Dvgt0uRFJhAvRhN4HAAMofAnTGPHwesBideJcIEpSy4B4goMghj81soTAu42fzNLGzQ',
    availableFormats: ['Teks Lengkap Digital', 'Fisik'],
    digitalAccessStatus: 'gratis',
    accessStatusLabel: 'Gratis Dibaca (Domain Publik)',
    verifiedSource: 'Domain Publik Terjemahan Terbuka',
    rightsInfo: 'Domain publik internasional bebas hak cipta.',
    pageCount: 240,
    rating: 4.9,
    isBookmarked: true,
    chapters: [
      {
        id: 'med-bk2',
        chapterNumber: 2,
        title: 'Buku II: Di Tepi Sungai Granua',
        estimatedMinutes: 6,
        pageStart: 34,
        pageEnd: 48,
        previewAllowed: true,
        content: [
          'Kapan saja engkau bangun pagi, katakan pada dirimu sendiri: Hari ini aku akan berhadapan dengan orang usil, tidak tahu terima kasih, sombong, khianat, dan dengki. Mereka bersikap demikian semata-mata karena mereka tidak dapat membedakan mana yang baik dan mana yang buruk...',
        ],
      },
    ],
  },
  {
    id: 'sapiens',
    title: 'Sapiens: Riwayat Singkat Umat Manusia',
    author: 'Yuval Noah Harari',
    publisher: 'KPG (Kepustakaan Populer Gramedia)',
    year: 2014,
    language: 'Indonesia',
    description: 'Penelusuran memukau bagaimana spesies kera tak berdaya mampu menaklukkan planet Bumi.',
    synopsis: 'Harari mengurai sejarah manusia dari zaman batu hingga abad ke-21 melalui tiga revolusi besar: Revolusi Kognitif, Revolusi Pertanian, dan Revolusi Ilmiah. Buku yang mengubah cara kita memandang sejarah, uang, agama, dan masa depan.',
    category: 'Pengembangan Diri',
    tags: ['Sejarah Manusia', 'Antropologi Populer', 'Pratinjau'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAutdsUu3ovK94XIs8MbT8DlLcDBxHY_dn2b3Qvb-_a6BZcdIzWhBKsRYC4Jt_Ek7PgfDd8hccw1x0vMY1zi8L6OVpzoq9_DWcj_phJ_T-08zHIXEWAFV8PPwUAZy0dwsy3n1Ujbw__Vxm0fUvX_1HrKJNjvjuB1DGG2mEg9MjksRX56_z2LqmMMsnyo0CE6KF3df-ZCaHuM8vsPr7pja6c20Ho3nRw8A_cJo4g-mhqqWAsjdqv_3EIXw',
    availableFormats: ['Pratinjau Bab 1', 'Fisik'],
    digitalAccessStatus: 'pratinjau',
    accessStatusLabel: 'Pratinjau Resmi',
    verifiedSource: 'Mitra Penerbit KPG',
    rightsInfo: 'Pratinjau Bab 1 berlisensi (25 halaman). Edisi lengkap tersedia di toko buku fisik.',
    pageCount: 512,
    rating: 4.8,
    isBookmarked: false,
    chapters: [],
  },
  {
    id: 'madilog',
    title: 'Madilog: Materialisme, Dialektika, dan Logika',
    author: 'Tan Malaka',
    publisher: 'Pusat Dokumentasi Tan Malaka',
    year: 1943,
    language: 'Indonesia',
    description: 'Mahakarya pemikiran rasional Tan Malaka yang membebaskan akal sehat dari jerat takhayul.',
    synopsis: 'Ditulis dalam pelarian di Rawasawah, Cililitan, Jakarta pada masa pendudukan Jepang. Madilog mengajak bangsa Indonesia berpikir rasional berdasarkan ilmu alam, bukti empiris, dan dialektika guna melepaskan diri dari pola pikir feodal dan mistis.',
    category: 'Filsafat',
    tags: ['Filsafat Indonesia', 'Pemikiran Kritis', 'Domain Publik'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOUgMHfuUcg6orE2TA_OQIAaj3KIHV_Y0BwpMCU_7lvVsjEk2ZqrsfkDvdwC3m6J_AHLSCr0T7p7sxIW1NeS3f1vhlFAMfuOuRWud0DyUbx2lzmwJKtzYbtjnGzjsngJD-xD6iQvCpLJTrX9PfgIHqKBR9k2coXOm4X4ikJ4f3YY3hOsFW66rfpJ6d9JSPoz07EINFB6i9CaHxQElSBHDbWa2GiQAz01rtq9tRbjdFt7_qmWV5O9LiRw',
    availableFormats: ['Teks Lengkap Digital', 'Fisik'],
    digitalAccessStatus: 'gratis',
    accessStatusLabel: 'Gratis Dibaca (Domain Publik)',
    verifiedSource: 'Domain Publik Terverifikasi',
    rightsInfo: 'Teks sejarah klasik dalam ranah publik terbuka.',
    pageCount: 440,
    rating: 4.9,
    isBookmarked: false,
    chapters: [
      {
        id: 'madilog-ch1',
        chapterNumber: 1,
        title: 'Bab 1: Menghadapi Logika Mistika',
        estimatedMinutes: 14,
        pageStart: 1,
        pageEnd: 24,
        previewAllowed: true,
        content: [
          'Bukanlah kemiskinan harta yang paling meremukkan sebuah bangsa, melainkan kemiskinan cara berpikir yang bersandar pada tahayul dan kepasrahan buta...',
        ],
      },
    ],
  },
  {
    id: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    publisher: 'Gramedia Pustaka Utama',
    year: 2018,
    language: 'Indonesia (Terjemahan)',
    description: 'Perubahan kecil yang memberikan hasil luar biasa melalui sistem pembentukan kebiasaan 1% setiap hari.',
    synopsis: 'James Clear membuktikan bahwa kebiasaan besar tidak tercipta dari perubahan drastis dalam semalam, melainkan akumulasi dari ratusan keputusan mikro yang diulang secara konsisten. Menyajikan empat kaidah sederhana: menjadikannya terlihat, menarik, mudah, dan memuaskan.',
    category: 'Pengembangan Diri',
    tags: ['Kebiasaan Produktif', 'Psikologi Terapan', 'Hanya Buku Fisik'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuABz5rodD4LnIlxO3FbqVmS-MSBGUNfn4pgA-MW8N-76lKZ74nGbwVQbCvXGaXumd70huyiI_1Ww5h_Zr7BLSs6rU61pQPGuGLBrSwA2Hzq-rJf3xnlKG6eo8ucCUZiDiyUmNySNbaY-ghVKiV4PDELaeCTPXsWLpmQjc2BUlYtVIVeoiOHpfs9TdEzGpd6fKEaR36PpCqJt-4qtfhivXbzUrwtSVaUXPanYRhZptJo_uTdN_1j7LAa3w',
    availableFormats: ['Buku Cetak Fisik'],
    digitalAccessStatus: 'belum_tersedia',
    accessStatusLabel: 'Belum Tersedia (Log Buku Fisik)',
    verifiedSource: 'Cetakan Gramedia',
    rightsInfo: 'Buku komersial berhak cipta resmi. Tersedia untuk pencatatan mandiri.',
    pageCount: 356,
    rating: 4.9,
    isBookmarked: true,
    chapters: [],
  },
  {
    id: 'laut-bercerita',
    title: 'Laut Bercerita',
    author: 'Leila S. Chudori',
    publisher: 'Kepustakaan Populer Gramedia',
    year: 2017,
    language: 'Indonesia',
    description: 'Kisah para aktivis mahasiswa 1998 dan suara duka keluarga yang mencari kepastian orang terkasih.',
    synopsis: 'Buku ini terbagi dalam dua bagian yang menyayat hati: suara Biru Laut dari dasar laut kelam setelah diculik dan dihilangkan, serta suara Asmara Jati, sang adik, yang bersama keluarga korban lain gigih menuntut keadilan di depan Istana.',
    category: 'Fiksi',
    tags: ['Fiksi Sejarah', 'Kemanusiaan', 'Log Buku Fisik'],
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlEbQJR1UfX87ArZJWAfc4d_I5MALcS3bPvCLzn-58e1yVm69sbwWsJ45WsaWlWroh3sXrrXMs7ZIMzzNcQBOtyBbok5XbNqkdlwuHlRSp9rP9YSKFqopfOJyxWoP8eo93UGv-eDL8VxgT97JB36hwcqwpQU3xK0aAgOsAC_tMWS42R1GOqMzxsrXWUhJ2bMPmsUDhSUV05YSam5fu6OKIMJRH1smUlDp-1bkgVciNPnT_ywzbTK3vdw',
    availableFormats: ['Buku Cetak Fisik'],
    digitalAccessStatus: 'belum_tersedia',
    accessStatusLabel: 'Belum Tersedia (Log Buku Fisik)',
    verifiedSource: 'Katalog Fisik KPG',
    rightsInfo: 'Buku cetak komersial. Gunakan log manual untuk mencatat kemajuan baca.',
    pageCount: 379,
    rating: 4.9,
    isBookmarked: false,
    chapters: [],
  },
  {
    id: 'pg:84',
    title: 'Frankenstein',
    author: 'Mary Wollstonecraft Shelley',
    publisher: 'Project Gutenberg',
    year: 1818,
    language: 'English',
    description: 'Novel klasik tentang penciptaan kehidupan dan konsekuensi ambisi manusia.',
    synopsis: 'Victor Frankenstein menciptakan makhluk hidup melalui eksperimen ilmiah, lalu menghadapi konsekuensi dari ciptaannya.',
    category: 'Sastra Klasik',
    tags: ['Klasik', 'Gotik', 'Fiksi'],
    coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    availableFormats: ['Teks Digital'],
    digitalAccessStatus: 'gratis',
    accessStatusLabel: 'Gratis Dibaca',
    verifiedSource: 'Project Gutenberg',
    rightsInfo: 'Teks sumber tersedia melalui Project Gutenberg.',
    pageCount: 280,
    rating: 4.5,
    isBookmarked: false,
    chapters: [],
  },
];

// Initial User Progress
const INITIAL_PROGRESS: Record<string, UserBookProgress> = {
  'filosofi-teras': {
    userId: CURRENT_USER.id,
    bookId: 'filosofi-teras',
    lastSavedChapterId: 'ft-ch1',
    lastSavedPage: 18,
    totalPagesInFormat: 42,
    percentage: 43,
    lastUpdated: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    savedBookmarks: [18],
    progressSharingPreference: true,
    status: 'reading',
  },
  'gadis-kretek': {
    userId: CURRENT_USER.id,
    bookId: 'gadis-kretek',
    lastSavedChapterId: 'gk-ch8',
    lastSavedPage: 184,
    totalPagesInFormat: 270,
    percentage: 68,
    lastUpdated: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    savedBookmarks: [184],
    progressSharingPreference: true,
    status: 'reading',
  },
  'meditations': {
    userId: CURRENT_USER.id,
    bookId: 'meditations',
    lastSavedChapterId: 'med-bk2',
    lastSavedPage: 142,
    totalPagesInFormat: 240,
    percentage: 65,
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    savedBookmarks: [142],
    progressSharingPreference: true,
    status: 'reading',
  },
};

// Initial Reading Sessions
const INITIAL_SESSIONS: ReadingSession[] = [
  {
    id: 'sess-1',
    userId: CURRENT_USER.id,
    bookId: 'filosofi-teras',
    bookTitle: 'Filosofi Teras',
    author: 'Henry Manampiring',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAn9BwyxnmfFsVD7g4oHNQXjAtp_Ba6LJly1pjb9bLvSsTGLd7YcuRDS7lWpsU9CdqStW4tmpYtJHcPM7-5D72hy2iIJqPZC7fAy8bfpruEMq3gZm-OyZ19Zqev7x9tGwdKitEnWk9a_dBSl2Ci9cJ9CdCzHuh5CZNm0JxK7JNVjdAwAxCrHENjduEub4YV1NKaVGHEYyUpinHGcdfsLmfNMb7wkS86OcyCHlZuzaEshbUw-xK5uQV_Qg',
    startTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    durationMinutes: 14,
    startPage: 12,
    endPage: 18,
    chapterTitle: 'Bab 1: Suatu Hari di Jakarta',
    sessionStatus: 'completed',
    syncStatus: 'synced',
    type: 'digital',
    reflectionNote: 'Sangat relevan saat menghadapi kemacetan pagi ini. Membantu menata emosi sebelum mulai jam kantor.',
  },
  {
    id: 'sess-2',
    userId: CURRENT_USER.id,
    bookId: 'meditations',
    bookTitle: 'Meditations',
    author: 'Marcus Aurelius',
    startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 22 * 60 * 1000).toISOString(),
    durationMinutes: 22,
    startPage: 34,
    endPage: 42,
    chapterTitle: 'Buku II: Di Tepi Sungai Granua',
    sessionStatus: 'completed',
    syncStatus: 'synced',
    type: 'digital',
  },
];

// Initial Physical Reading Logs
const INITIAL_PHYSICAL_LOGS: PhysicalReadingLog[] = [
  {
    id: 'phys-1',
    userId: CURRENT_USER.id,
    bookId: 'atomic-habits',
    bookTitle: 'Atomic Habits',
    author: 'James Clear',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuABz5rodD4LnIlxO3FbqVmS-MSBGUNfn4pgA-MW8N-76lKZ74nGbwVQbCvXGaXumd70huyiI_1Ww5h_Zr7BLSs6rU61pQPGuGLBrSwA2Hzq-rJf3xnlKG6eo8ucCUZiDiyUmNySNbaY-ghVKiV4PDELaeCTPXsWLpmQjc2BUlYtVIVeoiOHpfs9TdEzGpd6fKEaR36PpCqJt-4qtfhivXbzUrwtSVaUXPanYRhZptJo_uTdN_1j7LAa3w',
    readingDate: 'Kemarin',
    startPage: 125,
    endPage: 142,
    durationMinutes: 25,
    note: 'Membaca konsep 4 Kaidah Perubahan Perilaku di ruang tamu sore hari.',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'phys-2',
    userId: CURRENT_USER.id,
    bookId: 'bumi-manusia',
    bookTitle: 'Bumi Manusia',
    author: 'Pramoedya Ananta Toer',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB5O4-WsuQFiYTq88Ail1uylPQqIx-yMMmdLbUsmhsXlqdw9jzr7ZeZAmWKvDH05UJjJr6I4Asbzh6RH7bfV_V0cLX3L-awPjZe_cOPDd5nGMtGn8hlgJVRSzFBjyQbuaarYz1yX6swtvF42mTDy9f8P_PkU9QpWACm1vELgnnHUbXbOsLGukGksf_FYSqCmtvtCEg8cdhclFKUKWvBObvSwEcyKPdoIf_SOoU0yY4Q',
    readingDate: 'Kemarin, 20:30',
    startPage: 130,
    endPage: 155,
    durationMinutes: 35,
    note: 'Karakter Minke mulai diperkenalkan di Surabaya.',
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'phys-3',
    userId: CURRENT_USER.id,
    bookId: 'laut-bercerita',
    bookTitle: 'Laut Bercerita',
    author: 'Leila S. Chudori',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlEbQJR1UfX87ArZJWAfc4d_I5MALcS3bPvCLzn-58e1yVm69sbwWsJ45WsaWlWroh3sXrrXMs7ZIMzzNcQBOtyBbok5XbNqkdlwuHlRSp9rP9YSKFqopfOJyxWoP8eo93UGv-eDL8VxgT97JB36hwcqwpQU3xK0aAgOsAC_tMWS42R1GOqMzxsrXWUhJ2bMPmsUDhSUV05YSam5fu6OKIMJRH1smUlDp-1bkgVciNPnT_ywzbTK3vdw',
    readingDate: '3 hari lalu',
    startPage: 45,
    endPage: 72,
    durationMinutes: 40,
    note: 'Bab Seyegan dan suasana diskusi mahasiswa di rumah kontrakan.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Initial Reading Rooms
const INITIAL_ROOMS: ReadingRoom[] = [
  {
    id: 'room-1',
    title: 'Hening Pagi: Filosofi Teras',
    description: 'Sesi hening membaca mandiri bersama. Tanpa obrolan audio/video, fokus pada ritme membaca masing-masing selama 25 menit.',
    associatedBookId: 'filosofi-teras',
    associatedBookTitle: 'Filosofi Teras — Henry Manampiring',
    associatedBookAuthor: 'Henry Manampiring',
    associatedBookCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAn9BwyxnmfFsVD7g4oHNQXjAtp_Ba6LJly1pjb9bLvSsTGLd7YcuRDS7lWpsU9CdqStW4tmpYtJHcPM7-5D72hy2iIJqPZC7fAy8bfpruEMq3gZm-OyZ19Zqev7x9tGwdKitEnWk9a_dBSl2Ci9cJ9CdCzHuh5CZNm0JxK7JNVjdAwAxCrHENjduEub4YV1NKaVGHEYyUpinHGcdfsLmfNMb7wkS86OcyCHlZuzaEshbUw-xK5uQV_Qg',
    associatedBookPages: 42,
    roomMode: 'hening',
    roomModeLabel: 'Membaca Bersama • Hening',
    badgeLabel: 'Hening (Silent)',
    accessRules: 'open',
    creator: {
      name: 'RumaBaca Host',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWpo5eZZfhdSLoi_u5TCggANIPYdmllDfAY9uMZoXTd1BTDe0VdAefrakFRkoKsT-bMRpDtM6Kk7ix9LwSHON28hITwBJs32MdH8gxZW7xK-YkPsAyNrjZeZ0LXTZEasoWIn0Q9MhFxtOkBY0oi4l3ecQvIvjVplU8cnRZmPQwipHcIkM1cih-ikbHAmw9wnYW-wSNhGFuOTGLFIXUyQCw_VriYO18_e7wPOso64NX',
    },
    membersCount: 14,
    presentCount: 8,
    activeReadersCount: 3,
    status: 'active',
    durationTag: '25 menit fokus',
    ambientSound: 'Hujan Rintik di Hutan',
    recentActivityText: 'Amanda S. baru saja bergabung ke ruangan',
  },
  {
    id: 'room-2',
    title: 'Bedah Bab: Menjinakkan Emosi Diri',
    description: 'Ruang berbagi catatan refleksi Bab 1 & 2. Pertukaran pikiran tenang mengenai dikotomi kendali dalam keseharian.',
    associatedBookId: 'filosofi-teras',
    associatedBookTitle: 'Filosofi Teras — Henry Manampiring',
    associatedBookAuthor: 'Henry Manampiring',
    associatedBookCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAn9BwyxnmfFsVD7g4oHNQXjAtp_Ba6LJly1pjb9bLvSsTGLd7YcuRDS7lWpsU9CdqStW4tmpYtJHcPM7-5D72hy2iIJqPZC7fAy8bfpruEMq3gZm-OyZ19Zqev7x9tGwdKitEnWk9a_dBSl2Ci9cJ9CdCzHuh5CZNm0JxK7JNVjdAwAxCrHENjduEub4YV1NKaVGHEYyUpinHGcdfsLmfNMb7wkS86OcyCHlZuzaEshbUw-xK5uQV_Qg',
    associatedBookPages: 42,
    roomMode: 'diskusi',
    roomModeLabel: 'Diskusi • Refleksi Bab',
    badgeLabel: 'Diskusi Teks',
    accessRules: 'open',
    creator: {
      name: 'Budi W.',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4Bnmy-ncfyMuTcSiJtHlONXzjkH4P8nC7XcglSvMEx2VI8Uf6lp0zzoTtr79EMTw4GtCtDjAg-V-YQldy0B5RGdVg_Q5bj18ifiHAZI08jHW335sYXkccL8SxLo2KDkYkkL9nROSxZ_HqszIOtj0-VwW31kwYZZv99KYLN1kwYSMYPQiteGxKHOdchXm3QKmcyVTx7muO8PfovPQYnUWqtTKbD4OtGj7oy9Et2yiz49ihGbP4UGtvLw',
    },
    membersCount: 8,
    presentCount: 6,
    activeReadersCount: 2,
    status: 'active',
    durationTag: 'Bab 1 & 2',
    ambientSound: 'Perapian Lembut',
    recentActivityText: '24 refleksi dibagikan • 5 mnt lalu',
  },
  {
    id: 'room-3',
    title: 'Ruang Baca Malam: Madilog & Pemikiran Kritis',
    description: 'Sesi membaca malam yang tenang untuk karya klasik Tan Malaka. Masing-masing pembaca mencatat progres secara hening.',
    associatedBookId: 'madilog',
    associatedBookTitle: 'Madilog — Tan Malaka',
    associatedBookAuthor: 'Tan Malaka',
    associatedBookCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOUgMHfuUcg6orE2TA_OQIAaj3KIHV_Y0BwpMCU_7lvVsjEk2ZqrsfkDvdwC3m6J_AHLSCr0T7p7sxIW1NeS3f1vhlFAMfuOuRWud0DyUbx2lzmwJKtzYbtjnGzjsngJD-xD6iQvCpLJTrX9PfgIHqKBR9k2coXOm4X4ikJ4f3YY3hOsFW66rfpJ6d9JSPoz07EINFB6i9CaHxQElSBHDbWa2GiQAz01rtq9tRbjdFt7_qmWV5O9LiRw',
    associatedBookPages: 440,
    roomMode: 'hening',
    roomModeLabel: 'Membaca Bersama • Hening',
    badgeLabel: 'Sesi Malam',
    accessRules: 'open',
    creator: {
      name: 'Ratih M.',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCHbu2qaQeSTK7g_V95DAAo9gsYyJceQ6TYVOc1uR3pJ3zRty5LFRIZn5yNioTAzZHpwiA5dXJRb1oP3fMwBestakb1BqvVmWymjrWxqYyAOjc0kEcZbtSpIzAmuD2jY-8ULsQ5vc-hmX__jlD8p3EFX4dqEIl2nBSUeaowJZZDvjMG_8KpxMqPG-X4EeVNy1PL69M5nFPOigGKnyvw03KSkjB5snC99wQYXDnHYAYzD4oNQF_6WXCs1Q',
    },
    membersCount: 6,
    presentCount: 6,
    activeReadersCount: 6,
    status: 'active',
    durationTag: 'Sesi Malam (45 mnt)',
    ambientSound: 'Malam Berangin & Jangkrik',
    recentActivityText: 'Hening terjaga • 6 pembaca aktif',
  },
  {
    id: 'room-4',
    title: 'Klub Buku: Menyelami Laut Bercerita',
    description: 'Diskusi mingguan mengenai latar sejarah dan kekuatan narasi karakter Biru Laut dan Anaking dalam perspektif kemanusiaan.',
    associatedBookId: 'laut-bercerita',
    associatedBookTitle: 'Laut Bercerita — Leila S. Chudori',
    associatedBookAuthor: 'Leila S. Chudori',
    associatedBookCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlEbQJR1UfX87ArZJWAfc4d_I5MALcS3bPvCLzn-58e1yVm69sbwWsJ45WsaWlWroh3sXrrXMs7ZIMzzNcQBOtyBbok5XbNqkdlwuHlRSp9rP9YSKFqopfOJyxWoP8eo93UGv-eDL8VxgT97JB36hwcqwpQU3xK0aAgOsAC_tMWS42R1GOqMzxsrXWUhJ2bMPmsUDhSUV05YSam5fu6OKIMJRH1smUlDp-1bkgVciNPnT_ywzbTK3vdw',
    associatedBookPages: 379,
    roomMode: 'diskusi',
    roomModeLabel: 'Diskusi • Resonansi Rasa',
    badgeLabel: 'Klub Buku',
    accessRules: 'open',
    creator: {
      name: 'Citra D.',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCVBThBSYX7krHqP7MAkrODjHLB2XEimJBr4prQUBizH3kjk8wZP5pf7Sp0Q7eZqVbGES4ujOYVA2jRjbx-Dlh1YQ1Ry4bAdSuNW-gFQy53Q2-g2Z2zzvcKT98ydexiv3_f1OPgLq3Yj32novaEUOPIYq-yLacaOe7ER23NXWZG3hO-z9txGo12cKc50m394OtU2WBAx1m47I2cKl1rzgjwEn_6TtRQ0ILNAtHBjCZCmGZL7gSaL8ZU6g',
    },
    membersCount: 15,
    presentCount: 9,
    activeReadersCount: 4,
    status: 'active',
    durationTag: 'Diskusi Terjadwal',
    ambientSound: 'Ombak Tenang',
    recentActivityText: 'Diskusi aktif • 15 anggota bergabung',
  },
  {
    id: 'room-5',
    title: 'Suaka Akhir Pekan: Bacaan Bebas',
    description: 'Ruang membaca hening untuk buku apa pun yang sedang Anda nikmati akhir pekan ini. Temukan ritme damai bersama pembaca lain.',
    associatedBookTitle: 'Buku Pilihan Bebas (Fisik / Digital)',
    roomMode: 'hening',
    roomModeLabel: 'Membaca Bersama • Bebas Format',
    badgeLabel: 'Open Room',
    accessRules: 'open',
    creator: {
      name: 'Dimas K.',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlxwNr4Muvv0OxuiBDgvVOklr1_rRksjXxYRlHXyilWfzupE8zgnaOwjSz5bpccjjfIiySC_z6gcxCqs4aS_OV2sz5RCl_bfMca_nQsgsepIjYTp3Z4af2cONwZRyFlzExklLIUXXg911zICBwO3NQNiEX2Bfh_eeRviaDy9Kkh7nYiLjygQWfm_VneLKlEFwx-j6hb_mz4iZefxtK_IbyZVZytiGOr4HniGlG1yWMkn8sXSXClL7-ig',
    },
    membersCount: 19,
    presentCount: 11,
    activeReadersCount: 7,
    status: 'active',
    durationTag: 'Akhir Pekan',
    ambientSound: 'Kafe Buku Tenang',
    recentActivityText: '19 pembaca aktif saat ini',
  },
  {
    id: 'room-6',
    title: 'Fajar Tenang: Klasik Nusantara',
    description: 'Menyambut fajar dengan membaca karya sastra klasik Indonesia dalam ketenangan tanpa notifikasi.',
    associatedBookId: 'tenggelamnya-kapal-van-der-wijck',
    associatedBookTitle: 'Tenggelamnya Kapal Van der Wijck — Hamka',
    associatedBookAuthor: 'Hamka',
    roomMode: 'hening',
    roomModeLabel: 'Membaca Bersama • Hening',
    badgeLabel: 'Terjadwal',
    accessRules: 'open',
    creator: {
      name: 'Amanda S.',
      avatar: CURRENT_USER.avatar,
    },
    membersCount: 7,
    presentCount: 0,
    activeReadersCount: 0,
    status: 'scheduled',
    scheduledTime: 'Besok, 05:30 WIB',
    durationTag: '30 menit',
    ambientSound: 'Kicau Burung Pagi',
    recentActivityText: 'Mulai besok pukul 05:30',
  },
  {
    id: 'room-7',
    title: 'Diskusi Filosofi Kuno: Seneca & Marcus Aurelius',
    description: 'Sesi kupas tuntas relevansi ajaran stoisisme bagi generasi digital.',
    associatedBookId: 'meditations',
    associatedBookTitle: 'Meditations — Marcus Aurelius',
    associatedBookAuthor: 'Marcus Aurelius',
    roomMode: 'diskusi',
    roomModeLabel: 'Diskusi & Bedah Bab',
    badgeLabel: 'Terjadwal',
    accessRules: 'open',
    creator: {
      name: 'Ratih M.',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCHbu2qaQeSTK7g_V95DAAo9gsYyJceQ6TYVOc1uR3pJ3zRty5LFRIZn5yNioTAzZHpwiA5dXJRb1oP3fMwBestakb1BqvVmWymjrWxqYyAOjc0kEcZbtSpIzAmuD2jY-8ULsQ5vc-hmX__jlD8p3EFX4dqEIl2nBSUeaowJZZDvjMG_8KpxMqPG-X4EeVNy1PL69M5nFPOigGKnyvw03KSkjB5snC99wQYXDnHYAYzD4oNQF_6WXCs1Q',
    },
    membersCount: 12,
    presentCount: 0,
    activeReadersCount: 0,
    status: 'scheduled',
    scheduledTime: 'Minggu, 19:30 WIB',
    durationTag: 'Diskusi 60 mnt',
    ambientSound: 'Hening',
    recentActivityText: '12 pendaftar menunggu sesi dimulai',
  },
  {
    id: 'room-8',
    title: 'Membaca Bab Sejarah: Melacak Jejak Buru',
    description: 'Sesi mendalam tentang konteks historiografis Tetralogi Buru.',
    associatedBookId: 'bumi-manusia',
    associatedBookTitle: 'Bumi Manusia — Pramoedya Ananta Toer',
    associatedBookAuthor: 'Pramoedya Ananta Toer',
    roomMode: 'diskusi',
    roomModeLabel: 'Diskusi Komunitas',
    badgeLabel: 'Terjadwal',
    accessRules: 'open',
    creator: {
      name: 'Budi W.',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4Bnmy-ncfyMuTcSiJtHlONXzjkH4P8nC7XcglSvMEx2VI8Uf6lp0zzoTtr79EMTw4GtCtDjAg-V-YQldy0B5RGdVg_Q5bj18ifiHAZI08jHW335sYXkccL8SxLo2KDkYkkL9nROSxZ_HqszIOtj0-VwW31kwYZZv99KYLN1kwYSMYPQiteGxKHOdchXm3QKmcyVTx7muO8PfovPQYnUWqtTKbD4OtGj7oy9Et2yiz49ihGbP4UGtvLw',
    },
    membersCount: 9,
    presentCount: 0,
    activeReadersCount: 0,
    status: 'scheduled',
    scheduledTime: 'Sabtu, 16:00 WIB',
    durationTag: '45 menit',
    ambientSound: 'Hujan Rintik',
    recentActivityText: 'Terbuka untuk semua pembaca buku cetak',
  },
];

// Initial Room Member Activity for room-1
const INITIAL_ROOM_MEMBERS: RoomMemberActivity[] = [
  {
    id: 'act-1',
    roomId: 'room-1',
    userId: CURRENT_USER.id,
    userName: 'Amanda S.',
    userAvatar: CURRENT_USER.avatar,
    isCurrentUser: true,
    membershipStatus: 'member',
    presenceStatus: 'present',
    isReadingActive: false,
    activeMinutes: 0,
    readingFormat: 'digital',
    formatLabel: 'E-Book Digital (Pratinjau Bab 1–3)',
    readingDetails: 'Bab 1: Suatu Hari di Jakarta (Hal. 18)',
    currentPage: 18,
    totalPages: 42,
    percentage: 43,
    progressSharingPreference: true,
    lastActiveNote: 'Target pribadi: 15 mnt/hari',
  },
  {
    id: 'act-2',
    roomId: 'room-1',
    userId: 'user_citra',
    userName: 'Citra D.',
    userAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAxNvLf3MIbegFakSUdjYi-lztA2QPmihp5DWRBh7ALi3wIhw7w1hDQhB43Kd1BKIABhIY-OikeTkDMOYSI0T3dwn2AwRtc1q5t-eBk4ARYrYgmK8L6YyGem1DDYVM77TmW9HiAdqUzr8VdCbpn40SimwEOB2KRIBVwtAP-0AXcL9PkvsjILcB5pM6-ZQFSwgZn_UpeH57o7LIfHNV53lHmSL0osf5GcXA7cy_OepBnx1wRLM8YVq8cXA',
    membershipStatus: 'member',
    presenceStatus: 'present',
    isReadingActive: true,
    activeMinutes: 8,
    readingFormat: 'digital',
    formatLabel: 'E-Book Digital (Pratinjau Bab 1–3)',
    readingDetails: 'Bab 1: Menalar Emosi (Hal. 22)',
    currentPage: 22,
    totalPages: 42,
    percentage: 52,
    progressSharingPreference: true,
    lastActiveNote: 'Kecepatan hening santai • Sesi Pagi',
  },
  {
    id: 'act-3',
    roomId: 'room-1',
    userId: 'user_budi',
    userName: 'Budi W.',
    userAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBawFpFBnPtG3Ap00nzx2TiiRGO85_y5fNSniktv7xrf1d4Q9kOH97o5FU0wWXp-xyiL_KbK2qf_Zn2_UcJK1lxJ4roUOcX2qXV4zHmAVblENFs9hKQTS4ECCullMIQk9OVdJ9x6Q6pPhVu84hacNjppvfvQMnlQCQZtHsybPyZdJ9kMu5-zpvmpt7oe93xRMWIC6dLNi1bHaW5lWSW6La-JJvPfXUTcAM-MDU-UT8UpZvPQhv4xsly3A',
    membershipStatus: 'member',
    presenceStatus: 'present',
    isReadingActive: false,
    activeMinutes: 20,
    readingFormat: 'physical',
    formatLabel: 'Buku Fisik Lengkap (Log Mandiri)',
    readingDetails: 'Bab 2 (Hal. 64 / 320)',
    currentPage: 64,
    totalPages: 320,
    percentage: 20,
    progressSharingPreference: true,
    lastActiveNote: 'Sesi terakhir tercatat 35 mnt lalu • Edisi Gramedia (Hardcover)',
  },
  {
    id: 'act-4',
    roomId: 'room-1',
    userId: 'user_dimas',
    userName: 'Dimas K.',
    userAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlxwNr4Muvv0OxuiBDgvVOklr1_rRksjXxYRlHXyilWfzupE8zgnaOwjSz5bpccjjfIiySC_z6gcxCqs4aS_OV2sz5RCl_bfMca_nQsgsepIjYTp3Z4af2cONwZRyFlzExklLIUXXg911zICBwO3NQNiEX2Bfh_eeRviaDy9Kkh7nYiLjygQWfm_VneLKlEFwx-j6hb_mz4iZefxtK_IbyZVZytiGOr4HniGlG1yWMkn8sXSXClL7-ig',
    membershipStatus: 'member',
    presenceStatus: 'present',
    isReadingActive: true,
    activeMinutes: 18,
    readingFormat: 'digital',
    formatLabel: 'Mode Hening Privat',
    readingDetails: 'Progres Disembunyikan',
    currentPage: 0,
    totalPages: 0,
    percentage: 0,
    progressSharingPreference: false, // Respect member privacy!
    lastActiveNote: 'Hening Bersama • Progres Disembunyikan (Mode Privat)',
  },
];

// Initial Reflections for room-1
const INITIAL_REFLECTIONS: Reflection[] = [
  {
    id: 'ref-1',
    roomId: 'room-1',
    userId: CURRENT_USER.id,
    userName: 'Amanda S.',
    userAvatar: CURRENT_USER.avatar,
    isCurrentUser: true,
    text: 'Sangat relevan saat menghadapi kemacetan pagi ini. Membantu menata emosi sebelum mulai jam kantor.',
    quoteReference: 'Hal yang berada di bawah kendali kita sangatlah terbatas, yakni pikiran kita, pertimbangan kita...',
    tag: 'Kutipan Bab 1',
    timestamp: '15 mnt lalu',
    likes: 4,
    isLiked: false,
    replies: [
      {
        id: 'rep-1',
        userName: 'Citra D.',
        userAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAxNvLf3MIbegFakSUdjYi-lztA2QPmihp5DWRBh7ALi3wIhw7w1hDQhB43Kd1BKIABhIY-OikeTkDMOYSI0T3dwn2AwRtc1q5t-eBk4ARYrYgmK8L6YyGem1DDYVM77TmW9HiAdqUzr8VdCbpn40SimwEOB2KRIBVwtAP-0AXcL9PkvsjILcB5pM6-ZQFSwgZn_UpeH57o7LIfHNV53lHmSL0osf5GcXA7cy_OepBnx1wRLM8YVq8cXA',
        text: 'Setuju sekali Amanda, dikotomi kendali ini benar-benar praktis untuk komuter.',
        timestamp: '10 mnt lalu',
      },
    ],
  },
  {
    id: 'ref-2',
    roomId: 'room-1',
    userId: 'user_budi',
    userName: 'Budi W.',
    userAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBawFpFBnPtG3Ap00nzx2TiiRGO85_y5fNSniktv7xrf1d4Q9kOH97o5FU0wWXp-xyiL_KbK2qf_Zn2_UcJK1lxJ4roUOcX2qXV4zHmAVblENFs9hKQTS4ECCullMIQk9OVdJ9x6Q6pPhVu84hacNjppvfvQMnlQCQZtHsybPyZdJ9kMu5-zpvmpt7oe93xRMWIC6dLNi1bHaW5lWSW6La-JJvPfXUTcAM-MDU-UT8UpZvPQhv4xsly3A',
    text: 'Sesi hening 20 menit pertama sangat membantu fokus sebelum memulai kerja. Tanpa ada tekanan mengejar target halaman, membaca justru jadi lebih meresap.',
    tag: 'Refleksi Hening',
    timestamp: '1 jam lalu',
    likes: 6,
    isLiked: true,
    replies: [],
  },
];

// Helper to safely load and save to localStorage
function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item) {
      return JSON.parse(item);
    }
  } catch (e) {
    console.warn(`Could not read ${key} from storage:`, e);
  }
  return fallback;
}

function saveToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`Could not write ${key} to storage:`, e);
    return false;
  }
}

// Data Service Singleton
export const dataService = {
  // Books
  getBooks(): Book[] {
    const books = loadFromStorage<Book[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
    const publishedWorks = loadFromStorage<UserWork[]>(STORAGE_KEYS.USER_WORKS, [])
      .filter((work) => work.status === 'published')
      .map(applyIndependentWorkTag);
    return [...books, ...publishedWorks];
  },

  getBookById(id: string): Book | undefined {
    const books = this.getBooks();
    return books.find((b) => b.id === id);
  },

  getUserWorks(ownerId: string): UserWork[] {
    return loadFromStorage<UserWork[]>(STORAGE_KEYS.USER_WORKS, [])
      .filter((work) => work.ownerId === ownerId)
      .map(applyIndependentWorkTag);
  },

  saveUserWork(work: UserWork): boolean {
    const works = loadFromStorage<UserWork[]>(STORAGE_KEYS.USER_WORKS, []);
    const existingWork = works.find((existing) => existing.id === work.id);
    if (existingWork && existingWork.ownerId !== work.ownerId) return false;

    return saveToStorage(
      STORAGE_KEYS.USER_WORKS,
      [
        ...works.filter((existingWork) => existingWork.id !== work.id),
        applyIndependentWorkTag(work),
      ],
    );
  },

  deleteUserWork(ownerId: string, workId: string): boolean {
    const works = loadFromStorage<UserWork[]>(STORAGE_KEYS.USER_WORKS, []);
    if (!works.some((work) => work.id === workId && work.ownerId === ownerId)) return false;

    return saveToStorage(
      STORAGE_KEYS.USER_WORKS,
      works.filter((work) => work.id !== workId || work.ownerId !== ownerId),
    );
  },

  toggleBookmark(bookId: string): boolean {
    const userWorks = loadFromStorage<UserWork[]>(STORAGE_KEYS.USER_WORKS, []);
    const userWork = userWorks.find((work) => work.id === bookId);
    if (userWork) {
      const newState = !userWork.isBookmarked;
      saveToStorage(
        STORAGE_KEYS.USER_WORKS,
        userWorks.map((work) =>
          work.id === bookId ? { ...work, isBookmarked: newState } : work,
        ),
      );
      return newState;
    }

    const books = loadFromStorage<Book[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
    let newState = false;
    const updated = books.map((b) => {
      if (b.id === bookId) {
        newState = !b.isBookmarked;
        return { ...b, isBookmarked: newState };
      }
      return b;
    });
    saveToStorage(STORAGE_KEYS.BOOKS, updated);
    return newState;
  },

  // User Progress
  getAllProgress(): Record<string, UserBookProgress> {
    return loadFromStorage(STORAGE_KEYS.PROGRESS, INITIAL_PROGRESS);
  },

  getProgress(bookId: string): UserBookProgress | undefined {
    const all = this.getAllProgress();
    return all[bookId];
  },

  saveProgress(progress: UserBookProgress): void {
    const all = this.getAllProgress();
    all[progress.bookId] = progress;
    saveToStorage(STORAGE_KEYS.PROGRESS, all);

    // Sync to room activities if user is in room
    this.updateUserRoomActivity(progress);
  },

  // Reading Sessions
  getReadingSessions(): ReadingSession[] {
    return loadFromStorage(STORAGE_KEYS.SESSIONS, []);
  },

  recordSession(session: Omit<ReadingSession, 'id'>): ReadingSession {
    const sessions = this.getReadingSessions();
    const newSession: ReadingSession = {
      ...session,
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };
    sessions.unshift(newSession);
    saveToStorage(STORAGE_KEYS.SESSIONS, sessions);
    return newSession;
  },

  getTotalReadingSecondsForBook(bookId: string): number {
    return this.getReadingSessions()
      .filter(
        (session) =>
          session.bookId === bookId &&
          session.type === 'digital' &&
          session.sessionStatus === 'completed',
      )
      .reduce(
        (total, session) =>
          total + (
            session.durationSeconds ??
            session.durationMinutes * 60
          ),
        0,
      );
  },

  // Physical Logs  
  getPhysicalLogs(): PhysicalReadingLog[] {
    return loadFromStorage(STORAGE_KEYS.PHYSICAL_LOGS, []);
  },

  addPhysicalLog(log: Omit<PhysicalReadingLog, 'id' | 'createdAt' | 'userId'>): PhysicalReadingLog {
    const logs = this.getPhysicalLogs();
    const newLog: PhysicalReadingLog = {
      ...log,
      id: `phys-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      userId: CURRENT_USER.id,
      createdAt: new Date().toISOString(),
    };
    logs.unshift(newLog);
    saveToStorage(STORAGE_KEYS.PHYSICAL_LOGS, logs);

    // Also record as a ReadingSession for tracker aggregation
    this.recordSession({
      userId: CURRENT_USER.id,
      bookId: log.bookId || 'physical-book',
      bookTitle: log.bookTitle,
      author: log.author || 'Penulis Buku Cetak',
      startTime: new Date(Date.now() - log.durationMinutes * 60 * 1000).toISOString(),
      endTime: new Date().toISOString(),
      durationMinutes: log.durationMinutes,
      startPage: log.startPage,
      endPage: log.endPage,
      chapterTitle: `Hal. ${log.startPage} → ${log.endPage}`,
      sessionStatus: 'completed',
      syncStatus: 'synced',
      type: 'physical',
      reflectionNote: log.note,
    });

    return newLog;
  },

  // Reading Rooms
  getRooms(): ReadingRoom[] {
    return loadFromStorage(STORAGE_KEYS.ROOMS, INITIAL_ROOMS);
  },

  getRoomById(id: string): ReadingRoom | undefined {
    const rooms = this.getRooms();
    return rooms.find((r) => r.id === id);
  },

  createRoom(roomData: Omit<ReadingRoom, 'id' | 'membersCount' | 'presentCount' | 'activeReadersCount' | 'status' | 'creator' | 'recentActivityText'>): ReadingRoom {
    const rooms = this.getRooms();
    const newRoom: ReadingRoom = {
      ...roomData,
      id: `room-${Date.now()}`,
      membersCount: 1,
      presentCount: 1,
      activeReadersCount: 1,
      status: 'active',
      creator: {
        name: CURRENT_USER.name,
        avatar: CURRENT_USER.avatar,
      },
      recentActivityText: `${CURRENT_USER.name} baru saja membuat ruangan ini`,
    };
    rooms.unshift(newRoom);
    saveToStorage(STORAGE_KEYS.ROOMS, rooms);
    return newRoom;
  },
  
  getUserPreferences(): UserPreferences {
    const saved = loadFromStorage<Partial<UserPreferences> | null>(
      STORAGE_KEYS.USER_PREFERENCES,
      null
    );

    return {
      ...DEFAULT_USER_PREFERENCES,
      ...(saved ?? {}),
    };
  },

  saveUserPreferences(
    preferences: UserPreferences
  ): void {
    saveToStorage(STORAGE_KEYS.USER_PREFERENCES, preferences);
  },
  
syncReaderActivity(
  bookId: string,
  totalBookMinutes: number,
  isReadingActive: boolean,
): void {
  const all = loadFromStorage<RoomMemberActivity[]>(
    STORAGE_KEYS.ROOM_ACTIVITIES,
    INITIAL_ROOM_MEMBERS,
  );
  const rooms = this.getRooms();

  const eligibleRoomIds = new Set(
    rooms
      .filter((room) => room.associatedBookId === bookId)
      .map((room) => room.id),
  );

  const updated = all.map((act) => {
    if (
      act.isCurrentUser &&
      eligibleRoomIds.has(act.roomId)
    ) {
      return {
        ...act,
        activeMinutes: Math.max(0, totalBookMinutes),
        isReadingActive,
      };
    }

    return act;
  });

  saveToStorage(STORAGE_KEYS.ROOM_ACTIVITIES, updated);
},

  // Room Member Activities
  getRoomActivities(roomId: string): RoomMemberActivity[] {
    const all = loadFromStorage<RoomMemberActivity[]>(STORAGE_KEYS.ROOM_ACTIVITIES, INITIAL_ROOM_MEMBERS);
    return all.filter((a) => a.roomId === roomId);
  },

  updateUserRoomActivity(progress: UserBookProgress): void {
    const all = loadFromStorage<RoomMemberActivity[]>(STORAGE_KEYS.ROOM_ACTIVITIES, INITIAL_ROOM_MEMBERS);
    const rooms = this.getRooms();
    const eligibleRoomIds = new Set(
      rooms
        .filter((room) => room.associatedBookId === progress.bookId)
        .map((room) => room.id),
    );
    const updated = all.map((act) => {
      if (act.isCurrentUser && eligibleRoomIds.has(act.roomId)) {
        return {
          ...act,
          currentPage: progress.lastSavedPage,
          totalPages: progress.totalPagesInFormat,
          percentage: progress.percentage,
        };
      }
      return act;
    });
    saveToStorage(STORAGE_KEYS.ROOM_ACTIVITIES, updated);
  },

  toggleUserProgressSharing(roomId: string): boolean {
    const all = loadFromStorage<RoomMemberActivity[]>(STORAGE_KEYS.ROOM_ACTIVITIES, INITIAL_ROOM_MEMBERS);
    let newPref = false;
    const updated = all.map((act) => {
      if (act.isCurrentUser && act.roomId === roomId) {
        newPref = !act.progressSharingPreference;
        return {
          ...act,
          progressSharingPreference: newPref,
        };
      }
      return act;
    });
    saveToStorage(STORAGE_KEYS.ROOM_ACTIVITIES, updated);
    return newPref;
  },

  // Reflections
  getReflections(roomId: string): Reflection[] {
    const all = loadFromStorage<Reflection[]>(STORAGE_KEYS.REFLECTIONS, INITIAL_REFLECTIONS);
    return all.filter((r) => r.roomId === roomId);
  },

  addReflection(roomId: string, text: string, quoteReference?: string, tag?: string): Reflection {
    const all = loadFromStorage<Reflection[]>(STORAGE_KEYS.REFLECTIONS, INITIAL_REFLECTIONS);
    const newRef: Reflection = {
      id: `ref-${Date.now()}`,
      roomId,
      userId: CURRENT_USER.id,
      userName: CURRENT_USER.name,
      userAvatar: CURRENT_USER.avatar,
      isCurrentUser: true,
      text,
      quoteReference,
      tag: tag || 'Refleksi Santai',
      timestamp: 'Baru saja',
      likes: 0,
      isLiked: false,
      replies: [],
    };
    all.unshift(newRef);
    saveToStorage(STORAGE_KEYS.REFLECTIONS, all);
    return newRef;
  },

  toggleLikeReflection(refId: string): { likes: number; isLiked: boolean } {
    const all = loadFromStorage<Reflection[]>(STORAGE_KEYS.REFLECTIONS, INITIAL_REFLECTIONS);
    let result = { likes: 0, isLiked: false };
    const updated = all.map((r) => {
      if (r.id === refId) {
        const isLiked = !r.isLiked;
        const likes = isLiked ? r.likes + 1 : Math.max(0, r.likes - 1);
        result = { likes, isLiked };
        return { ...r, likes, isLiked };
      }
      return r;
    });
    saveToStorage(STORAGE_KEYS.REFLECTIONS, updated);
    return result;
  },

  addReply(refId: string, text: string): void {
    const all = loadFromStorage<Reflection[]>(STORAGE_KEYS.REFLECTIONS, INITIAL_REFLECTIONS);
    const updated = all.map((r) => {
      if (r.id === refId) {
        return {
          ...r,
          replies: [
            ...r.replies,
            {
              id: `rep-${Date.now()}`,
              userName: CURRENT_USER.name,
              userAvatar: CURRENT_USER.avatar,
              text,
              timestamp: 'Baru saja',
            },
          ],
        };
      }
      return r;
    });
    saveToStorage(STORAGE_KEYS.REFLECTIONS, updated);
  },

  // Tracker Statistics Calculation. Sessions are the source for digital activity;
  // PhysicalReadingLog is the source for physical activity. Never sum both for the same log.
  getWeeklyStats(period: 'minggu' | 'bulan' | 'semua' = 'minggu'): WeeklyStats {
    const sessions = this.getReadingSessions().filter(
      (session) => session.type === 'digital' && session.sessionStatus === 'completed',
    );
    const physicalLogs = this.getPhysicalLogs();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    const weekday = (startOfWeek.getDay() + 6) % 7; // Monday = 0
    startOfWeek.setDate(startOfWeek.getDate() - weekday);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const getSessionDate = (session: ReadingSession) => new Date(session.endTime || session.startTime);
    const getPhysicalDate = (log: PhysicalReadingLog) => {
      const parsed = new Date(log.createdAt || log.readingDate);
      return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
    };
    const inSelectedPeriod = (date: Date) => {
      if (Number.isNaN(date.getTime())) return false;
      if (period === 'minggu') return date >= startOfWeek && date <= now;
      if (period === 'bulan') return date >= startOfMonth && date <= now;
      return date <= now;
    };

    const selectedSessions = sessions.filter((session) => inSelectedPeriod(getSessionDate(session)));
    const selectedPhysicalLogs = physicalLogs.filter((log) => inSelectedPeriod(getPhysicalDate(log)));
    const durationSeconds = (session: ReadingSession) =>
      Math.max(0, session.durationSeconds ?? session.durationMinutes * 60);
    const digitalSeconds = selectedSessions.reduce((sum, session) => sum + durationSeconds(session), 0);
    const physicalSeconds = selectedPhysicalLogs.reduce(
      (sum, log) => sum + Math.max(0, log.durationMinutes) * 60,
      0,
    );

    // Count unique page positions by book and format, merging overlapping intervals.
    // For physical books this represents user-entered page ranges, not verified reading.
    const pageRanges: Array<{ key: string; start: number; end: number }> = [];
    selectedSessions.forEach((session) => {
      const start = Math.max(1, Math.min(session.startPage, session.endPage));
      const end = Math.max(session.startPage, session.endPage);
      if (end >= start) pageRanges.push({ key: `digital:${session.bookId}`, start, end });
    });
    selectedPhysicalLogs.forEach((log) => {
      const start = Math.max(1, Math.min(log.startPage, log.endPage));
      const end = Math.max(log.startPage, log.endPage);
      if (end >= start) pageRanges.push({ key: `physical:${log.bookId || log.bookTitle}`, start, end });
    });
    const groupedRanges = new Map<string, Array<{ start: number; end: number }>>();
    pageRanges.forEach(({ key, start, end }) => {
      const ranges = groupedRanges.get(key) || [];
      ranges.push({ start, end });
      groupedRanges.set(key, ranges);
    });
    let uniquePagesRead = 0;
    groupedRanges.forEach((ranges) => {
      ranges.sort((a, b) => a.start - b.start || a.end - b.end);
      let currentStart: number | undefined;
      let currentEnd: number | undefined;
      ranges.forEach((range) => {
        if (currentStart === undefined || currentEnd === undefined) {
          currentStart = range.start;
          currentEnd = range.end;
        } else if (range.start <= currentEnd + 1) {
          currentEnd = Math.max(currentEnd, range.end);
        } else {
          uniquePagesRead += currentEnd - currentStart + 1;
          currentStart = range.start;
          currentEnd = range.end;
        }
      });
      if (currentStart !== undefined && currentEnd !== undefined) {
        uniquePagesRead += currentEnd - currentStart + 1;
      }
    });
    
    const getLocalDateKey = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const readingDayKeys = new Set<string>();

    selectedSessions.forEach((session) => {
      const date = getSessionDate(session);
      if (!Number.isNaN(date.getTime())) {
        readingDayKeys.add(getLocalDateKey(date));
      }
    });

    selectedPhysicalLogs.forEach((log) => {
      const date = getPhysicalDate(log);
      if (!Number.isNaN(date.getTime()) && date.getTime() > 0) {
        readingDayKeys.add(getLocalDateKey(date));
      }
    });

    // Buku aktif dihitung dari aktivitas yang masuk periode terpilih.
    const activeBooks = new Set<string>();

      selectedSessions.forEach((session) => {
        if (session.bookId) activeBooks.add(session.bookId);
      });

      selectedPhysicalLogs.forEach((log) => {
        const bookKey = log.bookId || log.bookTitle;
        if (bookKey) activeBooks.add(bookKey);
      });

    
      type ChartBucket = {
        dayName: string;
        dayKey: string;
        digitalMinutes: number;
        physicalMinutes: number;
        totalMinutes: number;
        isToday?: boolean;
      };

      const buckets: ChartBucket[] = [];

      const createBucket = (
        date: Date,
        key: string,
        label: string,
        isToday = false,
      ): ChartBucket => ({
        dayName: label,
        dayKey: key,
        digitalMinutes: 0,
        physicalMinutes: 0,
        totalMinutes: 0,
        isToday,
      });

      if (period === 'minggu') {
        const weekdayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

        for (let i = 0; i < 7; i++) {
          const date = new Date(startOfWeek);
          date.setDate(startOfWeek.getDate() + i);

          buckets.push(
            createBucket(
              date,
              getLocalDateKey(date),
              weekdayNames[i],
              getLocalDateKey(date) === getLocalDateKey(now),
            ),
          );
        }
      } else if (period === 'bulan') {
        const daysInMonth = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
        ).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(now.getFullYear(), now.getMonth(), day);

          buckets.push(
            createBucket(
              date,
              getLocalDateKey(date),
              String(day),
              day === now.getDate(),
            ),
          );
        }
      } else {
        const allActivityDates = [
          ...sessions.map(getSessionDate),
          ...physicalLogs.map(getPhysicalDate),
        ].filter(
          (date) =>
            !Number.isNaN(date.getTime()) &&
            date.getTime() > 0 &&
            date <= now,
        );

        const firstActivity = allActivityDates.length
          ? allActivityDates.reduce(
              (earliest, date) => date < earliest ? date : earliest,
            )
          : new Date(now.getFullYear(), now.getMonth(), 1);

        const cursor = new Date(
          firstActivity.getFullYear(),
          firstActivity.getMonth(),
          1,
        );
        const lastMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        while (cursor <= lastMonth) {
          const key = `${cursor.getFullYear()}-${String(
            cursor.getMonth() + 1,
          ).padStart(2, '0')}`;

          buckets.push(
            createBucket(
              cursor,
              key,
              cursor.toLocaleDateString('id-ID', { month: 'short' }),
              cursor.getFullYear() === now.getFullYear() &&
                cursor.getMonth() === now.getMonth(),
            ),
          );

          cursor.setMonth(cursor.getMonth() + 1);
        }
      }

      const addToBucket = (
        date: Date,
        seconds: number,
        type: 'digital' | 'physical',
      ) => {
        if (Number.isNaN(date.getTime())) return;

        let bucketKey: string;

        if (period === 'minggu' || period === 'bulan') {
          bucketKey = getLocalDateKey(date);
        } else {
          bucketKey = `${date.getFullYear()}-${String(
            date.getMonth() + 1,
          ).padStart(2, '0')}`;
        }

        const bucket = buckets.find((item) => item.dayKey === bucketKey);
        if (!bucket) return;

        const minutes = seconds / 60;

        if (type === 'digital') {
          bucket.digitalMinutes += minutes;
        } else {
          bucket.physicalMinutes += minutes;
        }
      };

      selectedSessions.forEach((session) =>
        addToBucket(
          getSessionDate(session),
          durationSeconds(session),
          'digital',
        ),
      );

      selectedPhysicalLogs.forEach((log) =>
        addToBucket(
          getPhysicalDate(log),
          Math.max(0, log.durationMinutes) * 60,
          'physical',
        ),
      );

      buckets.forEach((bucket) => {
        bucket.digitalMinutes = Math.round(bucket.digitalMinutes);
        bucket.physicalMinutes = Math.round(bucket.physicalMinutes);
        bucket.totalMinutes =
          bucket.digitalMinutes + bucket.physicalMinutes;
      });

    const totalDays = period === 'minggu'
      ? 7
      : period === 'bulan'
        ? now.getDate()
        : Math.max(1, Math.ceil((now.getTime() - Math.min(
            ...[...sessions.map((s) => new Date(s.startTime).getTime()), ...physicalLogs.map((p) => getPhysicalDate(p).getTime())]
              .filter((time) => Number.isFinite(time) && time > 0),
            startOfToday.getTime(),
          )) / 86400000));

    return {
      totalDurationMinutes: Math.round((digitalSeconds + physicalSeconds) / 60),
      digitalDurationMinutes: Math.round(digitalSeconds / 60),
      physicalDurationMinutes: Math.round(physicalSeconds / 60),
      uniquePagesRead,
      readingDaysCount: readingDayKeys.size,
      totalDays,
      activeBooksCount: activeBooks.size,
      dailyData: buckets,
    };
  },

  // Reset to initial prototype state if requested by user
  resetPrototypeData(): void {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  },
};
