/* « Mettre KibooM sur l'écran d'accueil » : le bouton n'apparaît (page de lancement) que si le
   navigateur le permet, et rien ne se fait sans l'accord de l'utilisateur (fenêtre du navigateur). */
(function () {
  let prompt = null;
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    prompt = e;
    document.dispatchEvent(new Event("kiboom-install"));
  });
  window.addEventListener("appinstalled", () => { prompt = null; document.dispatchEvent(new Event("kiboom-install")); });
  window.Install = {
    can: () => !!prompt,
    async go() {
      if (!prompt) return;
      const p = prompt; prompt = null;
      p.prompt();
      try { await p.userChoice; } catch (e) {}
      document.dispatchEvent(new Event("kiboom-install"));
    },
  };
})();
