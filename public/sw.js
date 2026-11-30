// public/sw.js — Insert Disk 404 Non-Intrusive Offline Service Worker
// Gate 1 Compliance: NEVER intercept or rewrite online HTTP 404 responses into HTTP 200.
// Only falls back to cached 404 recovery shell when fetch() fails because the browser is offline.

const CACHE_NAME = "insert-disk-404-v1";
const OFFLINE_404_KEY = "/__offline_404_shell__";
const VALID_ROUTES = new Set(["/", "/archive", "/status", "/about"]);
const PRECACHE_URLS = ["/", "/archive", "/status", "/about", "/style.css", "/icon.svg"];

function extractStaticAssets(htmlText) {
  const urls = new Set();
  const regex = /(?:src|href)=["'](\/_next\/static\/[^"'?#]+(?:\?[^"']*)?)["']/gi;
  let match;
  while ((match = regex.exec(htmlText)) !== null) {
    if (match[1]) urls.add(match[1]);
  }
  return Array.from(urls);
}

async function precacheAppAnd404Shell() {
  const cache = await caches.open(CACHE_NAME);

  // 1. Precache valid routes & base static assets
  await Promise.allSettled(
    PRECACHE_URLS.map(async (url) => {
      try {
        const res = await fetch(url, { cache: "reload" });
        if (res.ok) {
          await cache.put(url, res);
        }
      } catch {
        // Ignore optional route failures
      }
    })
  );

  // 2. Fetch one missing URL to snapshot the real 404 HTML shell & its /_next/static/ bundles
  try {
    const res404 = await fetch("/__sw_offline_404_seed__", { cache: "reload" });
    const ct = res404.headers.get("content-type") || "";
    if (res404.status === 404 && ct.includes("text/html")) {
      const html = await res404.text();
      await cache.put(
        OFFLINE_404_KEY,
        new Response(html, {
          status: 404,
          statusText: "Not Found",
          headers: { "Content-Type": "text/html; charset=utf-8" },
        })
      );

      const staticUrls = extractStaticAssets(html);
      await Promise.allSettled(
        staticUrls.map(async (assetUrl) => {
          try {
            const assetRes = await fetch(assetUrl);
            if (assetRes.ok) {
              await cache.put(assetUrl, assetRes);
            }
          } catch {
            // Ignore transient asset fetch errors
          }
        })
      );
    }
  } catch {
    // Ignore if already offline during install
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    precacheAppAnd404Shell().then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "CACHE_ASSETS" || !Array.isArray(data.urls)) return;

  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        data.urls.map(async (url) => {
          if (typeof url !== "string" || !url.startsWith("/")) return;
          const existing = await cache.match(url);
          if (existing) return;
          try {
            const res = await fetch(url);
            if (res.ok) {
              await cache.put(url, res);
            }
          } catch {
            // Ignore offline asset failures
          }
        })
      );
    })
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never serve cached sw.js or Next HMR streams
  if (url.pathname === "/sw.js" || url.pathname.startsWith("/_next/webpack-hmr")) {
    return;
  }

  // Navigation requests: Network-first, ALWAYS preserving genuine online HTTP 404 responses.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);

          const ct = networkResponse.headers.get("content-type") || "";
          if (networkResponse.ok && VALID_ROUTES.has(url.pathname)) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, clone));
          } else if (networkResponse.status === 404 && ct.includes("text/html")) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(OFFLINE_404_KEY, clone));
          }

          return networkResponse;
        } catch {
          // Truly offline: serve cached valid page or cached 404 recovery shell
          const cache = await caches.open(CACHE_NAME);
          if (VALID_ROUTES.has(url.pathname)) {
            const cachedValid = await cache.match(url.pathname);
            if (cachedValid) return cachedValid;
          }

          const cached404 = await cache.match(OFFLINE_404_KEY);
          if (cached404) return cached404;

          return new Response(
            "<!doctype html><html lang='en'><body style='background:#1a1a16;color:#ffcf7b;font-family:monospace;padding:2rem'><h1>ERR 404 // DISK: OFFLINE</h1><p>Offline cache empty. Reconnect once to cache Sector 404 recovery assets.</p></body></html>",
            { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        }
      })()
    );
    return;
  }

  // Static assets (/_next/static/*, /style.css, /icon.svg, /favicon.ico): Cache-first with network fallback
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/style.css" ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/favicon.ico" ||
    url.pathname === "/terminal.js";

  if (isStaticAsset) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          return new Response("", { status: 504, statusText: "Offline Asset Unavailable" });
        }
      })()
    );
  }
});
