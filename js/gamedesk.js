/* Les écrans des KiJeux sur ordinateur (étape 3 de la maquette validée par l'auteure).
   Sans toucher aux jeux : quand un KiJeu s'affiche sur un grand écran, on ajoute le fil d'Ariane
   (KiJeux › Kimba), le personnage du jeu (sans la carte) sur la couleur de sa famille, et un panneau
   à droite : l'avatar et ses répliques, le score de la partie, l'humeur. Le chrono rejoint la barre
   d'outils (Menu, Niveau, Aide). Sur téléphone, ou en quittant le jeu, tout revient comme avant. */
const GameDesk = (() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const DESK = window.matchMedia("(min-width: 641px)");
  const FAMILY = { blue: "t-blue", green: "t-green", red: "t-red", yellow: "t-yellow" };
  let T = null, home = null;                  // où remettre l'humeur et le chrono
  const D = () => (T && T.home && T.home.desk) || {};

  function decorate(g, sec) {
    if (sec.classList.contains("gd")) return;
    sec.classList.add("gd");
    const crumbs = document.createElement("p");
    crumbs.className = "gd-crumbs";
    crumbs.innerHTML = `<a href="#" data-gd="games"></a> › <span data-gd="name"></span>`;
    crumbs.querySelector("a").onclick = e => { e.preventDefault(); const a = document.querySelector(`#main-nav [data-nav="${g.fun ? "fun" : "games"}"]`); if (a) a.click(); };
    sec.prepend(crumbs);
    const img = sec.querySelector(".other-face"), art = GAME_ART[g.id];
    if (img && art) {
      img.dataset.src = img.getAttribute("src");
      img.src = `${cutImg(art)}`;
      const tile = document.createElement("span");
      tile.className = "gd-face " + FAMILY[art.split("-")[0]];
      img.replaceWith(tile); tile.append(img);
    }
    const side = document.createElement("aside");
    side.className = "gd-side";
    side.innerHTML = `<div class="panel gd-coach"><span class="gd-av"></span><div class="gd-say" data-gd="ready"></div></div>
      <div class="panel gd-box gd-score"><h4 data-gd="this"></h4></div><div class="panel gd-box gd-mood"></div>`;
    const score = sec.querySelector('[data-r="score"]');
    if (score) side.querySelector(".gd-score").append(score);
    sec.append(side);
  }

  function undo(sec) {
    if (!sec.classList.contains("gd")) return;
    const side = sec.querySelector(".gd-side"), score = side && side.querySelector('[data-r="score"]');
    if (score) sec.insertBefore(score, side);
    if (side) side.remove();
    const c = sec.querySelector(".gd-crumbs"); if (c) c.remove();
    const tile = sec.querySelector(".gd-face"), img = tile && tile.querySelector("img");
    if (img) { img.src = img.dataset.src; tile.replaceWith(img); }
    sec.classList.remove("gd");
  }

  function texts(sec, g) {
    if (g) {
      sec.querySelector('[data-gd="games"]').textContent = g.fun ? (T.nav ? T.nav.fun : "Amusement") : (T.nav ? T.nav.games : "KiJeux");
      sec.querySelector('[data-gd="name"]').textContent = (T.games[g.id] || {}).name || g.id;
      sec.querySelector('[data-gd="this"]').textContent = D().thisGame || "";
    }
    const say = sec.querySelector('[data-gd="ready"]'); if (say && !say.dataset.said) say.textContent = D().ready || "";
    const av = Store.avatar;
    sec.querySelector(".gd-av").innerHTML = av ? `<img src="${cutImg(av)}" alt="">` : "💬";
  }

  // L'humeur va dans le panneau, le chrono dans la barre d'outils ; la bulle de l'avatar dans le panneau.
  function park(sec) {
    const mood = $("mood-bar"), chrono = $("chrono-bar");
    if (!home) home = { parent: mood.parentNode, before: chrono.nextSibling };
    sec.querySelector(".gd-mood").append(mood);
    const ctrl = sec.querySelector(".other-ctrl"); if (ctrl) ctrl.append(chrono);
  }
  function unpark() {
    if (!home) return;
    const mood = $("mood-bar"), chrono = $("chrono-bar");
    if (mood.parentNode !== home.parent) { home.parent.insertBefore(mood, home.before); home.parent.insertBefore(chrono, home.before); }
  }

  /* ---------- Kimind (une place à part) : même idée, avec son historique à droite ---------- */
  let kmHome = null;                          // où remettre les boutons de Kimind et la phrase du jeu
  function kimindOn(v) {
    const scr = $("game-screen"), layout = scr.querySelector(".layout"), hist = scr.querySelector(".history-col");
    if (!scr.classList.contains("gd")) {
      scr.classList.add("gd", "gk");
      kmHome = { btns: $("game-btns").parentNode, btnsBefore: $("game-btns").nextSibling, tag: $("tagline").parentNode, tagBefore: $("tagline").nextSibling };
      const head = document.createElement("div");
      head.className = "gk-head";
      head.innerHTML = `<p class="gd-crumbs"><a href="#" data-gd="kimind"></a> › <span data-gd="name"></span></p>
        <div class="other-head"><span class="gd-face gk-face" aria-hidden="true"><i>?</i><i>?</i></span>
        <div><h2 class="other-title" data-gd="title"></h2></div><div class="other-ctrl"></div></div>`;
      head.querySelector("a").onclick = e => { e.preventDefault(); const a = document.querySelector('#main-nav [data-nav="kimind"]'); if (a) a.click(); };
      head.querySelector(".other-head > div:not(.other-ctrl)").append($("tagline"));
      head.querySelector(".other-ctrl").append($("game-btns"));
      scr.prepend(head);
      const side = document.createElement("aside");
      side.className = "gd-side gk-side";
      side.innerHTML = `<div class="panel gd-coach"><span class="gd-av"></span><div class="gd-say" data-gd="ready"></div></div><div class="panel gd-box gd-mood"></div>`;
      layout.insertBefore(side, hist); side.append(hist);
    }
    const V = (T.versions || {})[v.id] || {};
    scr.querySelector('[data-gd="kimind"]').textContent = T.nav ? T.nav.kimind : "Kimind";
    scr.querySelector('[data-gd="name"]').textContent = V.name || v.id;
    scr.querySelector('[data-gd="title"]').textContent = V.name || v.id;
    texts(scr, null);
    const mood = $("mood-bar"), chrono = $("chrono-bar");
    if (!home) home = { parent: mood.parentNode, before: chrono.nextSibling };
    scr.querySelector(".gd-mood").append(mood);
    scr.querySelector(".gk-head .other-ctrl").append(chrono);
  }
  function kimindOff() {
    const scr = $("game-screen");
    if (!scr.classList.contains("gd")) return;
    unpark();
    const head = scr.querySelector(".gk-head"), side = scr.querySelector(".gk-side"), hist = side && side.querySelector(".history-col");
    if (kmHome) { kmHome.btns.insertBefore($("game-btns"), kmHome.btnsBefore); kmHome.tag.insertBefore($("tagline"), kmHome.tagBefore); }
    if (hist) side.parentNode.insertBefore(hist, side);
    if (side) side.remove();
    if (head) head.remove();
    scr.classList.remove("gd", "gk");
  }

  function apply() {
    if (!T) return;
    const id = location.hash.slice(1), g = typeof GAMES !== "undefined" && GAMES.find(x => x.id === id);
    const v = typeof VERSIONS !== "undefined" && VERSIONS.find(x => x.id === id);
    document.body.classList.toggle("gd-on", !!((g || v) && DESK.matches));
    if (!v || !DESK.matches) kimindOff();
    if (v && DESK.matches) { GAMES.forEach(x => undo($(x.screen))); kimindOn(v); return; }
    if (!g || !DESK.matches) {
      unpark();
      GAMES.forEach(x => undo($(x.screen)));
      return;
    }
    const sec = $(g.screen);
    decorate(g, sec);
    texts(sec, g);
    park(sec);
  }

  // Les répliques de l'avatar (js/repliques.js) s'affichent dans le panneau, et la dernière y reste.
  new MutationObserver(() => {
    if (!document.body.classList.contains("gd-on")) return;
    const b = $("rep-bubble"), sec = document.querySelector(".gd:not([hidden])");
    if (!b || !sec || b.hidden) return;
    const say = sec.querySelector(".gd-say"), t = b.querySelector(".rep-text");
    if (say && t && say.textContent !== t.textContent) { say.textContent = t.textContent; say.dataset.said = "1"; say.classList.remove("gd-pop"); void say.offsetWidth; say.classList.add("gd-pop"); }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"], characterData: true });

  function setTexts(t) { T = t; apply(); }
  window.addEventListener("hashchange", () => setTimeout(apply, 0));
  window.addEventListener("kiboom-player", () => setTimeout(apply, 0));
  DESK.addEventListener("change", apply);
  return { texts: setTexts, apply };
})();
