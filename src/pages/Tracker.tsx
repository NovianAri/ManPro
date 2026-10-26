import React, { useState, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { ReadingSession, PhysicalReadingLog, WeeklyStats } from '../types';
import { getMyReadingLogs } from '../services/readingLogService';

interface TrackerProps {
  onNavigate: (path: string) => void;
  onOpenPhysicalLog: (bookId?: string, bookTitle?: string) => void;
  onShowToast: (message: string) => void;
}

export const Tracker: React.FC<TrackerProps> = ({
  onNavigate,
  onOpenPhysicalLog,
  onShowToast,
}) => {
  const [period, setPeriod] = useState<'minggu' | 'bulan' | 'semua'>('minggu');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [physicalLogs, setPhysicalLogs] = useState<PhysicalReadingLog[]>([]);
  const [cloudLogs, setCloudLogs] = useState<any[]>([]);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [showEmptyView, setShowEmptyView] = useState<boolean>(false);

  useEffect(() => {
    loadData();
  }, [period]);
  
  const loadData = async () => {
    setWeeklyStats(dataService.getWeeklyStats(period));
    setSessions(dataService.getReadingSessions());
    setPhysicalLogs(dataService.getPhysicalLogs());
    console.table(
      dataService.getReadingSessions().map((session) => ({
        id: session.id,
        type: session.type,
        bookTitle: session.bookTitle,
        durationMinutes: session.durationMinutes,
        startPage: session.startPage,
        endPage: session.endPage,
      }))
    );
    try {
      const logs = await getMyReadingLogs();

      console.log('Data Supabase yang diterima:', logs);
      console.table(
  (logs ?? []).map((log) => ({
    id: log.id,
    local_id: log.local_id,
    book_title: log.book_title,
    duration_minutes: log.duration_minutes,
    pages_read: log.pages_read,
  }))
);

console.table(
  dataService.getPhysicalLogs().map((log) => ({
    id: log.id,
    bookTitle: log.bookTitle,
    durationMinutes: log.durationMinutes,
    startPage: log.startPage,
    endPage: log.endPage,
  }))
);
      console.log('Jumlah data Supabase:', logs?.length ?? 0);

      setCloudLogs(logs ?? []);
      setCloudError(null);
    } catch (error) {
      console.error('Gagal memuat catatan dari Supabase:', error);
      setCloudError('Catatan cloud belum dapat dimuat.');
    }
  };

  // Convert minutes to readable text (e.g. 225m -> 3 jam 45 mnt)
  const formatDuration = (mins: number) => {
    const hours = Math.floor(mins / 60);
    const m = mins % 60;
    if (hours === 0) return `${m} mnt`;
    if (m === 0) return `${hours} jam`;
    return `${hours} jam ${m} mnt`;
  };

  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-6 flex flex-col gap-8 pb-24 md:pb-12">
      {/* ================= Header & Controls ================= */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-secondary mb-1">
            <span className="material-symbols-outlined text-[18px]">
              nest_clock_farsight_analog
            </span>
            <span>Refleksi Keteraturan Pribadi</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-medium text-primary tracking-tight">
            Reading Tracker
          </h1>
          <p className="text-sm text-on-surface-variant max-w-2xl mt-1.5 leading-relaxed">
            Pahami ritme dan konsistensi membacamu dengan tenang, tanpa tekanan produktivitas
            berlebih.
          </p>
        </div>

        {/* Period Selector & Action Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 rounded-xl bg-surface-container-high/80 border border-outline-variant/20 shadow-inner">
            <button
              onClick={() => {
                setPeriod('minggu');
                setShowEmptyView(false);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                period === 'minggu'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Minggu Ini
            </button>
            <button
              onClick={() => {
                setPeriod('bulan');
                setShowEmptyView(false);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                period === 'bulan'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Bulan Ini
            </button>
            <button
              onClick={() => {
                setPeriod('semua');
                setShowEmptyView(false);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                period === 'semua'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Sepanjang Waktu
            </button>
          </div>

          <button
            onClick={() => onOpenPhysicalLog()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary shadow-sm hover:shadow active:scale-98 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]">edit_note</span>
            <span>Catat Bacaan Fisik</span>
          </button>
        </div>
      </section>

      {/* ================= 4 Calm Stat Cards ================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Waktu Aktif */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs flex flex-col justify-between hover:border-secondary/40 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-secondary">Total Waktu Aktif</span>
              <span
                className="material-symbols-outlined text-[15px] text-outline cursor-help"
                title="Kombinasi durasi otomatis e-book reader dan log fisik mandiri"
              >
                help_outline
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">schedule</span>
            </div>
          </div>
          <div>
            <div className="text-2xl font-headline text-primary font-bold mb-1">
              {formatDuration(weeklyStats?.totalDurationMinutes ?? 0)}
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {formatDuration(weeklyStats?.digitalDurationMinutes ?? 0)} digital (otomatis) •{' '}
              {formatDuration(weeklyStats?.physicalDurationMinutes ?? 0)} fisik (log mandiri)
            </p>
          </div>
        </div>

        {/* Card 2: Halaman Terbuka Unik */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs flex flex-col justify-between hover:border-secondary/40 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-secondary">Halaman Terbuka Unik</span>
              <span
                className="material-symbols-outlined text-[15px] text-outline cursor-help"
                title="Dihitung dari halaman unik yang dibuka di reader & log fisik. Bukan verifikasi pemahaman kata demi kata."
              >
                help_outline
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">auto_stories</span>
            </div>
          </div>
          <div>
            <div className="text-2xl font-headline text-primary font-bold mb-1">
              {weeklyStats?.uniquePagesRead ?? 0} Halaman
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Dihitung dari halaman unik yang dibuka di reader & log fisik. Bukan verifikasi kata
              demi kata.
            </p>
          </div>
        </div>

        {/* Card 3: Hari Membaca */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs flex flex-col justify-between hover:border-secondary/40 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-secondary">Hari Membaca</span>
              <span
                className="material-symbols-outlined text-[15px] text-outline cursor-help"
                title="Frekuensi membaca tanpa target streak yang menekan"
              >
                help_outline
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-tertiary-fixed flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined text-[18px] material-symbols-fill">
                calendar_today
              </span>
            </div>
          </div>
          <div>
            <div className="text-2xl font-headline text-primary font-bold mb-1">
              {weeklyStats?.readingDaysCount ?? 0} dari {weeklyStats?.totalDays ?? 7} Hari
            </div>
            <div className="text-[11px] text-secondary mb-1">
              ({period === 'minggu' ? 'Periode Minggu Ini' : 'Periode Terpilih'})
            </div>
            <p className="text-xs text-on-surface-variant">
              Konsistensi membaca teratur tanpa tekanan streak berlebih.
            </p>
          </div>
        </div>

        {/* Card 4: Buku Aktif Dibaca */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs flex flex-col justify-between hover:border-secondary/40 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-secondary">Buku Aktif Dibaca</span>
              <span
                className="material-symbols-outlined text-[15px] text-outline cursor-help"
                title="Jumlah judul buku yang dibuka atau dicatat selama periode ini"
              >
                help_outline
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">import_contacts</span>
            </div>
          </div>
          <div>
            <div className="text-2xl font-headline text-primary font-bold mb-1">
              {weeklyStats?.activeBooksCount ?? 0} Buku
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary-container text-on-secondary-container">
              <span>2 digital • 1 buku fisik</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Weekly Consistency Chart ================= */}
      <section className="p-6 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-outline-variant/15">
          <div>
            <h2 className="text-xl font-headline text-primary font-medium">
              {period === 'minggu'
                ? 'Aktivitas Membaca — Minggu Ini'
                : period === 'bulan'
                  ? 'Aktivitas Membaca — Bulan Ini'
                  : 'Aktivitas Membaca — Sepanjang Waktu'}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {period === 'minggu'
                ? 'Durasi membaca per hari (menit)'
                : period === 'bulan'
                  ? 'Durasi membaca per tanggal (menit)'
                  : 'Pilih batang bulan untuk melihat rincian aktivitas membaca'}
            </p>
          </div>

          {/* Calm Legend */}
          <div className="flex items-center gap-5 text-xs text-secondary font-medium">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary-container"></span>
              <span>Sesi E-Book Digital</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-inverse-primary border border-primary/20"></span>
              <span>Log Buku Fisik</span>
            </div>
          </div>
        </div>

        
        {/* Stacked Bar Chart */}
        

<div className="pt-6 pb-4">
  {(() => {
    
const rawDailyData = weeklyStats?.dailyData ?? [];

const dailyData =
  period === 'semua'
    ? Array.from({ length: 12 }, (_, index) => {
        const now = new Date();
        const monthDate = new Date(
          now.getFullYear(),
          now.getMonth() - 11 + index,
          1,
        );

        const year = monthDate.getFullYear();
        const month = String(monthDate.getMonth() + 1).padStart(2, '0');
        const monthKey = `${year}-${month}`;

        const existing = rawDailyData.find(
          (item) => item.dayKey === monthKey,
        );

        return (
          existing ?? {
            dayKey: monthKey,
            dayName: monthDate.toLocaleDateString('id-ID', {
              month: 'short',
            }),
            digitalMinutes: 0,
            physicalMinutes: 0,
            totalMinutes: 0,
          }
        );
      })
    : rawDailyData;

    // Bulan Ini: section khusus dengan daftar yang bisa di-scroll.
    if (period === 'bulan') {
      const sortedData = [...dailyData].reverse();

      return (
        <div className="rounded-2xl border border-outline-variant/40 bg-surface p-4 sm:p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-on-surface">
              Riwayat Membaca Bulan Ini
            </h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              Gulir untuk melihat aktivitas setiap tanggal.
            </p>
          </div>

          <div className="max-h-[360px] space-y-3 overflow-y-auto overscroll-contain pr-2">
            {sortedData.map((d) => (
              <div
                key={d.dayKey}
                className="flex items-center gap-3 rounded-xl border border-outline-variant/40 px-3 py-3 sm:px-4"
              >
                <div className="w-14 shrink-0">
                  <p className="text-sm font-semibold text-on-surface">
                    {d.dayName}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex h-2 overflow-hidden rounded-full bg-surface-container">
                    {d.totalMinutes > 0 && (
                      <>
                        <div
                          className="h-full bg-primary-container"
                          style={{
                            width: `${
                              (d.digitalMinutes / d.totalMinutes) * 100
                            }%`,
                          }}
                        />
                        <div
                          className="h-full bg-inverse-primary"
                          style={{
                            width: `${
                              (d.physicalMinutes / d.totalMinutes) * 100
                            }%`,
                          }}
                        />
                      </>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-on-surface-variant">
                    Digital {d.digitalMinutes} mnt · Fisik {d.physicalMinutes} mnt
                  </p>
                </div>

                <p className="w-24 shrink-0 text-right text-sm font-semibold tabular-nums text-on-surface">
                  {d.totalMinutes >= 60
                    ? `${Math.floor(d.totalMinutes / 60)}j ${d.totalMinutes % 60}m`
                    : `${d.totalMinutes} menit`}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }


if (period === 'semua') {
  const maxMinutes = Math.max(
    1,
    ...dailyData.map((d) => d.totalMinutes),
  );

  const selectedMonth =
    dailyData.find((d) => d.dayKey === selectedMonthKey) ??
    [...dailyData].reverse().find((d) => d.totalMinutes > 0) ??
    dailyData[dailyData.length - 1];

  const formatMonth = (key: string) => {
    const [year, month] = key.split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
  };
  
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-outline-variant/40 bg-surface p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-on-surface">
              Perjalanan Membaca
            </h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Ketuk batang untuk menjelajahi tiap bulan.
            </p>
          </div>
          <span className="text-xs text-secondary">
            {dailyData.length} bulan
          </span>
        </div>

        <div className="overflow-x-auto pb-3">
          <div
            className="grid h-56 items-end gap-3"
            style={{
              gridTemplateColumns: `repeat(${Math.max(dailyData.length, 1)}, minmax(48px, 1fr))`,
              minWidth: `${Math.max(dailyData.length * 48, 100)}px`,
            }}
          >
            {dailyData.map((d) => {
              const height =
                d.totalMinutes > 0
                  ? Math.max(6, (d.totalMinutes / maxMinutes) * 176)
                  : 0;

              const physicalHeight =
                d.totalMinutes > 0
                  ? (d.physicalMinutes / d.totalMinutes) * height
                  : 0;

              const digitalHeight =
                d.totalMinutes > 0
                  ? (d.digitalMinutes / d.totalMinutes) * height
                  : 0;

              const isSelected = selectedMonth?.dayKey === d.dayKey;

              return (
                <button
                  key={d.dayKey}
                  type="button"
                  onClick={() => setSelectedMonthKey(d.dayKey)}
                  aria-pressed={isSelected}
                  aria-label={`${formatMonth(d.dayKey)}, total ${d.totalMinutes} menit`}
                  className={`relative z-10 cursor-pointer flex h-full min-w-0 flex-col items-center justify-end gap-2 rounded-xl px-1 pt-2 transition-colors ${
                    isSelected
                      ? 'bg-primary/10 ring-1 ring-primary/30'
                      : 'hover:bg-surface-container'
                  }`}
                >
                  <span className="text-[10px] font-semibold tabular-nums text-on-surface-variant">
                    {d.totalMinutes >= 60
                      ? `${Math.floor(d.totalMinutes / 60)}j`
                      : `${d.totalMinutes}m`}
                  </span>

                  <div className="flex h-[176px] w-full max-w-10 items-end overflow-hidden rounded-t-lg">
                    <div
                      className="flex w-full flex-col-reverse overflow-hidden rounded-t-lg transition-all duration-300"
                      style={{ height: `${height}px` }}
                    >
                      {digitalHeight > 0 && (
                        <div
                          className="w-full bg-primary-container"
                          style={{ height: `${digitalHeight}px` }}
                        />
                      )}
                      {physicalHeight > 0 && (
                        <div
                          className="w-full bg-inverse-primary"
                          style={{ height: `${physicalHeight}px` }}
                        />
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-xs ${
                      isSelected
                        ? 'font-bold text-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {d.dayName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selectedMonth && (
        <div className="rounded-2xl border border-outline-variant/40 bg-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined">calendar_month</span>
            </div>
            <div>
              <h3 className="font-semibold text-on-surface">
                {formatMonth(selectedMonth.dayKey)}
              </h3>
              <p className="text-xs text-on-surface-variant">
                Rincian waktu membaca
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-surface-container-low p-3">
              <p className="text-xs text-on-surface-variant">Total waktu</p>
              <p className="mt-1 text-lg font-bold text-primary">
                {formatDuration(selectedMonth.totalMinutes)}
              </p>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3">
              <p className="text-xs text-on-surface-variant">E-book digital</p>
              <p className="mt-1 text-lg font-bold text-on-surface">
                {formatDuration(selectedMonth.digitalMinutes)}
              </p>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3">
              <p className="text-xs text-on-surface-variant">Buku fisik</p>
              <p className="mt-1 text-lg font-bold text-on-surface">
                {formatDuration(selectedMonth.physicalMinutes)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


    // Minggu Ini dan Sepanjang Waktu: tetap gunakan grafik batang.
    const maxMinutes = Math.max(
      1,
      ...dailyData.map((d) => d.totalMinutes),
    );
    const chartHeight = 208;

    return (
      <div
        className="grid items-end gap-2 sm:gap-5"
        style={{
          gridTemplateColumns: `repeat(${Math.max(dailyData.length, 1)}, minmax(0, 1fr))`,
        }}
      >
        {dailyData.map((d) => {
          const totalHeight =
            d.totalMinutes > 0
              ? Math.max(6, (d.totalMinutes / maxMinutes) * chartHeight)
              : 0;

          const physicalHeight =
            d.totalMinutes > 0
              ? (d.physicalMinutes / d.totalMinutes) * totalHeight
              : 0;

          const digitalHeight =
            d.totalMinutes > 0
              ? (d.digitalMinutes / d.totalMinutes) * totalHeight
              : 0;

          return (
            <div
              key={d.dayKey}
              className="min-w-0 flex flex-col items-center justify-end gap-2"
            >
              <span className="text-[10px] sm:text-xs font-semibold text-secondary tabular-nums whitespace-nowrap">
                {d.totalMinutes}m
              </span>

              <div
                className="w-full max-w-12 h-[208px] flex items-end rounded-t-lg rounded-b-md overflow-hidden border-b border-outline-variant/30 relative"
                title={`${d.dayName}: ${d.totalMinutes} menit`}
              >
                <div
                  className={`w-full flex flex-col-reverse overflow-hidden rounded-t-lg transition-all duration-300 ${
                    d.isToday && d.totalMinutes > 0
                      ? 'ring-2 ring-primary/30'
                      : ''
                  }`}
                  style={{ height: `${totalHeight}px` }}
                >
                  {digitalHeight > 0 && (
                    <div
                      className="w-full bg-primary-container"
                      style={{ height: `${digitalHeight}px` }}
                      title={`E-Book Digital: ${d.digitalMinutes} menit`}
                    />
                  )}

                  {physicalHeight > 0 && (
                    <div
                      className="w-full bg-inverse-primary"
                      style={{ height: `${physicalHeight}px` }}
                      title={`Buku Fisik: ${d.physicalMinutes} menit`}
                    />
                  )}
                </div>
              </div>

              <span
                className={`text-[10px] sm:text-xs ${
                  d.isToday
                    ? 'font-bold text-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                {d.dayName}
              </span>
            </div>
          );
        })}
      </div>
    );
  })()}
</div>


        {/* Methodology Note */}
        <div className="mt-4 pt-4 border-t border-outline-variant/15 flex items-start gap-2.5 text-secondary text-xs">
          <span className="material-symbols-outlined text-[18px] text-secondary mt-0.5">
            verified_user
          </span>
          <p>
            <span className="font-semibold text-primary">Data integritas:</span> Durasi digital
            tercatat otomatis dari e-book reader. Durasi & halaman fisik dicatat mandiri oleh
            pembaca.
          </p>
        </div>
      </section>

      {/* ================= Reading History & Mini Shelf ================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Riwayat Sesi Membaca */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-headline text-primary font-medium">
                Riwayat Sesi Membaca
              </h2>
              <p className="text-xs text-on-surface-variant">
                Aktivitas terkini digital dan log buku cetak
              </p>
            </div>

            {/* Quick View Toggle */}
            <div className="flex items-center gap-1.5 text-xs bg-surface-container p-1 rounded-lg">
              <button
                onClick={() => setShowEmptyView(false)}
                className={`px-2.5 py-1 rounded font-semibold transition-all cursor-pointer ${
                  !showEmptyView
                    ? 'bg-surface-container-lowest text-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Semua ({sessions.filter((sess) => sess.type === 'digital').length + cloudLogs.length})
              </button>
              <button
                onClick={() => setShowEmptyView(true)}
                className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                  showEmptyView
                    ? 'bg-surface-container-lowest text-primary font-semibold shadow-xs'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Pratinjau Kosong
              </button>
            </div>
          </div>

          {/* History Item Cards Container */}
          {showEmptyView ? (
            <div className="p-10 rounded-2xl bg-surface-container-lowest border border-dashed border-outline-variant/60 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center text-primary mb-3 shadow-xs">
                <span className="material-symbols-outlined text-[28px]">spa</span>
              </div>
              <h4 className="text-lg font-headline text-primary mb-1 font-semibold">
                Belum Ada Aktivitas Membaca di Periode Ini
              </h4>
              <p className="text-sm text-on-surface-variant max-w-md mb-6 leading-relaxed">
                Setiap lembar adalah ruang hening pribadi Anda. Mulai dari satu halaman hari ini
                tanpa tergesa-gesa.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => onNavigate('/reader/filosofi-teras')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">menu_book</span>
                  <span>Mulai Membaca E-Book</span>
                </button>
                <button
                  onClick={() => onOpenPhysicalLog()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-primary/20 text-primary text-xs font-semibold hover:bg-surface-container transition-all active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">edit_note</span>
                  <span>Catat Buku Fisik</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {/* Prototype demonstration indicator */}
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/20 text-secondary text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-primary">science</span>
                </div>
                <span className="text-[11px] text-outline">
                  Periode: {period === 'minggu' ? 'Minggu Ini' : period === 'bulan' ? 'Bulan Ini' : 'Sepanjang Waktu'}
                </span>
              </div>

              {/* Dynamic list of recorded sessions */}
              {sessions
                .filter((sess) => sess.type === 'digital')
                .map((sess) => {
                const isDigital = sess.type === 'digital';
                const pageDelta = Math.max(1, sess.endPage - sess.startPage);

                return (
                  <div
                    key={sess.id}
                    className={`p-5 rounded-2xl bg-surface-container-lowest border shadow-xs hover:border-secondary/30 transition-all flex flex-col gap-3 relative overflow-hidden ${
                      isDigital
                        ? 'border-outline-variant/20'
                        : 'border-outline-variant/20 pl-6'
                    }`}
                  >
                    {!isDigital && (
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-tertiary-container"></div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-14 rounded-lg flex-shrink-0 flex items-center justify-center border ${
                            isDigital
                              ? 'bg-surface-container text-primary border-outline-variant/30'
                              : 'bg-tertiary-fixed/40 text-tertiary border-tertiary/20'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[24px]">
                            {isDigital ? 'tablet_mac' : 'menu_book'}
                          </span>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-base font-headline font-semibold text-primary leading-tight">
                              {sess.bookTitle}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                isDigital
                                  ? 'bg-secondary-container text-primary'
                                  : 'bg-tertiary-fixed text-tertiary'
                              }`}
                            >
                              {isDigital ? (
                                <>
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                  E-Book Digital
                                </>
                              ) : (
                                'Buku Fisik'
                              )}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-surface-container text-secondary">
                              <span className="material-symbols-outlined text-[13px]">
                                {isDigital ? 'sync' : 'edit'}
                              </span>
                              {isDigital ? 'Sinkronisasi Otomatis' : 'Log Mandiri'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary">
                            <span>{new Date(sess.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Tadi'}</span>
                            <span>•</span>
                            <span className="font-semibold text-primary">
                              {sess.durationMinutes} menit
                            </span>
                            <span>•</span>
                            <span>
                              {sess.chapterTitle} (Hal. {sess.startPage} → {sess.endPage})
                              {!isDigital && (
                                <strong className="text-tertiary font-semibold ml-1">
                                  (+{pageDelta} hal)
                                </strong>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center flex-shrink-0">
                        {isDigital ? (
                          <button
                            onClick={() => onNavigate(`/reader/${sess.bookId}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-primary/20 text-primary text-xs font-semibold hover:bg-surface-container transition-all active:scale-95 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]">menu_book</span>
                            <span>Lanjutkan Membaca</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenPhysicalLog(sess.bookId, sess.bookTitle)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-tertiary/20 text-tertiary hover:bg-tertiary-fixed/30 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]">edit_note</span>
                            <span>Lanjutkan Catatan</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Reflection Note */}
                    {sess.reflectionNote && (
                      <div className="mt-1 pl-4 py-2 border-l-2 border-tertiary-container/40 bg-surface-container-low/40 rounded-r-lg">
                        <p className="text-xs italic text-on-surface-variant">
                          “{sess.reflectionNote}”
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}

                

{/* Riwayat catatan mandiri */}
{cloudLogs.map((log) => (
  <div
    key={log.id}
    className="relative overflow-hidden p-5 pl-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs hover:border-secondary/30 transition-all flex flex-col gap-3"
  >
    {/* Aksen cokelat */}
    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#82501F]" />

    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        {/* Kotak ikon: ukuran sama dengan kartu Otomatis */}
        <div className="w-12 h-14 rounded-lg flex-shrink-0 flex items-center justify-center border border-[#D9C4B0] bg-[#FFF3E8] text-[#75420F]">
          <span className="material-symbols-outlined text-[24px]">
            menu_book
          </span>
        </div>

        <div>
          {/* Judul dan label */}
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="text-base font-headline font-semibold text-primary leading-tight">
              {log.book_title}
            </h3>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FBE0C8] text-[#713D13]">
              Buku Fisik
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[#E6F0E5] text-[#456B58]">
              <span className="material-symbols-outlined text-[13px]">
                edit
              </span>
              Log Mandiri
            </span>
          </div>

          {/* Informasi: ukuran dan jarak sama dengan kartu Otomatis */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary">
            <span>
              {new Date(log.read_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>

            <span>•</span>

            <span className="font-semibold text-primary">
              {log.duration_minutes} menit
            </span>

            <span>•</span>

            <span>
              {log.pages_read} halaman dibaca
            </span>
          </div>

          {/* Catatan refleksi */}
          {log.notes && (
            <div className="mt-1 pl-4 py-2 border-l-2 border-tertiary-container/40 bg-surface-container-low/40 rounded-r-lg">
              <p className="text-xs italic text-on-surface-variant">
                “{log.notes}”
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tombol: ukuran sama dengan tombol Otomatis */}
      <div className="flex items-center gap-2 self-start sm:self-center flex-shrink-0">
        <button
          type="button"
          onClick={() => onOpenPhysicalLog(undefined, log.book_title)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D9CFC4] text-[#75420F] text-xs font-semibold hover:bg-[#FFF8F0] transition-all active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">
            edit_note
          </span>
          <span>Lanjutkan Catatan</span>
        </button>
      </div>
    </div>
  </div>
))}


            </div>
          )}
        </div>

        {/* Right Column: Mini Book In Progress Card & Sanctuary Quote */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Mini Book In Progress Card */}
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs">
            <span className="text-xs font-semibold text-secondary block mb-3 uppercase tracking-wider">
              Sedang Dibaca Saat Ini
            </span>
            <div className="flex gap-4 items-center mb-4">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB5O4-WsuQFiYTq88Ail1uylPQqIx-yMMmdLbUsmhsXlqdw9jzr7ZeZAmWKvDH05UJjJr6I4Asbzh6RH7bfV_V0cLX3L-awPjZe_cOPDd5nGMtGn8hlgJVRSzFBjyQbuaarYz1yX6swtvF42mTDy9f8P_PkU9QpWACm1vELgnnHUbXbOsLGukGksf_FYSqCmtvtCEg8cdhclFKUKWvBObvSwEcyKPdoIf_SOoU0yY4Q"
                alt="Bumi Manusia"
                className="w-16 h-22 rounded-lg object-cover shadow-sm border border-outline-variant/30"
              />
              <div>
                <h4 className="text-base font-headline font-semibold text-primary leading-tight">
                  Bumi Manusia
                </h4>
                <p className="text-xs text-secondary mt-0.5">Pramoedya Ananta Toer</p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-tertiary-fixed text-tertiary">
                  <span>Buku Cetak Fisik</span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-secondary">
                <span>Kemajuan Buku</span>
                <span className="font-semibold text-primary">Hal. 155 / 535 (29%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                <div className="h-full bg-primary-container rounded-full" style={{ width: '29%' }}></div>
              </div>
            </div>

            <button
              onClick={() => onOpenPhysicalLog('bumi-manusia', 'Bumi Manusia')}
              className="w-full mt-5 py-2.5 px-3 rounded-xl border border-primary/20 text-primary text-xs font-semibold hover:bg-surface-container transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">playlist_add</span>
              <span>Lanjutkan Catatan Ini</span>
            </button>
          </div>

          {/* Gentle Habit Sanctuary Card */}
          <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary font-bold text-xs">
              <span className="material-symbols-outlined text-[20px]">spa</span>
              <span>Ritme Santai</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              “Membaca bukanlah perlombaan jumlah halaman atau kecepatan skimming. Satu alinea yang
              menancap di batin jauh lebih berharga daripada beribu bab yang terlupakan.”
            </p>
            <span className="text-[11px] text-secondary italic">— Catatan Kurator RumaBaca</span>
          </div>
        </div>
      </section>

      {/* Footer Ethical Note */}
      <footer className="mt-8 pt-6 border-t border-outline-variant/20 flex items-start sm:items-center gap-3 text-secondary text-xs">
        <span className="material-symbols-outlined text-[20px] text-secondary flex-shrink-0 mt-0.5 sm:mt-0">
          info
        </span>
        <p>
          RumaBaca menghargai kehadiran Anda bersama buku. Posisi halaman menunjukkan riwayat
          keterbukaan teks dan bukan verifikasi kecepatan atau daya tangkap kata demi kata.
        </p>
      </footer>
    </div>
  );
};
