// The first address, what-to-wear.hosseinomidi-cv.workers.dev, sends its visitors to the new one.
const NEW = "https://wear.hosseinomidi-cv.workers.dev";
// Ends the service worker of the older version, so that it keeps no copy of the app.
const RETIRE = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("wear-")).map(k => caches.delete(k)))).then(() => self.registration.unregister())));
`;
export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/sw.js") return new Response(RETIRE, { headers: { "content-type": "text/javascript", "cache-control": "no-store" } });
    if (url.pathname.startsWith("/api/")) return Response.json({ error: "moved" }, { status: 410, headers: { "cache-control": "no-store" } });
    return Response.redirect(NEW + url.pathname + url.search, 301);
  },
};
