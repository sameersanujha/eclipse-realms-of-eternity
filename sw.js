const CACHE = 'eclipse-v32';
const ASSETS = [
  './', './index.html', './manifest.json',
  './css/style.css',
  './src/main.js','./src/item_factory.js','./src/game.js','./src/entities.js','./src/ui.js','./src/render.js','./src/world.js','./src/data.js','./src/d_core.js','./src/d_biomes.js','./src/d_enemies.js','./src/d_abilities.js','./src/d_classes.js','./src/d_classes_a.js','./src/d_classes_b.js','./src/d_items.js','./src/d_bosses.js','./src/d_quests.js','./src/d_skills.js','./src/d_rarities.js','./src/audio.js','./src/utils.js','./src/hero-anim.js','./src/item-art.js',  './src/tileart.js','./src/paint_ground.js','./src/world_buildings.js','./src/door_lore.js','./src/building_art.js','./src/town_art.js','./src/town_life.js','./src/town_plan.js','./src/cave_art.js','./src/outpost_art.js','./src/raytrace.js','./src/terrain.js','./src/noise.js','./src/emissive.js','./src/hero-select.js','./src/hs-art.js','./src/hs-frame.js','./src/hs-style.js','./src/immortal.js',
  './assets/sprites/source.png',
  './assets/cave.webp','./assets/ground_tiles.webp','./assets/nature_trees.webp','./assets/menu-bg.jpg',
  './assets/towns/oakhaven.webp','./assets/towns/mirefall.webp','./assets/towns/sunspire.webp','./assets/towns/winterhearth.webp','./assets/towns/cinderhold.webp',
  './assets/buildings/b1.webp','./assets/buildings/b2.webp','./assets/buildings/b3.webp','./assets/buildings/b4.webp','./assets/buildings/b5.webp','./assets/buildings/b6.webp','./assets/buildings/b7.webp',
];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Cache each entry on its own: one missing file must not drop the whole precache.
    await Promise.all(ASSETS.map(u => c.add(u).catch(() => {})));
  })());
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Network-first for our own files so a deploy lands on the next load; the cache
// is only there for offline play and for flaky connections.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  e.respondWith((async () => {
    try {
      const fresh = await fetch(e.request, { cache: 'no-store' });
      if (sameOrigin && fresh && fresh.ok) {
        const c = await caches.open(CACHE);
        c.put(e.request, fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch {
      const hit = await caches.match(e.request);
      return hit || Response.error();
    }
  })());
});
