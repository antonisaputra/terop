import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Custom hook untuk mengelola notifikasi toast melayang di bagian atas layar.
 */
export function useToast(defaultDuration = 2800) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    ({ title, description = '', tone = 'success', duration = defaultDuration }) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      const id = Date.now();
      setToast({ id, title, description, tone });

      timerRef.current = setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, duration);
    },
    [defaultDuration]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { toast, showToast, dismissToast };
}
