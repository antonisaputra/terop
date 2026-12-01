import { motion } from 'framer-motion';

export function ShimmerBlock({ className = '' }) {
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
 * Skeleton loader modular untuk halaman daftar kartu (Checklist / Master Data).
 */
export function ListSkeleton({ count = 4 }) {
  return (
    <div className="flex flex-col gap-4" aria-label="Memuat data">
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <ShimmerBlock className="mb-3 h-4 w-32" />
        <ShimmerBlock className="h-12 w-full rounded-2xl" />
      </div>

      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm"
        >
          <ShimmerBlock className="h-12 w-12 shrink-0 rounded-2xl" />
          <div className="flex flex-1 flex-col gap-2">
            <ShimmerBlock className="h-4 w-44" />
            <ShimmerBlock className="h-3 w-28" />
          </div>
          <ShimmerBlock className="h-7 w-16 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
