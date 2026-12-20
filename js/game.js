/* Kimind : état de la partie et affichage. */
(function () {
  "use strict";
  const K = window.Kimind;
  let T = LANGS.fr;
  const $ = id => document.getElementById(id);

  // rounds : [[{position, colour, value, answer}]] ; found[p] : carte trouvée ;
  // draft[p] : carte proposée en cours de composition ; sel : position choisie.
  // Signes cachés (KimMinmaxus) : signRounds : [[{position, sign, ok}]] ; signFound[p] : signe
  // de la carte p trouvé ; signDraft[p] : signe proposé (+1, -1 ou null). La carte 0 est toujours en +.
  let version, game, rounds, found, draft, sel, signRounds, signFound, signDraft;

  function cardImage(colour, value) { return cardImg(colour + "-" + value); }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function backCard() {
    const e = el("div", "card back");
    e.innerHTML = '<span class="back-logo"><b class="bk">K</b><b class="bi">I</b><b class="bb">B</b><i class="eye"></i><i class="eye"></i></span>';
    return e;
  }

  function faceCard(colour, value) {
    const e = el("div", "card face");
    e.style.backgroundImage = "url(" + cardImage(colour, value) + ")";
    e.setAttribute("role", "img");
    e.setAttribute("aria-label", T.colours[colour] + " " + value);
    return e;
  }

  // Cadre vide : de la couleur donnée, ou gris ; avec une étiquette en bas (Plus, Moins ou ?).
  function frameCard(colour, label, title) {
    const e = el("div", "card frame" + (colour ? " c-" + colour : " neutral"));
    e.append(el("span", "frame-lbl", label));
    if (title) { e.setAttribute("role", "img"); e.setAttribute("aria-label", title); e.title = title; }
    return e;
  }

  function chip(colour) { return el("span", "chip c-" + colour, T.colours[colour]); }

  const signText = sign => (sign > 0 ? "+" : sign < 0 ? "−" : "?");
  const withSigns = () => !!version.signs;
  const hiddenSigns = () => version.signs === "hidden";

  // Signe de la carte p tel que le joueur le connaît (null s'il est encore caché).
  function knownSign(p) {
    if (!p) return 1;
    if (!hiddenSigns()) return game.statement.signs[p];
    return signFound[p] ? game.signs[p] : null;
  }

  // Énoncé : la somme (dans KiMinus, le résultat du calcul ; les signes sont entre les cartes) et l'ordre des couleurs.
  function renderStatement() {
    const { sum, double } = game.statement;
    $("tagline").textContent = T.tagline(game.solution.length);
    $("double-stat").hidden = !double;
    if (double) { $("lbl-double").textContent = T.doubleColour; $("double").textContent = ""; $("double").append(chip(double)); }
    $("lbl-sum").textContent = withSigns() ? T.signedSum : T.sum;
    $("sum").textContent = sum < 0 ? "−" + -sum : sum;
    const order = $("order");
    order.textContent = "";
    game.statement.order.forEach((group, g) => {
      if (g) order.append(el("b", "sep", "<"));
      group.forEach((c, i) => { if (i) order.append(el("b", "sep", "=")); order.append(chip(c)); });
    });
  }

  function describe(c) {
    return T.colours[c.colour] + " " + c.value + " : " + (c.answer.colour ? T.colourOk : T.colourKo) + ", " + T.value[c.answer.value];
  }

  // Réponse du jeu pour une carte : retournée si elle est juste, sinon cadre coloré ou gris.
  function answerCard(c) {
    if (c.answer.colour && c.answer.value === "equals") return faceCard(c.colour, c.value);
    return frameCard(c.answer.colour ? c.colour : null, T.label[c.answer.value], describe(c));
  }

  // Les 4 cartes à deviner : dos de carte, ou la carte elle-même une fois trouvée.
  // Dans KiMinus, le signe de chaque carte s'affiche entre les cartes (? s'il est caché).
  function renderHidden() {
    const zone = $("hidden-cards");
    zone.textContent = "";
    zone.classList.toggle("signed", withSigns());
    zone.classList.toggle("five", game.solution.length === 5);
    for (let p = 0; p < game.solution.length; p++) {
      if (withSigns() && p) zone.append(el("div", "sign" + (knownSign(p) ? "" : " unknown"), signText(knownSign(p))));
      const slot = el("div", "slot");
      slot.append(el("div", "num", p));
      slot.append(found[p] ? faceCard(game.solution[p].colour, game.solution[p].value) : backCard());
      zone.append(slot);
    }
  }

  // Signe à placer entre les cartes proposées (KimMinmaxus) : un clic passe de + à −.
  function signButton(p) {
    if (!hiddenSigns() || signFound[p]) return el("div", "sign", signText(knownSign(p)));
    const b = el("button", "sign sign-btn" + (signDraft[p] ? "" : " unknown"), signText(signDraft[p]));
    b.type = "button";
    b.disabled = won();
    b.setAttribute("aria-label", T.signOf(p));
    b.addEventListener("click", () => { signDraft[p] = signDraft[p] === 1 ? -1 : 1; render(); });
    return b;
  }

  function renderOffer() {
    const zone = $("offer");
    zone.textContent = "";
    zone.classList.toggle("signed", withSigns());
    zone.classList.toggle("five", game.solution.length === 5);
    for (let p = 0; p < game.solution.length; p++) {
      if (withSigns() && p) zone.append(signButton(p));
      const slot = el("div", "slot" + (found[p] ? " found" : "") + (sel === p ? " selected" : ""));
      slot.append(el("div", "num", p));
      const btn = el("button", "slot-btn");
      btn.type = "button";
      btn.disabled = found[p] || won();
      btn.setAttribute("aria-label", T.position + " " + p);
      const d = found[p] ? game.solution[p] : draft[p];
      if (d.colour && d.value) btn.append(faceCard(d.colour, d.value));
      else btn.append(frameCard(d.colour, d.value || T.waiting));
      btn.addEventListener("click", () => { sel = p; render(); });
      slot.append(btn);
      zone.append(slot);
    }
  }

  function offerCards() {
    const offer = [], fixed = [];
    for (let p = 0; p < game.solution.length; p++) {
      if (found[p]) fixed.push(game.solution[p]);
      else offer.push({ position: p, colour: draft[p].colour, value: draft[p].value });
    }
    return { offer, fixed };
  }

  function renderPicker() {
    // Couleur épuisée par les cartes déjà trouvées (2 cartes pour la couleur en double de Kimind 5).
    const allowed = c => (c === game.statement.double ? 2 : 1);
    const usedByFound = new Set(K.COLOURS.filter(c => game.solution.filter((card, p) => found[p] && card.colour === c).length >= allowed(c)));
    const cur = sel === null ? {} : draft[sel];
    const colours = $("colours");
    colours.textContent = "";
    K.COLOURS.forEach(c => {
      const b = el("button", "choice colour c-" + c + (cur.colour === c ? " on" : ""), T.colours[c]);
      b.type = "button";
      b.disabled = sel === null || usedByFound.has(c);
      b.setAttribute("aria-pressed", cur.colour === c);
      b.addEventListener("click", () => { draft[sel].colour = c; advance(); render(); });
      colours.append(b);
    });
    const values = $("values");
    values.textContent = "";
    for (let v = K.VMIN; v <= K.VMAX; v++) {
      const b = el("button", "choice value" + (cur.value === v ? " on" : ""), v);
      b.type = "button";
      b.disabled = sel === null;
      b.setAttribute("aria-pressed", cur.value === v);
      b.addEventListener("click", () => { draft[sel].value = v; advance(); render(); });
      values.append(b);
    }
    $("hint").textContent = sel === null ? "" : T.chooseCard(sel);

    const { offer, fixed } = offerCards();
    const complete = offer.every(c => c.colour && c.value);
    const signsOk = !hiddenSigns() || [1, 2, 3].every(p => signFound[p] || signDraft[p]);
    const ok = K.validOffer(offer, fixed, game.statement.double) && signsOk;
    $("btn-propose").textContent = T.propose;
    $("btn-propose").disabled = !ok;
    $("warn").textContent = ok ? "" : !complete ? T.incomplete : !signsOk ? T.incompleteSigns : game.statement.double ? T.fiveColours(game.statement.double) : T.sameColours;
    $("panel").hidden = won();
    $("offer-zone").hidden = won();
  }

  // Quand la carte choisie est complète, passe à la suivante qui ne l'est pas.
  function advance() {
    if (!draft[sel].colour || !draft[sel].value) return;
    for (let i = 1; i < game.solution.length; i++) {
      const p = (sel + i) % game.solution.length;
      if (!found[p] && (!draft[p].colour || !draft[p].value)) { sel = p; return; }
    }
  }

  // Historique : pour chaque tour, la proposition et la réponse du jeu, le plus récent en haut.
  // Une position trouvée à un tour précédent montre sa carte, en grisé.
  function renderHistory() {
    const list = $("history");
    list.textContent = "";
    $("history-empty").hidden = rounds.length > 0;
    rounds.slice().reverse().forEach((round, i) => {
      const li = el("li", "round");
      li.append(el("div", "round-num", T.round(rounds.length - i)));
      const cls = "mini-row" + (withSigns() ? " signed" : "") + (game.solution.length === 5 ? " five" : "");
      const offered = el("div", cls), answers = el("div", cls);
      offered.append(el("span", "mini-lbl", T.proposalTitle));
      answers.append(el("span", "mini-lbl", T.answerTitle));
      const signRound = hiddenSigns() ? signRounds[rounds.length - 1 - i] : [];
      for (let p = 0; p < game.solution.length; p++) {
        if (withSigns() && p) {
          const sp = signRound.find(sp => sp.position === p);
          if (sp) {
            offered.append(el("span", "sign", signText(sp.sign)));
            answers.append(Object.assign(el("span", "sign " + (sp.ok ? "ok" : "ko"), signText(sp.sign)), { title: sp.ok ? T.signOk : T.signKo }));
          } else {
            const known = hiddenSigns() ? game.signs[p] : game.statement.signs[p];
            offered.append(el("span", "sign" + (hiddenSigns() ? " done" : ""), signText(known)));
            answers.append(el("span", "sign" + (hiddenSigns() ? " done" : ""), signText(known)));
          }
        }
        const c = round.find(c => c.position === p);
        if (c) {
          offered.append(faceCard(c.colour, c.value));
          answers.append(answerCard(c));
        } else {
          const done = game.solution[p];
          offered.append(Object.assign(faceCard(done.colour, done.value), { className: "card face done" }));
          answers.append(Object.assign(faceCard(done.colour, done.value), { className: "card face done" }));
        }
      }
      li.append(offered, answers);
      list.append(li);
    });
  }

  function renderStatus() {
    $("rounds").textContent = T.rounds(rounds.length);
    const n = K.remaining(game.statement, [].concat(...rounds), [].concat(...signRounds)).length;
    $("possible").textContent = T.possible(n);
    $("possible").hidden = !$("show-possible").checked;
    $("won").hidden = !won();
    $("won").textContent = T.won(rounds.length);
  }

  // Redessiner ne doit pas faire bouger la page : on garde la position de défilement.
  function render() {
    const keepY = window.scrollY;
    renderStatement(); renderHidden(); renderOffer(); renderPicker(); renderHistory(); renderStatus();
    if (window.scrollY !== keepY) window.scrollTo(0, keepY);
  }

  function won() { return found.every(Boolean) && (!hiddenSigns() || [1, 2, 3].every(p => signFound[p])); }

  function propose() {
    const { offer } = offerCards();
    const round = K.answerRound(game.solution, offer);
    rounds.push(round);
    round.forEach(c => { if (c.answer.colour && c.answer.value === "equals") found[c.position] = true; });
    if (hiddenSigns()) {
      const signRound = K.answerSigns(game.signs, [1, 2, 3].filter(p => !signFound[p]).map(p => ({ position: p, sign: signDraft[p] })));
      signRounds.push(signRound);
      signRound.forEach(sp => { if (sp.ok) signFound[sp.position] = true; });
    } else signRounds.push([]);
    signDraft = [null, null, null, null];
    // Nouvelle proposition à saisir : les cartes non trouvées repartent de zéro.
    draft = draft.map(() => ({ colour: null, value: null }));
    const first = found.indexOf(false);
    sel = first >= 0 ? first : null;
    if (won()) recordKimind(true);
    render();
  }

  // Partie de Kimind enregistrée pour les statistiques : gagnée, ou abandonnée après au
  // moins un tour (nouvelle partie, changement de niveau ou de version, retour au menu).
  function recordKimind(won) {
    if (!game || game.recorded || (!won && !rounds.length)) return;
    game.recorded = true;
    game.won = won;
    game.end = Date.now();
    Store.addKimind({ version: version ? version.id : game.version, level: game.levelName, rounds: rounds.length, won,
      duration: Math.round((Date.now() - game.start) / 1000), nbSolutions: game.nbSolutions });
  }

  // La partie de Kimind en cours, pour le chrono (js/chrono.js).
  window.kimindGame = () => (version && game ? game : null);

  function newGame() {
    recordKimind(false);
    game = version.newGame($("level").value);
    game.start = Date.now();
    game.version = version.id;
    game.levelName = $("level").value;
    rounds = [];
    found = game.solution.map(() => false);
    draft = game.solution.map(() => ({ colour: null, value: null }));
    signRounds = [];
    signFound = [true, false, false, false];
    signDraft = [null, null, null, null];
    sel = 0;
    render();
  }

  // Menu : une carte par version ; l'adresse (#initiale…) garde la version choisie.
  // Menu en quatre parties, comme les rubriques de la page de lancement : Kimind (règles et
  // versions), Les KiJeux (les autres jeux, et Kiboo, qui est une autre application),
  // Amusement (la parade) et Personnalisation (Ego KibooM, statistiques, joueur).
  // t.href : la carte est un vrai lien qui s'ouvre dans un autre onglet (Kiboo, ZeMowg) ; un vrai lien
  // marche partout, même là où le navigateur bloque l'ouverture d'onglet en JavaScript.
  function menuCard(t, open, cls, action) {
    const b = el(t.href ? "a" : "button", "version" + (cls ? " " + cls : ""));
    if (t.href) { b.href = t.href; b.target = "_blank"; b.rel = "noopener"; open = null; b.classList.add("version-link"); }
    else b.type = "button";
    if (t.image) { const img = el("img", "game-img"); img.src = t.image; img.alt = ""; b.append(img); }
    b.append(el("span", "version-name", t.name), el("span", "version-sub", t.subtitle), el("span", "version-desc", t.description));
    if (action) b.append(el("span", "act version-play" + (cls === "extra" ? " ghost" : ""), action));
    if (open) b.addEventListener("click", open); else if (!t.href) b.disabled = true;
    return b;
  }

  function renderMenu() {
    const box = id => { const e = $(id); e.textContent = ""; return e; };
    const kimind = box("versions"), challenge = box("challenge"), games = box("games"), fun = box("fun"), perso = box("perso");
    kimind.append(menuCard(T.menuRules, () => $("dlg-intro").showModal(), "extra", T.menuRules.action));
    VERSIONS.forEach(v => kimind.append(menuCard(T.versions[v.id], () => { location.hash = v.id; }, "", T.play)));
    // Kichallenge (js/kichallenge.js), à part et mis en valeur, comme Kimind : 5 exercices au hasard,
    // chronométrés, records personnels.
    challenge.append(menuCard(Object.assign({ image: "assets/cards/blue-10.webp", description: T.menuKichallenge.description + Kichallenge.recordLine() }, { name: T.menuKichallenge.name, subtitle: T.menuKichallenge.subtitle }), () => { location.hash = "kichallenge"; }, "game-card challenge-card", T.menuKichallenge.action));
    GAMES.filter(g => !g.fun).forEach(g => games.append(menuCard(Object.assign({ image: g.image }, T.games[g.id]), () => { location.hash = g.id; }, "game-card", T.play)));
    games.append(menuCard(Object.assign({ image: "zemowg/zemowg.webp" }, window.BABYCYBER[$("lang").value === "en" ? "en" : "fr"].menu), () => { location.hash = "babycyber"; }, "game-card", window.BABYCYBER[$("lang").value === "en" ? "en" : "fr"].menu.action));
    games.append(menuCard(Object.assign({ image: "assets/cards/red-2.webp", href: "https://mowgai.github.io/Kiboo/" }, T.menuKiboo), null, "game-card extra", T.menuKiboo.action + " ↗"));
    // Les ateliers créatifs (js/creatif.js) : pas de bonne réponse, seulement des idées.
    // BabyCyber (js/babycyber.js) : la cybersécurité pour les 4–8 ans, avec ZeMowg.
    GAMES.filter(g => g.fun).forEach(g => fun.append(menuCard(Object.assign({ image: g.image }, T.games[g.id]), () => { location.hash = g.id; }, "game-card", T.play)));
    fun.append(menuCard(T.menuInvente, () => { location.hash = "invente"; }, "extra", T.menuInvente.action));
    fun.append(menuCard(T.menuIntrus, () => { location.hash = "intrus"; }, "extra", T.menuIntrus.action));
    fun.append(menuCard(T.menuParade, () => Parade.open(T, $("lang").value), "extra", T.menuParade.action));
    // « Pour toi » : l'exercice recommandé (js/coach.js), en premier.
    // « Continuer mon aventure » (js/parcours.js), en premier.
    const adv = Parcours.menuInfo();
    if (adv) perso.append(menuCard({ name: "🧭 " + T.parcours.title, subtitle: Store.player || "", description: adv.text }, adv.run, "extra for-you", T.parcours.go));
    if (Enquete.available()) perso.append(menuCard(T.menuEnquete, () => { location.hash = "enquete"; }, "extra", T.menuEnquete.action));
    perso.append(menuCard(T.menuEgo, () => { location.hash = "ego"; }, "extra", T.menuEgo.action));
    perso.append(menuCard(Object.assign({ image: "zemowg/zemowg.webp", href: ZeMowg.pageUrl() }, T.menuZemowg), null, "extra", T.menuZemowg.action + " ↗"));
    perso.append(menuCard(T.menuStats, () => { location.hash = "stats"; }, "extra", T.menuStats.action));
    perso.append(menuCard(T.menuPlayer, () => Stats.askPlayer(), "extra", T.menuPlayer.action));
    perso.append(menuCard(T.menuSoon, null, "extra soon"));
  }


  // Écran à montrer d'après l'adresse : menu, version de Kimind, autre jeu ou statistiques.
  // Il faut un joueur pour jouer (son prénom est demandé la première fois).
  function route() {
    const hash = location.hash.slice(1);
    const nextVersion = VERSIONS.find(v => v.id === hash);
    const other = GAMES.find(g => g.id === hash);
    const atelier = hash === "invente" || hash === "intrus";
    const challenge = hash === "kichallenge", baby = hash === "babycyber";
    if ((nextVersion || other || atelier || challenge || baby || hash === "ego" || hash === "enquete") && !Store.player) { Stats.askPlayer(route); return; }
    if (version) recordKimind(false);
    version = nextVersion;
    GAMES.forEach(g => { if (g !== other) g.game().leave(); $(g.screen).hidden = g !== other; });
    if (other) other.game().start(T, Parcours.takeLevel(other.id));
    $("stats-screen").hidden = hash !== "stats";
    if (hash === "stats") Stats.openStats();
    $("invente-screen").hidden = hash !== "invente";
    $("intrus-screen").hidden = hash !== "intrus";
    if (atelier) Creatif.start(hash, T);
    $("babycyber-screen").hidden = !baby;
    if (baby) BabyCyber.start(T); else BabyCyber.leave();
    $("kichallenge-screen").hidden = !challenge;
    if (challenge) Kichallenge.start(T);
    $("enquete-screen").hidden = hash !== "enquete";
    if (hash === "enquete") Enquete.start(T);
    $("ego-screen").hidden = hash !== "ego";
    if (hash === "ego") Ego.start(T); else Ego.leave();
    document.body.classList.toggle("on-menu", !hash);
    $("menu-screen").hidden = !!version || !!other || hash === "stats" || hash === "ego" || hash === "enquete" || atelier || challenge || baby;
    $("game-screen").hidden = !version;
    $("game-btns").hidden = !version;
    $("mood-bar").hidden = !version && !other;
    $("chrono-bar").hidden = !version && !other;
    if (version) {
      const lv = Parcours.takeLevel(version.id);       // niveau choisi par le parcours (1 facile, 2 moyen, 3 difficile)
      if (lv) $("level").value = ["easy", "medium", "hard"][lv - 1];
      renderRules();
      newGame();
    }
    window.scrollTo(0, 0);
  }

  function renderRules() {
    const lines = T.rulesBody.slice();
    if (version.id === "kimind5") lines.splice(0, lines.length, ...T.fiveRules);
    if (version.signs === "shown") lines.splice(4, 0, T.signedRule);
    if (version.signs === "hidden") lines.splice(4, 0, T.hiddenSignsRule);
    $("rules-body").textContent = "";
    lines.forEach(line => $("rules-body").append(el("li", "", line)));
  }

  // Langue : choisie dans le menu en haut, gardée dans le navigateur ; à la première visite,
  // celle du navigateur (français si elle n'est pas disponible).
  const LANG_KEY = "kimind-lang";

  function savedLang() {
    try { const l = localStorage.getItem(LANG_KEY); if (LANGS[l]) return l; } catch (e) { /* stockage indisponible */ }
    const nav = (navigator.language || "fr").slice(0, 2);
    return LANGS[nav] ? nav : "fr";
  }

  function setLang(lang) {
    T = LANGS[lang];
    document.documentElement.lang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* stockage indisponible */ }
    applyTexts();
    if (version && game) { renderRules(); render(); }
  }

  function applyTexts() {
    Coach.texts(T);                            // avant l'accueil et le menu, qui affichent « Pour toi »
    Parcours.texts(T);
    Enquete.texts(T);
    Creatif.texts(T);
    Chrono.texts(T);
    Repliques.texts(T);
    ZeMowg.texts(T);
    Gouts.texts(T);
    Kichallenge.texts(T);
    $("lang").setAttribute("aria-label", T.language);
    $("intro-title").textContent = T.introTitle;
    const intro = $("intro");
    intro.textContent = "";
    T.intro.forEach(([term, text]) => intro.append(el("dt", "", term), el("dd", "", text)));
    $("btn-intro-close").textContent = T.close;
    $("kimind-title").textContent = T.kimindTitle;
    $("challenge-title").textContent = T.challengeTitle;
    $("fun-title").textContent = T.funTitle;
    $("perso-title").textContent = T.persoTitle;
    KIBOO_DECK.texts();
    Home.texts(T);
    if (typeof GameDesk !== "undefined") GameDesk.texts(T);
    $("games-title").textContent = T.gamesTitle;
    GameAudio.texts(T);
    Stats.texts(T);
    Ego.texts(T);
    GAMES.forEach(g => g.game().texts(T));
    $("lbl-menu").textContent = T.nav ? T.nav.kimind : T.menu;
    renderMenu();
    $("lbl-level").textContent = T.level;
    $("btn-new").textContent = T.newGame;
    $("lbl-rules").textContent = T.rules;
    $("lbl-order").textContent = T.order;
    $("lbl-hidden").textContent = T.hiddenTitle;
    $("history-empty").textContent = T.historyEmpty;
    $("lbl-offer").textContent = T.offerTitle;
    $("lbl-history").textContent = T.historyTitle;
    $("lbl-colour").textContent = T.chooseColour;
    $("lbl-value").textContent = T.chooseValue;
    $("lbl-possible").textContent = T.showPossible;
    $("rules-title").textContent = T.rules;
    $("btn-close").textContent = T.close;
    const level = $("level").value || "easy";
    $("level").textContent = "";
    Object.keys(K.LEVELS).forEach(k => $("level").append(new Option(T.levels[k], k)));
    $("level").value = level;
  }

  function init() {
    KIBOO_DECK.init();                         // jeu de cartes Classique / Nouveau, avant tout affichage
    GAMES.forEach(g => g.game().init());       // écrans des autres jeux, avant leurs textes
    Object.keys(LANGS).forEach(l => $("lang").append(new Option(LANGS[l].langName, l)));
    $("lang").value = savedLang();
    $("lang").addEventListener("change", () => setLang($("lang").value));
    setLang($("lang").value);
    $("btn-menu").addEventListener("click", () => Home.back());
    Parade.init();
    Ego.init();
    Enquete.init();
    Creatif.init();
    Chrono.init();
    Repliques.init();
    Kichallenge.init();
    BabyCyber.init();
    Parcours.init();
    Coach.init();
    window.addEventListener("kiboom-player", renderMenu);
    document.addEventListener("kiboo:deck", () => { if (!location.hash) renderMenu(); });
    GameAudio.init(() => $("lang").value);
    Stats.init(() => {
      const other = GAMES.find(g => g.id === location.hash.slice(1));
      return { game: location.hash.slice(1) || null, instance: other ? other.game().current() : null };
    });
    window.addEventListener("beforeunload", () => { GAMES.forEach(g => g.game().leave()); recordKimind(false); });
    $("level").addEventListener("change", newGame);
    $("btn-new").addEventListener("click", newGame);
    $("btn-propose").addEventListener("click", propose);
    $("btn-rules").addEventListener("click", () => $("dlg-rules").showModal());
    $("show-possible").addEventListener("change", () => { if ($("show-possible").checked && game) game.help = (game.help || 0) + 1; renderStatus(); });
    window.addEventListener("hashchange", route);
    route();
    Home.init(l => { $("lang").value = l; setLang(l); });
  }

  init();
})();
