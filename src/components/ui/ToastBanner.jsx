import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { SPRING_PHYSICS } from '../../constants/motion';

const TONE_MAP = {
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

export default function ToastBanner({ toast, onDismiss }) {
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
            const style = TONE_MAP[toast.tone] || TONE_MAP.info;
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
                  transition={SPRING_PHYSICS}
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
