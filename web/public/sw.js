// Lets Glob open without a connection. It only keeps the app itself; the page's content is kept by usePage.ts.
const CACHE = "app";
const WAIT = 4000;

/** Keeps a new version of the app: its files first, so what is saved always works as a whole. */
async function saveApp(response) {
  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  const files = [...html.matchAll(/"(\/assets\/[^"]+)"/g)].map(([, p]) => p);
  for (const file of files) {
    if (!(await cache.match(file))) await cache.add(file);
  }
  await cache.put("/", response);
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    if (pathname !== "/" && !files.includes(pathname)) {
      await cache.delete(request);
    }
  }
}

async function openApp(event) {
  const saved = await caches.match("/");
  try {
    const response = await fetch(event.request, {
      signal: AbortSignal.timeout(WAIT),
    });
    // When Glob is down but Tailscale isn't, the answer is an error page.
    if (!response.ok) return saved ?? response;
    event.waitUntil(saveApp(response.clone()).catch(console.warn));
    return response;
  } catch (error) {
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    fetch("/", { cache: "reload" })
      .then(saveApp)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== location.origin) return;
  if (request.mode === "navigate") {
    if (pathname === "/") event.respondWith(openApp(event));
  } else if (pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then((saved) => saved ?? fetch(request)),
    );
  }
});
