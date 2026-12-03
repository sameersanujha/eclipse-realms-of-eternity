const CACHE = 'eclipse-v11';
const ASSETS = [
  './', './index.html', './manifest.json',
  './css/style.css',
  './src/main.js','./src/game.js','./src/entities.js','./src/ui.js','./src/renderer.js','./src/world.js','./src/data.js','./src/d_core.js','./src/d_biomes.js','./src/d_enemies.js','./src/d_abilities.js','./src/d_classes.js','./src/d_classes_a.js','./src/d_classes_b.js','./src/d_items.js','./src/d_bosses.js','./src/d_quests.js','./src/d_skills.js','./src/d_rarities.js','./src/audio.js','./src/utils.js','./src/immortal.js','./src/hero-select.js','./src/hs-art.js','./src/hs-style.js','./src/hs-frame.js',
  './assets/sprites/source.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(()=>r)));
});
