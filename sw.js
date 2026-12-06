/* Service worker minimal : il permet seulement d'installer KibooM sur l'écran d'accueil.
   Il ne garde rien en cache (toujours la dernière version en ligne, comme dans le navigateur). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
