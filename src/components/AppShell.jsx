import { cloneElement } from 'react';
import { NavLink, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Boxes, ClipboardCheck, PlusCircle, Tent } from 'lucide-react';
import { SPRING_PHYSICS } from '../constants/motion';
import { useTeropData } from '../context/TeropContext';
import ToastBanner from './ui/ToastBanner';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Checklist',
    title: 'Checklist Muat',
    subtitle: 'Verifikasi muatan ke bak mobil',
    Icon: ClipboardCheck
  },
  {
    to: '/order',
    label: 'Buat Order',
    title: 'Buat Order Sewa',
    subtitle: 'Jadwalkan pesanan & perlengkapan',
    Icon: PlusCircle
  },
  {
    to: '/master',
    label: 'Master Data',
    title: 'Master Data Barang',
    subtitle: 'Kelola stok & harga sewa terop',
    Icon: Boxes
  }
];

/**
 * Shell layout SPA dengan Fixed Glassmorphism Header, Outlet halaman,
 * dan Fixed Bottom Navigation Tab Bar beranimasi layoutId.
 */
export default function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const { toast, dismissToast } = useTeropData();

  const currentRouteMeta =
    NAV_ITEMS.find((item) => item.to === location.pathname) || NAV_ITEMS[0];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-slate-50">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      {/* Fixed Glassmorphism Top App Bar */}
      <header className="fixed top-0 inset-x-0 z-40 mx-auto w-full max-w-lg border-b border-slate-200/70 bg-white/70 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20">
            <Tent className="h-5 w-5" />
          </div>
          <motion.div
            key={currentRouteMeta.to}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_PHYSICS}
            className="min-w-0"
          >
            <h1 className="truncate text-base font-extrabold leading-tight tracking-tight text-slate-900">
              {currentRouteMeta.title}
            </h1>
            <p className="truncate text-xs font-semibold text-slate-500">
              {currentRouteMeta.subtitle}
            </p>
          </motion.div>
        </div>
      </header>

      {/* Main Content Area (transisi antar halaman di dalam shell persisten) */}
      <main className="flex-1 px-4 pt-20 pb-28">
        <AnimatePresence mode="wait">
          {outlet && cloneElement(outlet, { key: location.pathname })}
        </AnimatePresence>
      </main>

      {/* Fixed Glassmorphism Bottom Navigation Tab Bar */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 inset-x-0 z-50 mx-auto w-full max-w-lg border-t border-slate-200/70 bg-white/70 shadow-lg shadow-slate-900/5 backdrop-blur-xl pb-safe"
      >
        <div className="grid grid-cols-3 gap-2 px-3 py-2">
          {NAV_ITEMS.map(({ to, label, Icon }) => {
            const isActive = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className="block focus:outline-none"
              >
                <motion.div
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_PHYSICS}
                  className={`relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-xs font-bold transition-colors ${
                    isActive ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="app-bottom-nav-pill"
                      transition={SPRING_PHYSICS}
                      className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-indigo-50/90 ring-1 ring-indigo-200/70"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-5 w-5 transition-transform ${
                      isActive ? 'scale-110 text-indigo-600' : 'text-slate-500'
                    }`}
                  />
                  <span className="relative z-10 truncate">{label}</span>
                </motion.div>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
