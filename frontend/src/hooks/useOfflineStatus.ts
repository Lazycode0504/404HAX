"use client";
// src/hooks/useOfflineStatus.ts
// Tracks live browser connectivity (navigator.onLine + online/offline events)
// and registers the non-intrusive Service Worker (/sw.js) on load.

import { useEffect } from "react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import type { UseOfflineStatusResult } from "@/lib/contracts";

function collectLoadedStaticUrls(): string[] {
  if (typeof window === "undefined") return [];
  const urls = new Set<string>();

  document.querySelectorAll("script[src], link[rel='stylesheet'][href]").forEach((el) => {
    const raw = el.getAttribute("src") || el.getAttribute("href");
    if (!raw) return;
    try {
      const parsed = new URL(raw, window.location.origin);
      if (parsed.origin === window.location.origin && parsed.pathname.startsWith("/_next/static/")) {
        urls.add(parsed.pathname + parsed.search);
      }
    } catch {
      // Ignore malformed attributes
    }
  });

  if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
    for (const entry of performance.getEntriesByType("resource")) {
      try {
        const parsed = new URL(entry.name, window.location.origin);
        if (parsed.origin === window.location.origin && parsed.pathname.startsWith("/_next/static/")) {
          urls.add(parsed.pathname + parsed.search);
        }
      } catch {
        // Ignore invalid entries
      }
    }
  }

  return Array.from(urls);
}

export function useOfflineStatus(): UseOfflineStatusResult {
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof navigator === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    let cancelled = false;

    const pushAssetsToWorker = (reg: ServiceWorkerRegistration) => {
      if (cancelled) return;
      const target = navigator.serviceWorker.controller || reg.active || reg.waiting;
      if (!target) return;
      const urls = collectLoadedStaticUrls();
      if (urls.length > 0) {
        target.postMessage({ type: "CACHE_ASSETS", urls });
      }
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => {
        if (cancelled) return;
        pushAssetsToWorker(reg);
        navigator.serviceWorker.ready.then((readyReg) => {
          pushAssetsToWorker(readyReg);
        });
      })
      .catch(() => {
        // Ignore registration issues in restricted browser contexts
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { isOnline };
}
