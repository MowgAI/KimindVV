/* La page de lancement de KibooM, aux couleurs de la présentation de NukkAI : fond blanc
   avec des lignes ondulées violettes, le logo KIBOOM (lettres « BD », deux O en yeux), la
   phrase qui dit ce qu'est KibooM, et cinq rubriques : Play Kiboo (lien vers l'application
   Kiboo), Kimind, Les KiJeux, Amusement et Personnalisation. Choix de la langue en haut.
   Elle s'ouvre au lancement (sauf quand l'adresse mène directement à un jeu, #kimba…) ; un clic
   sur le logo de l'en-tête la rouvre. */
const Home = (() => {
  "use strict";
  const KIBOO_URL = "https://mowgai.github.io/Kiboo/";
  const GUIDES = ["archi", "lili", "mary", "fonzy", "johnny", "nath", "galadriel", "ray", "poupetta"];
  let T = null, onLang = null;
  const $ = id => document.getElementById(id);

  // Le logo KIBOOM : K rouge, I turquoise, B jaune, deux O crème en yeux, M orange.
  function logoHTML() {
    return '<span class="kb kb-k">K</span><span class="kb kb-i">I</span><span class="kb kb-b">B</span>' +
      '<span class="kb-o"><i></i></span><span class="kb-o"><i></i></span><span class="kb kb-m">M</span>';
  }

  // Lignes ondulées violettes du fond (comme sur les diapositives).
  function waves() {
    let paths = "";
    for (let i = 0; i < 36; i++) {
      const y = 120 + i * 9, a = 60 + i * 4;
      paths += `<path d="M -50 ${y} C 300 ${y - a} 500 ${y + 260 - i * 6} 800 ${y + 40} S 1300 ${y - 120 + i * 3} 1650 ${y - 60}"/>`;
    }
    return `<svg class="home-waves" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>`;
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const card = (c, v) => `<span class="card face home-mini" style="background-image:url(${cardImg(c + "-" + v)})"></span>`;

  // Le bonjour personnalisé de ZeMowg (js/repliques.js : son joueur, son équipe, sa chanson…), le même pendant la visite.
  let helloText = null, helloFor = null;
  function hello() {
    if (typeof Repliques === "undefined" || !Store.player) return "";
    if (helloFor !== Store.player + $("lang").value) { helloText = Repliques.greeting(); helloFor = Store.player + $("lang").value; }
    return helloText ? `<p class="home-hello">${esc(helloText)}</p>` : "";
  }

  // « Continuer mon aventure » : l'avatar propose la suite (js/parcours.js).
  const forYou = () => (typeof Parcours !== "undefined" ? Parcours.cardHTML() : "");

  // Le navigateur permet (ou plus) d'installer KibooM : on montre ou on cache le bouton.
  document.addEventListener("kiboom-install", () => {
    const b = $("home").querySelector("[data-a=install]");
    if (b) b.hidden = !(typeof Install !== "undefined" && Install.can());
  });

  /* ---------- Page de lancement, version ordinateur (maquette validée par l'auteure) ----------
     Deux colonnes (logo, slogan, ZeMowg, « Continuer mon aventure » à gauche ; éventail de cartes à
     droite), bannières Kimind et Kichallenge, les KiJeux avec leurs personnages (sans la carte, choisis
     par l'auteure), Amusement, « Avec ZeMowg » et le pied de page pour les parents.
     Le téléphone garde la page d'avant (render). */
  const DESK = window.matchMedia("(min-width: 641px)");
  DESK.addEventListener("change", () => { if (!$("home").hidden) render(); });
  const FAMILY = { blue: "t-blue", green: "t-green", red: "t-red", yellow: "t-yellow" };
  const FAN = [["green", 7, -150, -46, -18], ["red", 9, -100, -56, -8], ["blue", 10, -50, -62, 0], ["yellow", 5, 0, -56, 8], ["blue", 3, 50, -46, 18]];

  function renderDesk() {
    const H = T.home, D = H.desk, box = $("home");
    const zmUrl = typeof ZeMowg !== "undefined" ? ZeMowg.pageUrl() : "zemowg/index.html";
    const tile = (a, ic, title, text, cls = "", attrs = "") => `<${a ? "a" : "button"} class="hd-tile ${cls}" ${a ? `href="${a}" target="_blank" rel="noopener"` : 'type="button"'} ${attrs}><span class="hd-ic">${ic}</span><span><b>${title}</b><span>${text}</span></span></${a ? "a" : "button"}>`;
    const games = (typeof GAMES !== "undefined" ? GAMES : []).filter(g => GAME_ART[g.id] && T.games[g.id]).map(g => {
      const art = GAME_ART[g.id], G = T.games[g.id];
      return `<button class="hd-game" type="button" data-game="${g.id}"><span class="hd-art ${FAMILY[art.split("-")[0]]}"><img src="${cutImg(art)}" alt=""></span>
        <span class="hd-body"><b>${G.name}</b><span>${G.subtitle}</span><span class="act">${T.versionPlay || D.play}</span></span></button>`;
    }).join("") + `<button class="hd-game" type="button" data-a="babycyber"><span class="hd-art t-zm"><img class="hd-zm" src="zemowg/zemowg.webp" alt=""></span>
        <span class="hd-body"><b>BabyCyber</b><span>${D.baby}</span><span class="act">${T.versionPlay || D.play}</span></span></button>`;
    box.innerHTML = `<div class="home-page home-desk">
      <section class="hd-hero">
        <div class="hd-left">
          <h1 class="home-logo kiboom" aria-label="KibooM">${logoHTML()}</h1>
          <p class="home-pitch">${H.pitch}</p>
          <div class="home-guide">${typeof ZeMowg !== "undefined"
            ? `<a class="home-zm" href="${zmUrl}" target="_blank" rel="noopener" title="${H.zemowg}" aria-label="${H.zemowg}">${ZeMowg.face("big")}</a>` : ""}
            <div class="home-bubble">${hello()}<p class="home-soon">${H.soon}</p>
              <button class="act home-ego" type="button" data-a="ego-guide">💬 ${H.egoGo}</button></div></div>
          ${forYou()}
          <button class="act ghost hd-install" type="button" data-a="install" ${typeof Install !== "undefined" && Install.can() ? "" : "hidden"}>📲 ${H.install}</button>
          ${KIBOO_DECK.lineHTML()}
        </div>
        <div class="hd-fan" aria-hidden="true"><div class="hd-blob"></div>${FAN.map(([c, v, x, y, r]) =>
          `<img src="${cardImg(c + "-" + v)}" alt="" style="translate:${x}% ${y}%;rotate:${r}deg">`).join("")}</div>
      </section>
      ${typeof ZeMowg !== "undefined" ? ZeMowg.guessCardHTML() : ""}
      <div class="hd-features" data-sec="kimind">
        <button class="hd-feature kimind" type="button" data-a="kimind-versions"><span><b>${H.kimind.title}</b><span>${H.kimind.text}</span></span>
          <span class="hd-qcards">${"<i>?</i>".repeat(4)}</span><span class="hd-cta">${H.kimind.go}</span></button>
        <button class="hd-feature chal" type="button" data-a="challenge"><span><b>${H.challenge.title}</b><span>${D.challenge}</span>${typeof Kichallenge !== "undefined" && Kichallenge.recordLine() ? `<em class="hd-record">🏆${Kichallenge.recordLine()}</em>` : ""}</span>
          <img class="hd-chal-card" src="assets/cards/blue-10.webp" alt=""><span class="hd-cta">🔥 ${H.challenge.go}</span></button>
      </div>
      <div class="hd-sec" data-sec="kimind-versions"><h2>${D.kimindVersions}</h2><button type="button" data-a="rules">📖 ${T.menuRules.name}</button></div>
      <div class="hd-kimind">${(typeof VERSIONS !== "undefined" ? VERSIONS : []).map((v, i) => {
        const V = T.versions[v.id] || {};
        return `<button class="hd-km" type="button" data-km="${v.id}"><span class="hd-km-art">${"<i>?</i>".repeat(v.id === "kimind5" ? 5 : 4)}${v.signs ? `<em>${v.signs === "hidden" ? "± ?" : "±"}</em>` : ""}</span>
          <span class="hd-body"><b>${V.name || v.id}</b><span>${V.subtitle || ""}</span><span class="act">${D.play}</span></span></button>`;
      }).join("")}</div>
      <div class="hd-sec" data-sec="games"><h2>${H.games.title}</h2><button type="button" data-go="games-title">${D.all} →</button></div>
      <div class="hd-games">${games}</div>
      <div class="hd-sec" data-sec="fun"><h2>${H.fun.title}</h2></div>
      <div class="hd-tiles">
        ${tile("", `<img src="assets/kichevalier/chevalier.svg" alt="">`, T.games.kichevalier.name, T.games.kichevalier.subtitle + " — " + T.games.kichevalier.description, "", 'data-a="kichevalier"')}
        ${tile("", "🧪", H.fun.invente, D.invente, "", 'data-a="invente"')}
        ${tile("", "🔍", H.fun.intrus, D.intrus, "", 'data-a="intrus"')}
        ${tile("", "🎪", H.fun.parade, D.parade, "", 'data-a="parade"')}
      </div>
      <div class="hd-sec" data-sec="ego"><h2>${D.withZm}</h2></div>
      <div class="hd-tiles">
        ${tile("", `<img src="zemowg/zemowg.webp" alt="">`, H.perso.ego, D.ego, "star", 'data-a="ego"')}
        ${tile("", "📊", H.perso.stats, D.stats, "", 'data-a="stats"')}
        ${tile(KIBOO_URL, `<img src="assets/cards/red-9.webp" alt="">`, H.kiboo.title + " ↗", D.kiboo)}
        ${tile(zmUrl, "🐾", H.zemowg, D.zemowg + " ↗")}
      </div>
      <footer class="hd-foot"><div class="hd-foot-in">
        <div><span class="kiboom hd-foot-logo" aria-label="KibooM">${logoHTML()}</span>
          <h3>${D.parents}</h3><ul class="hd-checks">${D.promises.map(p => `<li>${p}</li>`).join("")}</ul></div>
        <div><h3>KibooM</h3><ul><li><button type="button" data-a="stats">${H.perso.stats}</button></li><li><button type="button" data-a="player">${H.perso.player}</button></li><li><a href="${zmUrl}" target="_blank" rel="noopener">${H.zemowg} ↗</a></li></ul></div>
        <div><h3>${D.credits}</h3><ul>${D.creditLines.map(c => `<li>${c}</li>`).join("")}</ul></div>
      </div><p class="hd-foot-bottom">© MowgAI — KibooM, Ze adaptive learning app by ZeMowg</p></footer>
    </div>`;
    box.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => { close(); location.hash = ""; setTimeout(() => $(b.dataset.go).scrollIntoView({ behavior: "smooth" }), 50); }; });
    box.querySelectorAll("[data-game]").forEach(b => { b.onclick = () => { close(); location.hash = b.dataset.game; }; });
    box.querySelectorAll("[data-km]").forEach(b => { b.onclick = () => { close(); location.hash = b.dataset.km; }; });
    const on = (a, f) => box.querySelectorAll(`[data-a=${a}]`).forEach(b => { b.onclick = f; });
    on("rules", () => $("dlg-intro").showModal());
    on("kimind-versions", () => { const t = box.querySelector('[data-sec="kimind-versions"]'); if (t) box.scrollTo({ top: t.offsetTop - 12, behavior: "smooth" }); });
    on("challenge", () => { close(); location.hash = "kichallenge"; });
    on("babycyber", () => { close(); location.hash = "babycyber"; });
    on("invente", () => { close(); location.hash = "invente"; });
    on("kichevalier", () => { close(); location.hash = "kichevalier"; });
    on("intrus", () => { close(); location.hash = "intrus"; });
    on("parade", () => { close(); Parade.open(T, $("lang").value); });
    on("ego", () => { close(); location.hash = "ego"; });
    on("ego-guide", () => { close(); location.hash = "ego"; });
    on("stats", () => { close(); location.hash = "stats"; });
    on("player", () => Stats.askPlayer(render));
    on("install", () => Install.go());
    KIBOO_DECK.wire(box);
    if (typeof Parcours !== "undefined") Parcours.wire(box, render);
    if (typeof ZeMowg !== "undefined") ZeMowg.wire(box, render);
  }

  function render() {
    const H = T.home;
    const box = $("home");
    if (DESK.matches && H.desk) return renderDesk();
    box.innerHTML = `${waves()}
      <div class="home-langs" role="group" aria-label="${T.language}">${Object.keys(LANGS).map(l =>
        `<button type="button" data-lang="${l}" aria-pressed="${l === $("lang").value}">${l.toUpperCase()}</button>`).join("")}</div>
      <div class="home-page">
        <h1 class="home-logo kiboom" aria-label="KibooM">${logoHTML()}</h1>
        <p class="home-pitch">${H.pitch}</p>
        <div class="home-guide">${typeof ZeMowg !== "undefined"
          ? `<a class="home-zm" href="${ZeMowg.pageUrl()}" target="_blank" rel="noopener" title="${H.zemowg}" aria-label="${H.zemowg}">${ZeMowg.face("big")}</a>` : ""}
          <div class="home-bubble">${hello()}<p class="home-soon">${H.soon}</p>
            <button class="act home-ego" type="button" data-a="ego-guide">💬 ${H.egoGo}</button></div></div>
        <p class="home-slogan">${H.slogan}</p>
        <div class="home-tools" role="group">${["music", "sfx", "voice"].map(k => `<button type="button" data-tool="${k}" aria-pressed="${GameAudio.isOn(k)}">${GameAudio.label(k)}</button>`).join("")}
          <button type="button" data-tool="player">👤 ${Store.player ? esc(Store.player) : T.stats.noPlayer}</button>
          <button type="button" data-a="install" ${typeof Install !== "undefined" && Install.can() ? "" : "hidden"}>📲 ${H.install}</button></div>
        ${KIBOO_DECK.lineHTML()}
        ${forYou()}
        ${typeof ZeMowg !== "undefined" ? ZeMowg.guessCardHTML() : ""}
        <div class="home-rubs">
          <section class="rub">
            <h2 class="rub-title">${H.kiboo.title}</h2>
            <div class="rub-body">
              <div class="rub-robots">${[["red", 2, "kind"], ["red", 9, "wise"], ["red", 6, "sneaky"], ["red", 10, "unbeatable"]].map(([c, v, k]) =>
                `<span class="rub-robot">${card(c, v)}<span class="rub-chip ${k}">${H.kiboo.robots[k]}</span></span>`).join("")}</div>
              <p class="rub-text">${H.kiboo.text}</p>
              <p class="rub-note">${H.kiboo.tab}</p>
              <a class="act" href="${KIBOO_URL}" target="_blank" rel="noopener">${H.kiboo.go} ↗</a>
            </div>
          </section>
          <section class="rub" data-sec="kimind">
            <h2 class="rub-title">${H.kimind.title}</h2>
            <div class="rub-body">
              <div class="rub-qs">${"<span>?</span>".repeat(4)}</div>
              <p class="rub-text">${H.kimind.text}</p>
              <button class="act" type="button" data-go="kimind-title">${H.kimind.go}</button>
            </div>
          </section>
          <section class="rub rub-challenge">
            <h2 class="rub-title">${H.challenge.title}</h2>
            <div class="rub-body">
              <div class="rub-fun">${card("blue", 10)}<span class="rub-fire" aria-hidden="true">⏱️🔥</span></div>
              <p class="rub-text">${H.challenge.text}${typeof Kichallenge !== "undefined" ? Kichallenge.recordLine() : ""}</p>
              <button class="act" type="button" data-a="challenge">🔥 ${H.challenge.go}</button>
            </div>
          </section>
          <section class="rub" data-sec="games">
            <h2 class="rub-title">${H.games.title}</h2>
            <div class="rub-body">
              <div class="rub-faces">${GUIDES.map(g => `<img src="assets/characters/${g}-face.webp" alt="">`).join("")}</div>
              <p class="rub-text">${H.games.text}</p>
              <button class="act" type="button" data-go="games-title">${H.games.go}</button>
              <button class="act ghost" type="button" data-a="babycyber">🛡️ BabyCyber</button>
            </div>
          </section>
          <section class="rub" data-sec="fun">
            <h2 class="rub-title">${H.fun.title}</h2>
            <div class="rub-body">
              <div class="rub-fun">${card("blue", 1)}${card("green", 10)}${card("yellow", 2)}</div>
              <p class="rub-text">${H.fun.text}</p>
              <button class="act" type="button" data-a="kichevalier">🛡️ ${T.games.kichevalier.name}</button>
              <button class="act" type="button" data-a="invente">🧪 ${H.fun.invente}</button>
              <button class="act ghost" type="button" data-a="intrus">🔍 ${H.fun.intrus}</button>
              <button class="act ghost" type="button" data-a="parade">🎪 ${H.fun.parade}</button>
            </div>
          </section>
          <section class="rub">
            <h2 class="rub-title">${H.perso.title}</h2>
            <div class="rub-body">
              <div class="rub-icons" aria-hidden="true">📊 👤 📝</div>
              <p class="rub-text">${H.perso.text}</p>
              <button class="act" type="button" data-a="ego">🪞 ${H.perso.ego}</button>
              <a class="act ghost" href="${typeof ZeMowg !== "undefined" ? ZeMowg.pageUrl() : "zemowg/index.html"}" target="_blank" rel="noopener">🐾 ZeMowg ↗</a>
              <button class="act ghost" type="button" data-a="stats">${H.perso.stats}</button>
              <button class="act ghost" type="button" data-a="player">👤 ${H.perso.player}</button>
            </div>
          </section>
        </div>
      </div>`;
    box.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => { close(); location.hash = ""; setTimeout(() => $(b.dataset.go).scrollIntoView({ behavior: "smooth" }), 50); }; });
    box.querySelector("[data-a=challenge]").onclick = () => { close(); location.hash = "kichallenge"; };
    box.querySelector("[data-a=babycyber]").onclick = () => { close(); location.hash = "babycyber"; };
    box.querySelector("[data-a=invente]").onclick = () => { close(); location.hash = "invente"; };
    box.querySelector("[data-a=kichevalier]").onclick = () => { close(); location.hash = "kichevalier"; };
    box.querySelector("[data-a=intrus]").onclick = () => { close(); location.hash = "intrus"; };
    box.querySelector("[data-a=parade]").onclick = () => { close(); Parade.open(T, $("lang").value); };
    if (typeof Parcours !== "undefined") Parcours.wire(box, render);
    if (typeof ZeMowg !== "undefined") ZeMowg.wire(box, render);
    box.querySelector("[data-a=ego]").onclick = () => { close(); location.hash = "ego"; };
    box.querySelector("[data-a=install]").onclick = () => Install.go();
    box.querySelector("[data-a=ego-guide]").onclick = () => { close(); location.hash = "ego"; };
    box.querySelector("[data-a=stats]").onclick = () => { close(); location.hash = "stats"; };
    box.querySelector("[data-a=player]").onclick = () => Stats.askPlayer();
    box.querySelectorAll("[data-tool]").forEach(b => { b.onclick = () => {
      if (b.dataset.tool === "player") return Stats.askPlayer(render);
      GameAudio.toggle(b.dataset.tool); render();
    }; });
    box.querySelectorAll("[data-lang]").forEach(b => { b.onclick = () => onLang(b.dataset.lang); });
    KIBOO_DECK.wire(box);
  }

  /* ---------- La barre de navigation (version ordinateur) ----------
     Toujours la même : Accueil, Kimind, Kichallenge, KiJeux, Amusement, Ego ZeMowg ; à droite, le joueur
     (son avatar, personnage sans la carte) et ⚙️. Kimind, KiJeux et Amusement ouvrent la liste du menu
     à la bonne rubrique. */
  const NAV = [
    { id: "home", go: () => open() },
    { id: "kimind", sec: "kimind-versions" },
    { id: "challenge", hash: "kichallenge", hot: true },
    { id: "games", sec: "games" },
    { id: "fun", sec: "fun" },
    { id: "ego", hash: "ego" },
  ];
  let navMenu = null;                     // rubrique du menu choisie dans la barre
  let navSec = null;                      // rubrique de la page de lancement ouverte depuis la barre
  function navCurrent() {
    if (!$("home").hidden) return navSec === "kimind-versions" ? "kimind" : navSec || "home";
    const h = location.hash.slice(1);
    if (h === "kichallenge") return "challenge";
    if (h === "ego") return "ego";
    if (!h) return navMenu || "";
    if (h === "babycyber") return "games";
    if (["invente", "intrus"].includes(h)) return "fun";
    if (typeof VERSIONS !== "undefined" && VERSIONS.some(v => v.id === h)) return "kimind";
    if (typeof GAMES !== "undefined" && GAMES.some(g => g.id === h)) return GAMES.find(g => g.id === h).fun ? "fun" : "games";
    return "";
  }
  function renderNav() {
    if (!T || !T.nav) return;
    const cur = navCurrent(), nav = $("main-nav");
    nav.innerHTML = NAV.map(n => `<a href="#${n.hash || ""}" data-nav="${n.id}" class="${n.id === cur ? "on" : ""}${n.hot ? " hot" : ""}"${n.id === cur ? ' aria-current="page"' : ""}>${T.nav[n.id]}${n.hot ? " 🔥" : ""}</a>`).join("");
    nav.querySelectorAll("a").forEach(a => { a.onclick = e => {
      e.preventDefault();
      const n = NAV.find(x => x.id === a.dataset.nav);
      navMenu = null;
      if (n.go) return n.go();
      if (n.sec) return openAt(n.sec);
      close();
      if (n.hash) { if (location.hash.slice(1) === n.hash) renderNav(); else location.hash = n.hash; return; }
      const goMenu = () => { renderNav(); const t = $(n.menu); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
      if (location.hash) { location.hash = ""; setTimeout(goMenu, 60); } else goMenu();
    }; });
    const who = $("nav-who"), av = Store.avatar;
    who.innerHTML = (av ? `<img src="${cutImg(av)}" alt="">` : `<span class="nav-who-ic" aria-hidden="true">👤</span>`) + `<span>${esc(Store.player || T.nav.who)}</span>`;
    who.title = T.nav.who;
    $("set-lbl").textContent = " " + (T.nav.settings || "");
  }
  window.addEventListener("hashchange", () => { if (location.hash) navMenu = null; renderNav(); });
  window.addEventListener("kiboom-player", () => renderNav());

  // La page de lancement, ouverte à une rubrique (« kimind », « games », « fun »…).
  function openAt(sec) {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.dispatchEvent(new Event("hashchange"));
    open(sec);
  }

  function open(sec) {
    if (typeof sec !== "string") sec = null;          // (appelé aussi par un clic : l'événement n'est pas une rubrique)
    helloFor = null;                                  // un nouveau bonjour à chaque visite
    navSec = sec;
    $("home").hidden = false;
    document.body.classList.add("home-open");
    render();
    $("home").scrollTop = 0;
    const t = sec && ($("home").querySelector(`[data-sec="${sec}"]`) || $("home").querySelector(`[data-sec="${sec.split("-")[0]}"]`));
    if (t) $("home").scrollTop = Math.max(0, t.getBoundingClientRect().top - $("home").getBoundingClientRect().top - 16);
    renderNav();
  }

  function close() {
    navSec = null;
    $("home").hidden = true;
    document.body.classList.remove("home-open");
    renderNav();
  }

  // Textes (au début et quand la langue change) ; la page ouverte est redessinée.
  function texts(t) {
    T = t;
    $("btn-home").textContent = "🏠 " + t.homeBtn;
    renderNav();
    if (!$("home").hidden) render();
  }

  function init(setLang) {
    onLang = setLang;
    $("logo-btn").addEventListener("click", open);
    $("btn-home").addEventListener("click", open);
    $("nav-who").addEventListener("click", () => Stats.askPlayer(renderNav));
    // Le petit bouton ⚙️ ouvre et ferme les réglages ; un clic ailleurs les ferme.
    const panel = $("head-settings"), gear = $("btn-settings");
    gear.addEventListener("click", e => { e.stopPropagation(); const o = panel.classList.toggle("open"); gear.setAttribute("aria-expanded", o); });
    document.addEventListener("click", e => { if (!panel.contains(e.target) && e.target !== gear) { panel.classList.remove("open"); gear.setAttribute("aria-expanded", "false"); } });
    $("home").addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    // Jeu de cartes changé (page de lancement, ⚙️ ou Kiboo) : on redessine tout de suite.
    document.addEventListener("kiboo:deck", () => {
      if (!$("home").hidden) { const y = $("home").scrollTop; render(); $("home").scrollTop = y; }
      renderNav();
    });
    if (!location.hash) open();
  }

  // Les boutons « Menu » des jeux ramènent à la page de lancement (celle qu'on voit en ouvrant l'appli).
  function back(sec) {
    const h = location.hash.slice(1);
    if (!sec) sec = typeof GAMES !== "undefined" && GAMES.some(g => g.id === h) ? (GAMES.find(g => g.id === h).fun ? "fun" : "games")
      : typeof VERSIONS !== "undefined" && VERSIONS.some(v => v.id === h) ? "kimind-versions"
      : h === "babycyber" ? "games" : ["invente", "intrus"].includes(h) ? "fun" : null;
    if (location.hash) location.hash = "";
    open(sec);
  }

  return { init, texts, open, openAt, close, back, logoHTML };
})();
