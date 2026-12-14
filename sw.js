const CACHE = 'hukum-v2';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./dist/bundle.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./assets/audio/bgm_parlor.mp3",
  "./assets/audio/card_deal.wav",
  "./assets/audio/card_play.wav",
  "./assets/audio/invalid.wav",
  "./assets/audio/round_lose.wav",
  "./assets/audio/round_win.wav",
  "./assets/audio/trick_lose.wav",
  "./assets/audio/trick_win.wav",
  "./assets/audio/trump_play.wav",
  "./assets/audio/ui_click.wav",
  "./assets/card_back.jpg",
  "./assets/fonts/SpaceMono-Bold.ttf",
  "./assets/fonts/Spectral-Bold.ttf",
  "./assets/fonts/Spectral-Regular.ttf",
  "./assets/table_felt.png"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : undefined))
  );
});
