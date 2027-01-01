// Keeps the app for when there is no connection, and writes the morning message. Accounts and the weather always come from the network.
importScripts("/fa.js", "/clothes.js", "/outfit.js", "/people.js");
const CACHE = "wear-46",
  OWN = "wear-own",
  FILES = [
    "/",
    "/style.css",
    "/fa.js",
    "/clothes.js",
    "/outfit.js",
    "/people.js",
    "/boxes.js",
    "/doll.js",
    "/tips.js",
    "/wrap.js",
    "/wrap-work.js",
    "/scenes/scenes.js",
    "/sky.js",
    "/similar.js",
    "/themes.js",
    "/near.js",
    "/sky-fair.webp",
    "/sky-cover.webp",
    "/sky-storm.webp",
    "/app/base.js",
    "/app/screen.js",
    "/app/figure.js",
    "/app/menu.js",
    "/app/place.js",
    "/app/account.js",
    "/app/wardrobe.js",
    "/app/welcome.js",
    "/app/map.js",
    "/app/worn.js",
    "/app/dress.js",
    "/app/week.js",
    "/app/picture.js",
    "/app/own.js",
    "/app/explore.js",
    "/app/city.js",
    "/app/post.js",
    "/app/morning.js",
    "/app/start.js",
    "/playpen.woff2",
    "/manifest.webmanifest",
    "/icon-192.png?2",
  ];
self.addEventListener("install", e =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", e =>
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== OWN).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // The visitor's own clothes never change under one address, so they come from here first. They go when the visitor logs out.
  if (url.pathname.startsWith("/api/clothes/"))
    return e.respondWith(
      caches.open(OWN).then(async c => {
        const kept = await c.match(e.request);
        if (kept) return kept;
        const r = await fetch(e.request);
        if (r.ok) e.waitUntil(c.put(e.request, r.clone()));
        return r;
      }),
    );
  if (url.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(
            caches.open(CACHE).then(c => c.put(e.request.mode === "navigate" ? url.pathname : e.request, copy)),
          );
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});

// The server's push is empty. The weather comes straight to this device, and the outfit is worked out here.
async function morning() {
  let title = "Wear",
    body = "",
    kept;
  try {
    kept = await (await (await caches.open(OWN)).match("/morning.json"))?.json();
  } catch {}
  if (kept) {
    L = kept.L;
    Object.assign(S, kept.S);
    title = t("What should you wear today?");
    body = t("Tap to see your outfit.");
    try {
      hours12();
      const w = await forecast(S.place),
        v = views(w, Date.now())[0];
      if (v) {
        title = advice(v.items, v.hours, w);
        body = `${range(v.hours)}${L === "fa" ? "، " : ", "}${skyOf(v.hours)}\n${dress(v.items)
          .map(x => design(x.key)[1])
          .join(L === "fa" ? "، " : ", ")}`;
      }
    } catch {}
  }
  return self.registration.showNotification(title, {
    body,
    tag: "morning",
    icon: "/icon-192.png?2",
    lang: L,
    dir: L === "fa" ? "rtl" : "ltr",
  });
}
self.addEventListener("push", e => e.waitUntil(morning()));
self.addEventListener("message", e => {
  if (e.data === "morning") e.waitUntil(morning());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(all => all[0]?.focus() ?? self.clients.openWindow("/")));
});
