import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCheck,
  Lock,
  MapPin,
  PackageCheck,
  RotateCcw,
  StickyNote,
  Truck
} from 'lucide-react';
import { PAGE_VARIANTS, SPRING_PHYSICS } from '../constants/motion';
import { useTeropData } from '../context/TeropContext';
import EmptyState from '../components/ui/EmptyState';
import { ListSkeleton } from '../components/ui/ShimmerSkeleton';

const STATUS_META = {
  pending: { label: 'Menunggu Muat', className: 'bg-slate-100 text-slate-700 border-slate-200' },
  loading: { label: 'Proses Muat', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  ready: { label: 'Siap Berangkat', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  delivered: { label: 'Dalam Perjalanan', className: 'bg-emerald-100 text-emerald-800 border-emerald-300' }
};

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
 * Halaman 1: Checklist Muat Barang ke Mobil (Route: /)
 */
export default function ChecklistMobil() {
  const navigate = useNavigate();
  const {
    orders,
    activeOrder,
    selectedOrderId,
    setSelectedOrderId,
    isInitialLoading,
    toggleChecklistItem,
    toggleAllChecklist,
    lockOrderAndDepart
  } = useTeropData();

  const [filterMode, setFilterMode] = useState('all');

  const items = activeOrder?.items || [];
  const totalCount = items.length;
  const loadedCount = items.filter((it) => it.is_loaded).length;
  const pendingCount = totalCount - loadedCount;
  const percentage = totalCount > 0 ? Math.round((loadedCount / totalCount) * 100) : 0;
  const isComplete = totalCount > 0 && loadedCount === totalCount;
  const isLocked = activeOrder?.status === 'delivered';
  const showFloatingCta = isComplete && !isLocked;

  const filteredItems = useMemo(() => {
    if (filterMode === 'pending') return items.filter((it) => !it.is_loaded);
    if (filterMode === 'loaded') return items.filter((it) => it.is_loaded);
    return items;
  }, [items, filterMode]);

  const filterTabs = [
    { id: 'all', label: `Semua (${totalCount})` },
    { id: 'pending', label: `Belum (${pendingCount})` },
    { id: 'loaded', label: `Sudah (${loadedCount})` }
  ];

  const statusMeta = STATUS_META[activeOrder?.status] || STATUS_META.pending;

  return (
    <motion.div
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`flex flex-col gap-4 ${showFloatingCta ? 'pb-24' : 'pb-4'}`}
    >
      {isInitialLoading ? (
        <ListSkeleton count={4} />
      ) : !activeOrder ? (
        <EmptyState
          title="Belum Ada Order Pengiriman"
          description="Buat order penyewaan terop terlebih dahulu agar kru dapat memulai checklist muat barang."
          ctaLabel="Buat Order Baru"
          onCtaClick={() => navigate('/order')}
        />
      ) : (
        <>
          {/* Pemilih Order */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <label
              htmlFor="active-order-select"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Order Pengiriman Aktif
            </label>
            <select
              id="active-order-select"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(Number(e.target.value))}
              className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            >
              {orders.map((order) => {
                const doneCount = order.items.filter((i) => i.is_loaded).length;
                return (
                  <option key={order.id} value={order.id}>
                    {order.event_date} — {order.customer_name} ({doneCount}/{order.items.length})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Sticky Progress Header */}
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
                  {isComplete ? <PackageCheck className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Progress Muat Mobil
                  </p>
                  <p className="text-sm font-extrabold text-slate-900">
                    {loadedCount} dari {totalCount} barang dimuat
                  </p>
                </div>
              </div>

              <motion.span
                key={percentage}
                initial={{ scale: 0.85 }}
                animate={{ scale: 1 }}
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

          {/* Ringkasan Pelanggan */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-extrabold text-slate-900">
                  {activeOrder.customer_name}
                </h2>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Calendar className="h-4 w-4 shrink-0 text-indigo-600" />
                  <span>Acara: {activeOrder.event_date}</span>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.className}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <span>{activeOrder.address}</span>
            </div>

            {activeOrder.notes && (
              <div className="mt-2.5 flex items-start gap-2.5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-indigo-950">
                <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>{activeOrder.notes}</span>
              </div>
            )}
          </div>

          {isLocked && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-900">
              <Lock className="h-5 w-5 shrink-0 text-emerald-700" />
              <span>Order sudah dikunci &amp; mobil dalam perjalanan menuju lokasi.</span>
            </div>
          )}

          {/* Filter & Aksi Cepat */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-2xl bg-slate-200/75 p-1" role="tablist">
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
                disabled={isLocked || loadedCount === totalCount}
                onClick={() => toggleAllChecklist(activeOrder.id, true)}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 text-xs font-bold text-indigo-700 disabled:opacity-40"
              >
                <CheckCheck className="h-4 w-4" />
                <span>Semua</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={SPRING_PHYSICS}
                disabled={isLocked || loadedCount === 0}
                onClick={() => toggleAllChecklist(activeOrder.id, false)}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 disabled:opacity-40"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </motion.button>
            </div>
          </div>

          {/* Daftar Kartu Barang */}
          <div className="flex flex-col gap-3" role="list">
            <AnimatePresence mode="popLayout">
              {filteredItems.length === 0 ? (
                <EmptyState
                  key={`empty-${filterMode}`}
                  title={
                    filterMode === 'pending'
                      ? 'Semua Barang Sudah Dimuat!'
                      : 'Belum Ada Barang di Bak Mobil'
                  }
                  description={
                    filterMode === 'pending'
                      ? 'Semua perlengkapan terop sudah terverifikasi masuk mobil.'
                      : 'Tap kartu barang untuk menandai barang yang sudah masuk mobil.'
                  }
                  ctaLabel="Tampilkan Semua Barang"
                  onCtaClick={() => setFilterMode('all')}
                />
              ) : (
                filteredItems.map((item, index) => {
                  const isLoaded = Boolean(item.is_loaded);
                  return (
                    <motion.div
                      key={`${activeOrder.id}-${item.order_item_id}`}
                      layout="position"
                      initial={{ opacity: 0, y: 18, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.14 } }}
                      transition={{ ...SPRING_PHYSICS, delay: Math.min(index * 0.05, 0.3) }}
                      whileTap={!isLocked ? { scale: 0.95 } : undefined}
                      role="checkbox"
                      aria-checked={isLoaded}
                      tabIndex={0}
                      onClick={() => toggleChecklistItem(activeOrder.id, item.order_item_id)}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          toggleChecklistItem(activeOrder.id, item.order_item_id);
                        }
                      }}
                      className={`group flex min-h-20 select-none items-center gap-4 rounded-3xl border-2 p-4 transition-colors duration-200 ${
                        isLocked ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        isLoaded
                          ? 'border-emerald-300/90 bg-emerald-50/70'
                          : 'border-slate-200/80 bg-white shadow-sm hover:border-indigo-300'
                      }`}
                    >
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
                            {isLoaded ? (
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
                              <span className="h-3 w-3 rounded-sm bg-slate-200 group-hover:bg-indigo-200" />
                            )}
                          </AnimatePresence>
                        </motion.div>
                      </div>

                      <div
                        className={`min-w-0 flex-1 transition-opacity ${
                          isLoaded ? 'opacity-75' : 'opacity-100'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-base font-bold text-slate-900">
                            <AnimatedStrikethrough text={item.name} active={isLoaded} />
                          </p>
                          <span
                            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold tabular-nums ${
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
                              isLoaded ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {isLoaded ? 'Sudah di bak mobil' : 'Tap untuk muat'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Floating CTA "Kunci Order & Berangkat" saat Progress 100% */}
      <AnimatePresence>
        {showFloatingCta && (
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
              animate={{ scale: [1, 1.015, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => lockOrderAndDepart(activeOrder.id)}
              className="relative flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-green-500 to-lime-400 px-6 text-base font-extrabold text-slate-950 shadow-xl shadow-emerald-600/30 ring-2 ring-white/80"
            >
              <span>🚀 Kunci Order &amp; Berangkat</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
