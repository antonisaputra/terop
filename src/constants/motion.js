/**
 * Konfigurasi fisika pegas global agar seluruh aplikasi memiliki feel konsisten.
 */
export const SPRING_PHYSICS = {
  type: 'spring',
  stiffness: 400,
  damping: 25
};

/**
 * Varian transisi antar halaman (Page Transitions) untuk React Router + AnimatePresence.
 */
export const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 14, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_PHYSICS
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.99,
    transition: { duration: 0.14 }
  }
};
