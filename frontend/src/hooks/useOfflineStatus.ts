import { useState, useEffect, useCallback } from 'react';

/** Hook reporting online/offline status */
export function useOfflineStatus(): { isOnline: boolean } {
  const initial = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const [isOnline, setIsOnline] = useState(initial);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return { isOnline };
}

/** Register the service worker in production environments */
export function registerOfflineSW() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  // Avoid registering multiple times.
  if (navigator.serviceWorker.controller) return;
  navigator.serviceWorker
    .register('/sw.js')
    .catch((err) => {
      // Silently ignore registration failures.
      console.error('ServiceWorker registration failed:', err);
    });
}
