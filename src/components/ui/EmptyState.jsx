import { motion } from 'framer-motion';
import { SPRING_PHYSICS } from '../../constants/motion';

/**
 * Empty state modular dengan ilustrasi SVG kustom dan Call-to-Action button.
 */
export default function EmptyState({ title, description, ctaLabel, onCtaClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={SPRING_PHYSICS}
      className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white/85 px-6 py-10 text-center shadow-sm"
    >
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
        <rect
          x="38"
          y="22"
          width="24"
          height="22"
          rx="6"
          className="fill-white stroke-indigo-400"
          strokeWidth="2.5"
        />
        <rect
          x="66"
          y="26"
          width="22"
          height="18"
          rx="6"
          className="fill-violet-50 stroke-violet-400"
          strokeWidth="2.5"
        />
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
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-600/20"
        >
          {ctaLabel}
        </motion.button>
      )}
    </motion.div>
  );
}
