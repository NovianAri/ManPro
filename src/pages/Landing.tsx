
import React from 'react';

interface LandingProps {
  onNavigate: (path: string) => void;
}

export const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  return (
    <main className="min-h-screen bg-[#f4f8ef] text-[#243e30]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#294b38] text-white">
            <span className="material-symbols-outlined">cottage</span>
          </span>
          <span className="text-2xl font-bold">RumaBaca</span>
        </button>

        <button
          onClick={() => onNavigate('/login')}
          className="rounded-full border border-[#294b38] px-5 py-2.5 font-semibold transition hover:bg-[#e4eee0]"
        >
          Masuk
        </button>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-12 md:grid-cols-2 md:pb-28 md:pt-20">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-[#e1ebdc] px-4 py-2 text-sm font-medium">
            Ruang tenang untuk perjalanan membacamu
          </p>

          <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Setiap halaman punya ceritanya.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-[#536b5b]">
            Simpan perjalanan membaca, catat buku fisik dan digital,
            serta kenali kebiasaan membacamu tanpa tekanan.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('/signup')}
              className="rounded-full bg-[#294b38] px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-[#1e392a]"
            >
              Mulai Membaca
              <span className="material-symbols-outlined ml-2 inline-block align-middle">
                arrow_forward
              </span>
            </button>

            <button
              onClick={() => onNavigate('/login')}
              className="rounded-full border border-[#bdcdbd] bg-white px-7 py-3.5 font-semibold transition hover:bg-[#edf3e9]"
            >
              Saya sudah punya akun
            </button>
          </div>

          <p className="mt-6 text-sm text-[#718475]">
            Baca dengan ritmemu sendiri. Sedikit demi sedikit juga berarti.
          </p>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[3rem] bg-[#dfeadd] blur-2xl" />
          <div className="relative rounded-[2rem] border border-white bg-white p-6 shadow-xl md:p-9">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#718475]">Ruang membacamu</p>
                <h2 className="mt-1 text-2xl font-bold">Pelan, tapi bertumbuh.</h2>
              </div>
              <span className="material-symbols-outlined text-4xl text-[#52765b]">
                auto_stories
              </span>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#f1f6ee] p-5">
                <span className="material-symbols-outlined text-2xl">menu_book</span>
                <h3 className="mt-3 font-semibold">Perpustakaan</h3>
                <p className="mt-1 text-sm text-[#718475]">
                  Simpan buku yang ingin kamu jelajahi.
                </p>
              </div>

              <div className="rounded-2xl bg-[#fbf0e4] p-5">
                <span className="material-symbols-outlined text-2xl">edit_note</span>
                <h3 className="mt-3 font-semibold">Catatan membaca</h3>
                <p className="mt-1 text-sm text-[#8b715b]">
                  Rekam halaman dan refleksimu.
                </p>
              </div>

              <div className="col-span-2 rounded-2xl bg-[#294b38] p-5 text-white">
                <span className="material-symbols-outlined text-2xl">insights</span>
                <h3 className="mt-3 text-lg font-semibold">Tracker yang bermakna</h3>
                <p className="mt-1 text-sm text-white/75">
                  Lihat waktu, halaman unik, dan konsistensi membaca.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-sm italic text-[#718475]">
              “Tak harus cepat. Yang penting, terus menemukan makna.”
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#dfe8db] px-6 py-6 text-center text-sm text-[#718475]">
        RumaBaca — teman untuk perjalanan membaca yang lebih bermakna.
      </footer>
    </main>
  );
};
