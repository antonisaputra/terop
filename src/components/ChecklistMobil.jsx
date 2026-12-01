import { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Info,
  Loader2,
  Lock,
  MapPin,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  StickyNote,
  Truck,
  X
} from 'lucide-react';
import { useChecklistOrder } from '../hooks/useChecklistOrder';
import { useToast } from '../hooks/useToast';

// Konfigurasi fisika pegas standar enterprise untuk pantulan alami
const SPRING_PHYSICS = {
  type: 'spring',
  stiffness: 400,
  damping: 25
};

const ORDER_STATUS_META = {
  pending: {
    label: 'Menunggu Muat',
    className: 'bg-slate-100 text-slate-700 border-slate-200'
  },
  loading: {
    label: 'Proses Muat',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  ready: {
    label: 'Siap Berangkat',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  delivered: {
    label: 'Dalam Perjalanan',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  }
};

const TOAST_TONE_STYLES = {
  success: {
    container: 'border-emerald-200/80 bg-white/85 text-slate-900',
    iconWrap: 'bg-emerald-100 text-emerald-600',
    Icon: CheckCircle2
  },
  info: {
    container: 'border-indigo-200/80 bg-white/85 text-slate-900',
    iconWrap: 'bg-indigo-100 text-indigo-600',
    Icon: Info
  },
  error: {
    container: 'border-rose-200/80 bg-white/90 text-rose-950',
    iconWrap: 'bg-rose-100 text-rose-600',
    Icon: AlertCircle
  }
};

/**
 * Notifikasi toast melayang di bagian atas layar dengan blur glassmorphism.
 */
function ToastBanner({ toast, onDismiss }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -32, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.94 }}
          transition={SPRING_PHYSICS}
          role="status"
          aria-live="polite"
          className="fixed top-4 inset-x-4 z-50 mx-auto max-w-md"
        >
          {(() => {
            const style = TOAST_TONE_STYLES[toast.tone] || TOAST_TONE_STYLES.info;
            const ToastIcon = style.Icon;
            return (
              <div
                className={`flex items-center gap-3 rounded-2xl border p-3.5 shadow-xl shadow-slate-900/10 backdrop-blur-xl ${style.container}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}
                >
                  <ToastIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{toast.title}</p>
                  {toast.description && (
                    <p className="truncate text-xs font-medium text-slate-500">
                      {toast.description}
                    </p>
                  )}
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={onDismiss}
                  aria-label="Tutup notifikasi"
                  className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            );
          })()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Blok shimmer reusable untuk Skeleton Loader.
 */
function ShimmerBlock({ className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-slate-200/75 ${className}`}>
      <motion.div
        aria-hidden="true"
        initial={{ x: '-100%' }}
        animate={{ x: '100%' }}
        transition={{ repeat: Infinity, duration: 1.25, ease: 'linear' }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent"
      />
    </div>
  );
}

/**
 * Skeleton Loader saat data checklist atau order sedang di-fetch dari backend.
 */
function ChecklistSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-label="Memuat data checklist">
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShimmerBlock className="h-10 w-10 rounded-xl" />
            <div className="flex flex-col gap-2">
              <ShimmerBlock className="h-3 w-28" />
              <ShimmerBlock className="h-4 w-40" />
            </div>
          </div>
          <ShimmerBlock className="h-7 w-14 rounded-full" />
        </div>
        <ShimmerBlock className="h-3 w-full rounded-full" />
      </div>

      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <ShimmerBlock className="mb-2 h-5 w-48" />
        <ShimmerBlock className="mb-4 h-3.5 w-36" />
        <ShimmerBlock className="h-12 w-full rounded-2xl" />
      </div>

      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="flex items-center gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm"
        >
          <ShimmerBlock className="h-12 w-12 shrink-0 rounded-2xl" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <ShimmerBlock className="h-4 w-44" />
              <ShimmerBlock className="h-6 w-16 rounded-xl" />
            </div>
            <ShimmerBlock className="h-3 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Empty State dengan ilustrasi SVG kustom & Call to Action yang jelas.
 */
function EmptyChecklistState({ title, description, ctaLabel, onCtaClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={SPRING_PHYSICS}
      className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white/85 px-6 py-10 text-center shadow-sm"
    >
      {/* Ilustrasi SVG Kustom Bak Mobil & Kargo Terop */}
      <svg
        viewBox="0 0 160 110"
        className="mb-4 h-28 w-40 text-indigo-600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="80" cy="96" rx="56" ry="7" className="fill-indigo-100/80" />
        <rect
          x="24"
          y="36"
          width="74"
          height="46"
          rx="12"
          className="fill-indigo-50 stroke-indigo-300"
          strokeWidth="2.5"
        />
        <path
          d="M98 50H122C128.627 50 134 55.3726 134 62V82H98V50Z"
          className="fill-violet-100 stroke-indigo-400"
          strokeWidth="2.5"
        />
        <path
          d="M105 56H120C123.314 56 126 58.6863 126 62V67H105V56Z"
          className="fill-white stroke-indigo-300"
          strokeWidth="2"
        />
        <rect x="38" y="22" width="24" height="22" rx="6" className="fill-white stroke-indigo-400" strokeWidth="2.5" />
        <rect x="66" y="26" width="22" height="18" rx="6" className="fill-violet-50 stroke-violet-400" strokeWidth="2.5" />
        <circle cx="48" cy="84" r="10" className="fill-white stroke-indigo-600" strokeWidth="3.5" />
        <circle cx="48" cy="84" r="3.5" className="fill-indigo-600" />
        <circle cx="116" cy="84" r="10" className="fill-white stroke-indigo-600" strokeWidth="3.5" />
        <circle cx="116" cy="84" r="3.5" className="fill-indigo-600" />
        <path
          d="M46 33L50 37L56 29"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-slate-500">
        {description}
      </p>

      {ctaLabel && onCtaClick && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          transition={SPRING_PHYSICS}
          onClick={onCtaClick}
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition-shadow hover:shadow-indigo-600/30"
        >
          {ctaLabel}
        </motion.button>
      )}
    </motion.div>
  );
}

/**
 * Efek teks tercoret dari kiri ke kanan saat barang sudah masuk mobil.
 */
function AnimatedStrikethrough({ text, active }) {
  return (
    <span className="relative inline-block leading-snug">
      <span>{text}</span>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ scaleX: active ? 1 : 0, opacity: active ? 1 : 0 }}
        transition={SPRING_PHYSICS}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 origin-left rounded-full bg-emerald-700/70"
      />
    </span>
  );
}

/**
 * Header Progress Bar dengan pantulan pegas dan indikator persentase.
 */
function LoadingProgressHeader({ loaded, total, percentage, isComplete }) {
  return (
    <div className="sticky top-20 z-20 rounded-3xl border border-slate-200/80 bg-white/85 p-4 shadow-sm backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${
              isComplete
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-indigo-50 text-indigo-600'
            }`}
          >
            {isComplete ? (
              <PackageCheck className="h-5 w-5" />
            ) : (
              <Truck className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Muatan Bak Mobil
            </p>
            <p className="text-sm font-extrabold text-slate-900">
              {loaded} dari {total} barang dimuat
            </p>
          </div>
        </div>

        <motion.span
          key={percentage}
          initial={{ scale: 0.85, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING_PHYSICS}
          className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold tabular-nums ${
            isComplete
              ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
              : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80'
          }`}
        >
          {percentage}%
        </motion.span>
      </div>

      <div
        className="h-3 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 ring-1 ring-inset ring-slate-200/70"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={`h-full rounded-full ${
            isComplete
              ? 'bg-gradient-to-r from-emerald-500 to-lime-400'
              : 'bg-gradient-to-r from-indigo-600 to-violet-500'
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={SPRING_PHYSICS}
        />
      </div>
    </div>
  );
}

/**
 * Kartu ringkasan order pengiriman pelanggan.
 */
function OrderSummaryCard({ order }) {
  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_PHYSICS}
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-extrabold tracking-tight text-slate-900">
            {order.customer_name}
          </h2>
          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-600" />
            <span>Jadwal Acara: {order.event_date}</span>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${meta.className}`}
        >
          {meta.label}
        </span>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <span>{order.address}</span>
      </div>

      {order.notes && (
        <div className="mt-2.5 flex items-start gap-2.5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-indigo-950">
          <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <span>{order.notes}</span>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Kartu item checklist dengan target sentuh luas (>= 48x48px) & spring micro-interactions.
 */
function ChecklistItemCard({ item, index, isSaving, isLocked, onToggle }) {
  const isLoaded = Boolean(item.is_loaded);

  const handleKeyDown = (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!isSaving && !isLocked) onToggle(item);
    }
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ ...SPRING_PHYSICS, delay: Math.min(index * 0.05, 0.32) }}
      whileTap={!isLocked ? { scale: 0.95 } : undefined}
      role="checkbox"
      aria-checked={isLoaded}
      aria-disabled={isSaving || isLocked}
      tabIndex={0}
      onClick={() => !isSaving && !isLocked && onToggle(item)}
      onKeyDown={handleKeyDown}
      className={`group flex min-h-20 select-none items-center gap-4 rounded-3xl border-2 p-4 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
        isLocked ? 'cursor-default' : 'cursor-pointer'
      } ${
        isLoaded
          ? 'border-emerald-300/90 bg-emerald-50/70 shadow-none'
          : 'border-slate-200/80 bg-white shadow-sm hover:border-indigo-300 hover:shadow-md'
      }`}
    >
      {/* Tap Target Checkbox Minimal 48x48px (h-12 w-12) */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center">
        <motion.div
          animate={{
            backgroundColor: isLoaded ? '#10b981' : '#ffffff',
            borderColor: isLoaded ? '#059669' : '#cbd5e1',
            scale: isLoaded ? [1, 1.15, 1] : 1
          }}
          transition={SPRING_PHYSICS}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 shadow-xs"
        >
          <AnimatePresence mode="wait">
            {isSaving ? (
              <motion.span
                key="saving"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
              </motion.span>
            ) : isLoaded ? (
              <motion.span
                key="checked"
                initial={{ scale: 0, rotate: -25 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 20 }}
                transition={SPRING_PHYSICS}
              >
                <Check className="h-6 w-6 stroke-[3] text-white" />
              </motion.span>
            ) : (
              <motion.span
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-3 w-3 rounded-sm bg-slate-200 transition-colors group-hover:bg-indigo-200"
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Nama Barang, Jumlah & Status */}
      <div
        className={`min-w-0 flex-1 transition-opacity duration-200 ${
          isLoaded ? 'opacity-75' : 'opacity-100'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-base font-bold text-slate-900">
            <AnimatedStrikethrough text={item.name} active={isLoaded} />
          </p>

          <span
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold tabular-nums transition-colors ${
              isLoaded
                ? 'bg-emerald-200/70 text-emerald-900'
                : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70'
            }`}
          >
            {item.quantity} {item.unit}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">
            {item.category}
          </span>

          <span
            className={`font-bold ${
              isSaving
                ? 'text-indigo-600'
                : isLoaded
                ? 'text-emerald-700'
                : 'text-slate-400'
            }`}
          >
            {isSaving
              ? 'Menyimpan...'
              : isLoaded
              ? 'Sudah di bak mobil'
              : 'Tap untuk muat'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Komponen Utama: ChecklistMobil (Enterprise Grade)
 * Menggabungkan Spring Physics, Skeleton Loader, SVG Empty State, & Toast Notifications.
 */
export default function ChecklistMobil({
  selectedOrderId,
  onSelectOrderId,
  onRequestCreateOrder
}) {
  const [filterMode, setFilterMode] = useState('all');
  const { toast, showToast, dismissToast } = useToast();

  const {
    orders,
    orderDetail,
    items,
    stats,
    isLocked,
    loadingList,
    loadingDetail,
    savingItemId,
    bulkUpdating,
    lockingOrder,
    error,
    refresh,
    toggleItem,
    toggleAllItems,
    lockAndDepart
  } = useChecklistOrder({
    selectedOrderId,
    onSelectOrderId,
    onNotify: showToast
  });

  const filterTabs = useMemo(
    () => [
      { id: 'all', label: `Semua (${stats.total})` },
      { id: 'pending', label: `Belum (${stats.pending})` },
      { id: 'loaded', label: `Dimuat (${stats.loaded})` }
    ],
    [stats.total, stats.pending, stats.loaded]
  );

  const filteredItems = useMemo(() => {
    if (filterMode === 'pending') return items.filter((it) => !it.is_loaded);
    if (filterMode === 'loaded') return items.filter((it) => it.is_loaded);
    return items;
  }, [items, filterMode]);

  const showFloatingDepartCta = stats.isComplete && !isLocked;

  const emptyStateConfig = useMemo(() => {
    if (orders.length === 0) {
      return {
        title: 'Belum Ada Order Pengiriman',
        description:
          'Buat order penyewaan terop terlebih dahulu agar kru dapat melakukan checklist muat barang.',
        ctaLabel: 'Buat Order Sekarang',
        onCtaClick: onRequestCreateOrder
      };
    }
    if (filterMode === 'pending') {
      return {
        title: 'Semua Barang Sudah Dimuat!',
        description:
          'Tidak ada barang tersisa di gudang untuk order ini. Anda bisa mengunci order dan berangkat.',
        ctaLabel: 'Lihat Semua Barang',
        onCtaClick: () => setFilterMode('all')
      };
    }
    if (filterMode === 'loaded') {
      return {
        title: 'Belum Ada Barang di Bak Mobil',
        description:
          'Mulai muat perlengkapan terop dan tap kartu barang untuk menandai barang yang sudah masuk.',
        ctaLabel: 'Mulai Checklist Barang',
        onCtaClick: () => setFilterMode('all')
      };
    }
    return {
      title: 'Daftar Barang Masih Kosong',
      description: 'Order ini belum memiliki item perlengkapan terop yang perlu dimuat.',
      ctaLabel: 'Muat Ulang Data',
      onCtaClick: refresh
    };
  }, [orders.length, filterMode, onRequestCreateOrder, refresh]);

  return (
    <MotionConfig reducedMotion="user">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      <section className={`flex flex-col gap-4 ${showFloatingDepartCta ? 'pb-24' : 'pb-4'}`}>
        {/* Pemilih Order Pengiriman */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <label
            htmlFor="checklist-order-select"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Order Pengiriman Aktif
          </label>
          <div className="flex items-center gap-3">
            <select
              id="checklist-order-select"
              value={selectedOrderId || ''}
              onChange={(e) => onSelectOrderId?.(Number(e.target.value))}
              disabled={loadingList || orders.length === 0}
              className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            >
              {orders.length === 0 && <option value="">Belum ada order</option>}
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.event_date} — {order.customer_name} ({order.loaded_items}/
                  {order.total_items})
                </option>
              ))}
            </select>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={SPRING_PHYSICS}
              onClick={refresh}
              disabled={!selectedOrderId || loadingDetail}
              aria-label="Muat ulang checklist"
              className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
            >
              <RefreshCw className={`h-5 w-5 ${loadingDetail ? 'animate-spin' : ''}`} />
            </motion.button>
          </div>
        </div>

        {/* Inline Error Alert jika API gagal */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_PHYSICS}
              className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Skeleton State */}
        {(loadingList || (loadingDetail && !orderDetail)) && <ChecklistSkeleton />}

        {/* Empty State saat belum ada order */}
        {!loadingList && !loadingDetail && orders.length === 0 && (
          <EmptyChecklistState {...emptyStateConfig} />
        )}

        {/* Konten Checklist Utama */}
        {!loadingList && orderDetail && (
          <>
            <LoadingProgressHeader
              loaded={stats.loaded}
              total={stats.total}
              percentage={stats.percentage}
              isComplete={stats.isComplete}
            />

            <OrderSummaryCard order={orderDetail} />

            {isLocked && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING_PHYSICS}
                className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-900"
              >
                <Lock className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>Order sudah dikunci &amp; mobil dalam perjalanan menuju lokasi acara.</span>
              </motion.div>
            )}

            {/* Filter Pills & Aksi Cepat (Tap target minimal 48px) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex items-center gap-1 rounded-2xl bg-slate-200/75 p-1"
                role="tablist"
                aria-label="Filter status barang"
              >
                {filterTabs.map((tab) => {
                  const isActive = filterMode === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      whileTap={{ scale: 0.95 }}
                      transition={SPRING_PHYSICS}
                      onClick={() => setFilterMode(tab.id)}
                      className={`relative min-h-12 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                        isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="checklist-filter-pill"
                          transition={SPRING_PHYSICS}
                          className="absolute inset-0 rounded-xl bg-white shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_PHYSICS}
                  disabled={bulkUpdating || isLocked || stats.loaded === stats.total}
                  onClick={() => toggleAllItems(true)}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 text-xs font-bold text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-40"
                >
                  <CheckCheck className="h-4 w-4" />
                  <span>Semua</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_PHYSICS}
                  disabled={bulkUpdating || isLocked || stats.loaded === 0}
                  onClick={() => toggleAllItems(false)}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </motion.button>
              </div>
            </div>

            {/* Daftar Checklist dengan Spring Stagger Effect */}
            <div className="flex flex-col gap-3" role="list" aria-label="Daftar barang terop">
              <AnimatePresence mode="popLayout">
                {filteredItems.length === 0 ? (
                  <EmptyChecklistState key={`empty-${filterMode}`} {...emptyStateConfig} />
                ) : (
                  filteredItems.map((item, index) => (
                    <ChecklistItemCard
                      key={`${orderDetail.id}-${item.order_item_id}`}
                      item={item}
                      index={index}
                      isSaving={savingItemId === item.order_item_id}
                      isLocked={isLocked}
                      onToggle={toggleItem}
                    />
                  ))
                )}
              </AnimatePresence>
            </div>
          </>
        )}

        {/* Floating CTA "🚀 Kunci Order & Berangkat" saat 100% Termuat */}
        <AnimatePresence>
          {showFloatingDepartCta && (
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.94 }}
              transition={SPRING_PHYSICS}
              className="fixed bottom-24 inset-x-4 z-40 mx-auto max-w-lg pb-safe"
            >
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.03, 1], opacity: [0.45, 0.18, 0.45] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0 rounded-2xl bg-emerald-400 blur-md"
              />

              <motion.button
                type="button"
                disabled={lockingOrder}
                animate={{ scale: [1, 1.015, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                whileTap={{ scale: 0.95 }}
                onClick={lockAndDepart}
                className="relative flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-green-500 to-lime-400 px-6 text-base font-extrabold tracking-tight text-slate-950 shadow-xl shadow-emerald-600/30 ring-2 ring-white/80 disabled:opacity-70"
              >
                {lockingOrder ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Mengunci Order...</span>
                  </>
                ) : (
                  <span>🚀 Kunci Order &amp; Berangkat</span>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
