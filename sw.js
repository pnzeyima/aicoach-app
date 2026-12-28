// Saves the whole app on the phone, so it opens without internet.
// VERSION is written by: node tools/release.js    A new version is fetched in the background; js/start.js then opens it, or offers it with a button.
const VERSION = '30bfd683e24f';
const FILES = ['./', 'css/app.css', 'js/base.js', 'js/brain.js', 'js/server-settings.js', 'js/server.js', 'js/preview-server.js', 'js/ai.js', 'js/account.js', 'js/lessons.js', 'js/exercises.js', 'js/plans.js', 'js/week-rules.js', 'js/week.js', 'js/upgrade.js', 'js/team-rules.js', 'js/next-rules.js', 'js/team.js', 'js/next.js', 'js/situations.js', 'js/situations-more.js', 'js/match.js', 'js/plan-match.js', 'js/talk.js', 'js/clips.js', 'js/voice.js', 'voice/list.txt', 'js/plan-worker.js', 'js/plan-tab.js', 'js/matchday-rules.js', 'js/matchday.js', 'js/share.js', 'js/ways.js', 'js/player.js', 'js/pitch.js', 'js/screen.js', 'js/wide.js', 'js/threed.js', 'js/view3d.js', 'js/match3d.js', 'js/follow3d.js', 'js/quality3d.js', 'js/vendor/three.min.js', 'models/player.bin', 'models/player-low.bin', 'js/match-tab.js', 'js/training.js', 'js/decide.js', 'js/coach.js', 'js/home.js', 'js/start.js',
  'fonts/brand.woff2', 'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-mask-512.png', 'icons/mark.svg', 'icons/lines.svg'];
const NAME = 'aicoach-' + VERSION, VOICE = 'voice-michael';

self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => Promise.all(FILES.map(f => fetch(f + '?v=' + VERSION, { cache: 'reload' }).then(r => { if (!r.ok) throw Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('aicoach-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (/\/voice\/\w+\.mp3$/.test(e.request.url)) return e.respondWith(caches.open(VOICE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(r => { if (r.status === 200) c.put(e.request, r.clone()).catch(() => { }); return r; })))); // each recording is fetched once, when it is first heard, and kept also after a new version
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(NAME).then(c => c.match(page ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
