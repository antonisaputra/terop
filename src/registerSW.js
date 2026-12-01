/**
 * Mendaftarkan Service Worker untuk standar PWA / Bubblewrap (TWA).
 * Dijalankan pada mode production build (atau saat preview/deploy HTTPS).
 */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  // Di development (vite dev), SW dilewati agar tidak mengganggu HMR Vite.
  // Saat `npm run build` + `npm run preview` atau deploy production, SW aktif otomatis.
  if (import.meta.env.DEV) return;

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });
      console.info('Service Worker terdaftar:', registration.scope);
    } catch (error) {
      console.error('Gagal mendaftarkan Service Worker:', error);
    }
  });
}
