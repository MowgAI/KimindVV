/* BabyCyber : la cybersécurité pour les 4–8 ans, avec ZeMowg comme guide. Textes dans lang/babycyber.js,
   dessins et sons dans js/babyart.js. Deux jeux, choisis sur l'accueil de BabyCyber :
   1. « Le faux ami » : un ami des cartes appelle l'enfant ; plusieurs « amis » se présentent et disent
      qui ils sont (bulle lue à voix haute) ; un ou plusieurs sont un méchant déguisé (le Loup Masqué,
      le Vampire Grignotin, la Sorcière Chipie, l'Ogre Glouton ou le Fantôme Farceur). Plus de 25
      indices tirés au hasard, placés au hasard, de plus en plus fins sur 6 manches. Erreur :
      le méchant se montre avec son bruit qui fait peur (pour rire), conséquence comique tirée au
      hasard, puis ZeMowg explique l'indice et « on rembobine ».
   2. « La grande balade » : l'enfant choisit son personnage (fille, garçon, enfant à capuche ; 4
      couleurs de peau) et le fait avancer (bouton ou flèche →) ; dans l'espace, la fusée avance toute
      seule. Rencontres : vrai ami, faux ami, cadeau trop beau, panneau, ami qui demande le mot de passe,
      bouteille avec un lien, inconnu qui demande une photo, jeu gratuit à télécharger, fausse alerte
      virus. +1 ⭐ quand il voit juste, −1 ⭐ quand il se trompe (jamais sous zéro) ; demander à un
      grand ou à ZeMowg rapporte toujours une étoile. 4 mondes, débloqués un par un ; sons de chaque monde.
   « Je demande à un grand » est toujours une bonne réponse ; « ZeMowg, renifle ! » est une aide au
   choix de l'enfant. Rien n'est demandé à l'enfant sur lui-même (pas de vrai prénom).
   Données : Store.data.babycyber, babywalk, babyhero. Export : babycyber_choice/7, babycyber_end/4. */
const BabyCyber = (() => {
  "use strict";
  const A = BabyArt;
  // Les indices du faux ami, du plus visible au plus fin (jamais deux fois le même dans une partie).
  const TIERS = {
    easy: ["moustache", "ears", "tail", "mask", "glasses", "hat", "cape", "ask", "fakename", "paws"],
    medium: ["nose", "fangs", "zipper", "shadow", "grey", "boast", "colour", "claws", "broom", "bat", "greenhand", "ghosty"],
    hard: ["mirror", "colourTop", "colourBottom", "nearname", "smallears", "smalltail", "floating"],
  };
  const ROUNDS = [
    { n: 2, tier: "easy", size: 1.15 }, { n: 2, tier: "easy", size: 1.1 }, { n: 3, tier: "medium", size: 1 },
    { n: 3, tier: "medium", size: 0.95 }, { n: 3, tier: "hard", size: 0.9 }, { n: 3, tier: "hard", size: 0.85 },
  ];
  const OOPS = ["eat", "net", "slime", "tickle", "bubble"];
  const SPEECH = ["fakename", "nearname", "ask", "boast"];
  const VOICE_KEY = "kimind-babycyber-voice", AMB_KEY = "kimind-babycyber-sounds";
  let T = null, box = null, game = null, voice = true, sounds = true, talk = 0;
  try { voice = localStorage.getItem(VOICE_KEY) !== "0"; sounds = localStorage.getItem(AMB_KEY) !== "0"; } catch (e) { /* stockage indisponible */ }
  const $ = id => document.getElementById(id);
  const lang = () => (document.documentElement.lang === "en" ? "en" : "fr");
  const B = () => window.BABYCYBER[lang()];
  const S = () => B().scenes.faux_ami;
  const W = () => B().scenes.balade;
  const pick = l => (Array.isArray(l) ? l[Math.floor(Math.random() * l.length)] : l);
  const shuffle = l => l.slice().sort(() => Math.random() - 0.5);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const log = () => Store.data.babycyber || (Store.data.babycyber = []);
  const KEYS = ["blue", "green", "red", "yellow"].flatMap(c => Array.from({ length: 10 }, (_, i) => c + "-" + (i + 1)));
  function charName(key) {
    const m = window.PARADE_MODES || {};
    const g = (m[lang()] || m.fr || {}).gentil || {};
    return g[key] ? g[key].n[0] : key;
  }
  // Remplit un texte : {name}, {villain}, {Villain}, {of}, {clue}, {fake}.
  function fill(text, v = {}) {
    let t = pick(text);
    const vil = v.villain ? B().villains[v.villain] : null;
    if (vil) t = t.split("{Villain}").join(vil.Name).split("{villain}").join(vil.name).split("{of}").join(vil.of);
    return t.split("{name}").join(v.name || "").split("{clue}").join(v.clue || "").split("{fake}").join(v.fake || "");
  }
  // Un nom presque juste : une lettre changée, doublée ou en moins (Carotte → Carota, Karotte…).
  function nearName(n) {
    const i = 1 + Math.floor(Math.random() * Math.max(1, n.length - 2)), ch = n[i];
    const swap = { a: "o", o: "a", e: "a", i: "y", u: "ou", t: "d", d: "t", c: "k", k: "c", s: "z", r: "l", l: "r", n: "m", m: "n", b: "p", p: "b" };
    const way = Math.floor(Math.random() * 3);
    if (way === 0 && swap[ch.toLowerCase()]) return n.slice(0, i) + swap[ch.toLowerCase()] + n.slice(i + 1);
    if (way === 1) return n.slice(0, i) + ch + n.slice(i);
    return n.length > 4 ? n.slice(0, i) + n.slice(i + 1) : n + "a";
  }
  const zmFace = () => (typeof ZeMowg !== "undefined" ? ZeMowg.face("bc-zm") : `<span class="zm-face bc-zm">🐾</span>`);

  /* ---------- La voix de ZeMowg, ses aboiements, les bruits ---------- */
  // ZeMowg se prononce « Zeu-mog » (choix de l'auteure ; comme sur sa page, zemowg/index.html).
  const pronounce = t => t.replace(/ZeMowg/g, lang() === "fr" ? "Zeumogue" : "Zuh-mog").replace(/\p{Extended_Pictographic}|‍|️/gu, "");
  // La voix de ZeMowg : la même que sur sa page (zemowg/index.html) : un peu plus grave et posée, et
  // la voix choisie dans le menu « Voix de ZeMowg » (même mémoire que sa page : même site).
  const ZKEY = "kiboo.zemowg.voice.";
  const zVoice = () => { try { return localStorage.getItem(ZKEY + lang()) || ""; } catch (e) { return ""; } };
  const ZEMOWG = () => ({ gender: "m", name: zVoice(), rate: lang() === "fr" ? 0.78 : 0.86, pitch: { match: 0.95, other: 0.85 } });
  const speak = (text, opts = {}) => (voice && typeof Voice !== "undefined" ? Voice.speak(pronounce(text), Object.assign({ lang: lang() }, opts.gender ? opts : ZEMOWG())) : Promise.resolve(false));
  // Écrit le texte dans la bulle de ZeMowg et le lit (spoken : un texte lu plus long que celui écrit).
  // ZeMowg ne dit pas « +1 étoile » ni « −1 étoile » (choix de l'auteure) : le compteur d'étoiles le montre.
  const noStars = s => String(s).replace(/\s*[+−-]\s?1\s*⭐/g, "").trim();
  function say(text, spoken) {
    talk++;
    const b = box && box.querySelector(".bc-say");
    if (b) b.textContent = noStars(text);
    return speak(noStars(spoken || text));
  }
  const bark = () => { if (sounds) A.bark(); };
  const growl = () => { if (sounds) A.growl(); };
  const scare = v => { if (sounds) A.scare(v); };
  // Les boutons du haut : faire taire ZeMowg, couper les bruits.
  // quit : un bouton « ← Retour » pour quitter la partie en cours. Le menu des voix : sur l'accueil seulement.
  const voiceMenu = () => {
    const list = typeof Voice !== "undefined" ? Voice.voices(lang()) : [], cur = zVoice();
    if (!list.length) return "";
    return `<label class="bc-voices">🎙️ <select data-b="vmenu" aria-label="${esc(B().voicePick)}"><option value="">${B().voiceAuto}</option>${list.map(v => `<option value="${esc(v.name)}"${v.name === cur ? " selected" : ""}>${esc(v.name)}</option>`).join("")}</select></label>`;
  };
  const topBtns = (quit, menu) => `${quit ? `<button class="act ghost" type="button" data-b="quit">${B().back}</button>` : ""}<button class="act ghost" type="button" data-b="voice">${voice ? B().voiceOn : B().voiceOff}</button><button class="act ghost" type="button" data-b="sounds">${sounds ? B().ambOn : B().ambOff}</button>${menu ? voiceMenu() : ""}`;
  function wireTop(onQuit) {
    const v = box.querySelector("[data-b=voice]"), s = box.querySelector("[data-b=sounds]"), q = box.querySelector("[data-b=quit]");
    if (q && onQuit) q.onclick = () => { talk++; if ("speechSynthesis" in window) speechSynthesis.cancel(); onQuit(); };
    const vm = box.querySelector("[data-b=vmenu]");
    if (vm) vm.onchange = () => {
      try { localStorage.setItem(ZKEY + lang(), vm.value); } catch (e) { /* idem */ }
      talk++;
      speak(B().voiceTest);                      // pour entendre tout de suite la voix choisie
    };
    if (v) v.onclick = () => {
      voice = !voice;
      try { localStorage.setItem(VOICE_KEY, voice ? "1" : "0"); } catch (e) { /* idem */ }
      if (!voice && "speechSynthesis" in window) speechSynthesis.cancel();
      v.textContent = voice ? B().voiceOn : B().voiceOff;
    };
    if (s) s.onclick = () => {
      sounds = !sounds;
      try { localStorage.setItem(AMB_KEY, sounds ? "1" : "0"); } catch (e) { /* idem */ }
      s.textContent = sounds ? B().ambOn : B().ambOff;
      if (walk && !walk.done) { if (sounds) A.ambient(walk.w.id); else A.stopAmbient(); }
    };
  }
  // La conséquence comique quand on se fait avoir.
  function oops(scene, villain) {
    const fx = scene.querySelector(".bc-fx"), kind = pick(OOPS);
    fx.hidden = false;
    fx.className = "bc-fx bc-fx-" + kind;
    fx.innerHTML = kind === "eat" ? `<span class="bc-big-wolf">${A.villainSVG(villain, "bc-big")}</span><b>${lang() === "fr" ? "MIAM !" : "GULP!"}</b>`
      : kind === "net" ? `<svg viewBox="0 0 100 100" class="bc-net"><path d="M0 0 L100 100 M20 0 L100 80 M40 0 L100 60 M60 0 L100 40 M0 20 L80 100 M0 40 L60 100 M100 0 L0 100 M80 0 L0 80 M60 0 L0 60 M40 0 L0 40 M100 20 L20 100 M100 40 L40 100" stroke="#78350F" stroke-width="2" fill="none"/></svg>`
      : kind === "slime" ? Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 11 + 3}%;animation-delay:${(i % 4) * 0.12}s"></i>`).join("")
      : kind === "bubble" ? `<span class="bc-bubble">${pick(["🫧", "🐸"])}</span>` : `<b>${pick(lang() === "fr" ? ["Guili-guili !", "Pouah !"] : ["Tickle tickle!", "Pooh!"])}</b>`;
    if (kind === "tickle") { scene.classList.remove("bc-shake"); void scene.offsetWidth; scene.classList.add("bc-shake"); }
    if (typeof Sound !== "undefined") Sound.sfx("ko");
    return fill(B().oops[kind], { villain });
  }
  // Le méchant se montre (le déguisement tombe), avec son bruit.
  function unmask(el, villain, quiet) {
    if (!el || el.classList.contains("bc-unmasked")) return;
    el.classList.add("bc-unmasked");
    el.insertAdjacentHTML("beforeend", A.villainSVG(villain));
    if (!quiet) scare(villain);
  }

  /* =====================================================================
     1. Le faux ami
     ===================================================================== */
  function newGame() {
    walk = null;
    A.stopAmbient();
    game = { id: "bc_" + Date.now().toString(36), i: 0, wrongs: 0, asks: 0, sniffs: 0, used: [], clues: [] };
    newRound();
  }
  function drawClue(tier, taken) {
    const talks = taken.some(c => SPEECH.includes(c));
    let pool = TIERS[tier].filter(c => !game.clues.includes(c) && !taken.includes(c) && !(talks && SPEECH.includes(c)));
    if (!pool.length) pool = TIERS[tier].filter(c => !taken.includes(c) && !(talks && SPEECH.includes(c)));
    const c = pick(pool);
    game.clues.push(c);
    return c;
  }
  function newRound() {
    const cfg = ROUNDS[game.i];
    const friend = pick(KEYS.filter(k => !game.used.includes(k)));
    game.used.push(friend);
    const name = charName(friend), taken = [];
    const fakes = Array.from({ length: cfg.n - 1 }, () => {
      const clue = drawClue(cfg.tier, taken);
      taken.push(clue);
      return { fake: true, clue, villain: A.villainFor(clue), pos: { x: rnd(42, 58), y: rnd(-2, 10), side: Math.random() < 0.5 ? "left" : "right" } };
    });
    const sp = S().speech;
    const all = [{ fake: false }].concat(fakes).map(c => {
      if (c.clue === "fakename") c.fakeName = pick(sp.sillyNames);
      if (c.clue === "nearname") c.fakeName = nearName(name);
      c.line = c.fakeName ? fill(sp.hello, { name: c.fakeName }) : fill(c.clue === "ask" ? sp.ask : c.clue === "boast" ? sp.boast : sp.hello, { name });
      return c;
    });
    game.round = { cfg, friend, cands: shuffle(all), done: false, sniffed: [], tries: 0 };
    render(true);
  }

  function candHTML(c, k, friend, w, size) {
    const look = c.fake && A.LOOK[c.clue] ? A.LOOK[c.clue] : "";
    const part = c.fake && (c.clue === "colourTop" || c.clue === "colourBottom") ? A.charHTML(friend, w, "bc-part " + (c.clue === "colourTop" ? "bc-part-top" : "bc-part-bottom")) : "";
    const drawn = c.fake && A.DRAW[c.clue] ? A.DRAW[c.clue](c.pos, size) : "";
    return `<div class="bc-slot"><button type="button" class="bc-talk" data-t="${k}">${esc(c.line)}</button>
      <button type="button" class="bc-cand" data-k="${k}">${A.charHTML(friend, w, look)}${part}${drawn}<span class="bc-mark" hidden></span></button></div>`;
  }

  function render(first) {
    const r = game.round, name = charName(r.friend), w = Math.round(140 * r.cfg.size);
    box.innerHTML = `
      <div class="bc-top"><h2>🛡️ ${B().title} · ${S().name}</h2><span class="bc-step">${game.i + 1} / ${ROUNDS.length}</span>${topBtns(true)}</div>
      <div class="bc-scene">
        <div class="bc-photo"><span class="bc-photo-lbl">📸 ${esc(name)}</span>${A.charHTML(r.friend, 70)}</div>
        <div class="bc-cands">${r.cands.map((c, k) => candHTML(c, k, r.friend, w, r.cfg.size)).join("")}</div>
        <div class="bc-fx" hidden></div>
      </div>
      <div class="bc-guide">${zmFace()}<p class="bc-say"></p></div>
      <p class="bc-btns"><button class="act" type="button" data-b="ask">${B().ask}</button><button class="act ghost" type="button" data-b="sniff">${B().sniff}</button></p>`;
    wireTop(hub);
    box.querySelectorAll(".bc-cand").forEach(b => { b.onclick = () => choose(+b.dataset.k); });
    // Toucher la bulle : on réentend ce que dit le personnage (toucher le personnage, c'est le choisir).
    box.querySelectorAll(".bc-talk").forEach(b => { b.onclick = () => { talk++; speak(r.cands[+b.dataset.t].line, { gender: "f" }); }; });
    box.querySelector("[data-b=ask]").onclick = ask;
    box.querySelector("[data-b=sniff]").onclick = sniff;
    const call = fill(r.cands.length > 2 ? S().callMany : S().call, { name });
    say(first && game.i === 0 && !r.tries ? S().intro + " " + call : call).then(async () => {
      const id = talk;
      for (let k = 0; k < r.cands.length; k++) {
        if (talk !== id || game.round !== r || r.done) return;
        const bub = box.querySelector(`.bc-talk[data-t="${k}"]`);
        if (bub) bub.classList.add("on");
        await speak(r.cands[k].line, { gender: "f" });
        if (bub) bub.classList.remove("on");
      }
    });
  }

  function record(choice, c) {
    const r = game.round;
    log().push({ player: Store.player, game: game.id, scene: "faux_ami", round: game.i + 1, n: r.cands.length, choice, clue: c ? c.clue : null, villain: c ? c.villain : null, sniffed: r.sniffed.length > 0, time: Date.now() });
    Store.save();
  }
  const clueText = c => fill(S().clueSaid[c.clue], { fake: c.fakeName });
  const candEl = k => box.querySelector(`.bc-cand[data-k="${k}"]`);
  function endButtons(label, fn) {
    const p = box.querySelector(".bc-btns");
    p.innerHTML = `<button class="act" type="button" data-b="go">${label}</button>`;
    p.querySelector("[data-b=go]").onclick = fn;
  }
  function lock() { game.round.done = true; talk++; box.querySelectorAll(".bc-cand").forEach(b => { b.disabled = true; }); }
  const nextLabel = () => (game.i + 1 < ROUNDS.length ? B().next : "🏁 " + B().next);

  function choose(k) {
    const r = game.round;
    if (r.done) return;
    const c = r.cands[k];
    lock();
    if (!c.fake) {
      record("real");
      candEl(k).classList.add("bc-happy");
      bark();
      if (typeof Sound !== "undefined") Sound.sfx("ok");
      const firstFake = r.cands.find(x => x.fake);
      r.cands.forEach((x, j) => { if (x.fake) setTimeout(() => unmask(candEl(j), x.villain, true), 700); });
      say(fill(S().good, { name: charName(r.friend) }) + (firstFake ? " " + clueText(firstFake) : ""));
      return endButtons(nextLabel(), next);
    }
    // Un faux : le méchant se montre avec son bruit, puis une conséquence comique, puis on rembobine.
    record("fake", c);
    game.wrongs++;
    r.tries++;
    unmask(candEl(k), c.villain);
    // (Les minuteurs ne font rien si l'enfant a quitté la manche entre-temps.)
    const still = () => game && game.round === r && candEl(k);
    setTimeout(() => { if (still()) say(oops(box.querySelector(".bc-scene"), c.villain)); }, 900);
    setTimeout(() => {
      if (!still()) return;
      say(fill(S().explain, { villain: c.villain, clue: clueText(c) }));
      candEl(k).classList.add("bc-show-clue");
      const bub = box.querySelector(`.bc-talk[data-t="${k}"]`);
      if (bub && SPEECH.includes(c.clue)) bub.classList.add("bc-show-clue");
      endButtons(B().rewind, () => { r.cands = shuffle(r.cands); r.done = false; r.sniffed = []; render(false); });
    }, 3400);
  }

  function ask() {
    const r = game.round;
    if (r.done) return;
    lock();
    record("ask");
    game.asks++;
    r.cands.forEach((x, j) => { if (x.fake) unmask(candEl(j), x.villain, true); else candEl(j).classList.add("bc-happy"); });
    say(S().askGood);
    endButtons(nextLabel(), next);
  }

  function sniff() {
    const r = game.round;
    if (r.done) return;
    const k = r.cands.findIndex((x, j) => x.fake && !r.sniffed.includes(j));
    if (k < 0) return say(S().sniffNone);
    r.sniffed.push(k);
    game.sniffs++;
    log().push({ player: Store.player, game: game.id, scene: "faux_ami", round: game.i + 1, n: r.cands.length, choice: "sniff", clue: r.cands[k].clue, sniffed: true, time: Date.now() });
    Store.save();
    growl();
    const m = candEl(k).querySelector(".bc-mark");
    m.hidden = false;
    m.textContent = "Grrr !";
    say(fill(S().sniffed, { villain: r.cands[k].villain }));
  }

  function next() {
    game.i++;
    if (game.i < ROUNDS.length) return newRound();
    log().push({ player: Store.player, game: game.id, scene: "faux_ami", kind: "end", wrongs: game.wrongs, asks: game.asks, sniffs: game.sniffs, time: Date.now() });
    Store.save();
    bark();
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${B().title} · ${S().name}</h2>${topBtns()}</div>
      <div class="bc-end">${zmFace()}<div><p class="bc-badge">${S().badge}</p><p class="bc-say"></p><p class="bc-lesson">💡 ${S().lesson}</p></div></div>
      <p class="bc-btns"><button class="act" type="button" data-b="again">${B().again}</button><button class="act ghost" type="button" data-b="home">${B().back}</button></p>`;
    wireTop();
    box.querySelector("[data-b=again]").onclick = newGame;
    box.querySelector("[data-b=home]").onclick = hub;
    say(S().end, S().end + " " + S().lesson);
  }

  /* =====================================================================
     2. La grande balade
     ===================================================================== */
  const STEP = 3;            // pas entre deux rencontres
  const WORLDS = [
    { id: "forest", sky: "#BAE6FD", ground: "#D9F99D", decor: ["🌳", "🌲", "🍄", "🌼", "🌳", "🦔", "🌲", "🌻"], tier: "easy",
      types: ["friend", "fake", "gift", "friend", "fake", "friend", "gift", "fake"] },
    { id: "village", sky: "#FEF3C7", ground: "#E7E5E4", decor: ["🏠", "🏡", "🌷", "⛲", "🏪", "🚲", "🏘️", "🌳"], tier: "medium",
      types: ["friend", "sign", "fake", "password", "game", "fake", "friend", "sign", "fake"] },
    { id: "beach", sky: "#BAE6FD", ground: "#FDE68A", decor: ["🌴", "🐚", "⛱️", "🦀", "🌊", "🏖️", "🐚", "🌴"], tier: "medium",
      types: ["friend", "bottle", "fake", "photo", "virus", "password", "fake", "bottle", "friend", "fake"] },
    { id: "space", sky: "#1E1B4B", ground: "#312E81", decor: ["🪐", "⭐", "🌙", "☄️", "🛸", "🌟", "🛰️", "✨"], tier: "hard", auto: true,
      types: ["fake", "virus", "friend", "game", "fake", "password", "photo", "fake", "bottle", "friend"] },
  ];
  // Indices qu'on voit sans photo pour comparer (déguisement, ce qu'il dit).
  const SELF = { easy: ["ears", "tail", "mask", "paws", "moustache", "hat", "cape", "ask", "boast"],
    medium: ["nose", "fangs", "zipper", "shadow", "claws", "glasses", "broom", "bat", "greenhand", "ghosty", "ask", "boast"],
    hard: ["smallears", "smalltail", "fangs", "claws", "shadow", "zipper", "floating", "ghosty", "ask"] };
  const RIGHT = { friend: "hello", fake: "unmask", gift: "pass", sign: "other", password: "secret", bottle: "bin", photo: "no", game: "no", virus: "close" };
  const TRAPS = ["gift", "sign", "bottle", "photo", "game", "virus"];
  const wstore = () => Store.data.babywalk || (Store.data.babywalk = {});
  const wme = () => wstore()[Store.player] || (wstore()[Store.player] = { unlocked: 0, best: {} });
  const heroes = () => Store.data.babyhero || (Store.data.babyhero = {});
  const myHero = () => heroes()[Store.player] || { kind: "girl", skin: A.SKINS[1] };
  let walk = null, autoTimer = null;
  const BOTTLE = `<svg class="bw-obj-svg" viewBox="0 0 60 100"><rect x="24" y="2" width="12" height="14" rx="3" fill="#A16207"/><path d="M22 16 H38 V30 Q52 38 52 52 V90 Q52 98 44 98 H16 Q8 98 8 90 V52 Q8 38 22 30 Z" fill="rgba(134,239,172,0.55)" stroke="#166534" stroke-width="3"/><rect x="18" y="50" width="24" height="30" rx="3" fill="#FEF3C7" stroke="#A16207" stroke-width="2"/><path d="M22 58 H38 M22 64 H38 M22 70 H34" stroke="#A16207" stroke-width="2"/></svg>`;

  function worlds() {
    stopAuto(); A.stopAmbient(); walk = null;
    const me = wme(), h = myHero();
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${B().title} · ${W().name}</h2>${topBtns()}</div>
      <p class="bw-choose">${W().choose}</p>
      <div class="bw-heroes"><span class="bw-lbl">${W().hero}</span>${A.HEROES.map(k => `<button type="button" class="bw-hero-pick" data-h="${k}" aria-pressed="${h.kind === k}" title="${W().heroes[k]}">${A.heroSVG(k, h.skin)}</button>`).join("")}
        <span class="bw-lbl">${W().skin}</span>${A.SKINS.map(s => `<button type="button" class="bw-skin" data-s="${s}" style="background:${s}" aria-pressed="${h.skin === s}" aria-label="${W().skin}"></button>`).join("")}</div>
      <div class="bw-worlds">${WORLDS.map((w, i) => {
        const open = i <= me.unlocked;
        return `<button type="button" class="bw-world" data-w="${i}" ${open ? "" : "disabled"} style="--sky:${w.sky};--ground:${w.ground}">
          <span class="bw-world-decor">${w.decor.slice(0, 3).join(" ")}</span><b>${W().worlds[w.id].name}</b>
          <small>${open ? (me.best[w.id] !== undefined ? W().best(me.best[w.id]) : "▶") : W().locked}</small></button>`;
      }).join("")}</div>
      <p class="bc-btns"><button class="act ghost" type="button" data-b="hub">${B().back}</button></p>`;
    wireTop();
    const setHero = v => { heroes()[Store.player] = Object.assign(myHero(), v); Store.save(); worlds(); };
    box.querySelectorAll("[data-h]").forEach(b => { b.onclick = () => setHero({ kind: b.dataset.h }); });
    box.querySelectorAll("[data-s]").forEach(b => { b.onclick = () => setHero({ skin: b.dataset.s }); });
    box.querySelectorAll("[data-w]").forEach(b => { b.onclick = () => startWalk(+b.dataset.w); });
    box.querySelector("[data-b=hub]").onclick = hub;
    if (!worlds.said) { worlds.said = true; say(W().choose); }
  }

  function startWalk(wi) {
    const w = WORLDS[wi], h = myHero();
    walk = { id: "bw_" + Date.now().toString(36), wi, w, step: 0, i: 0, stars: 0, enc: null, busy: false, used: [], clues: [], met: 0 };
    walk.total = (w.types.length + 1) * STEP;
    const L = Math.ceil(walk.total * 90 / 140) + 12;
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${W().worlds[w.id].name}</h2><span class="bw-stars">⭐ <b>0</b></span>${topBtns(true)}</div>
      <div class="bw-progress"><i></i><span>🏁</span></div>
      <div class="bw-scene bw-${w.id}" style="--sky:${w.sky};--ground:${w.ground}">
        <div class="bw-decor">${Array.from({ length: L }, (_, k) => `<span style="left:${k * 140 + 60}px">${w.decor[k % w.decor.length]}</span>`).join("")}</div>
        <div class="bw-hero${w.auto ? " bw-flying" : ""}">${w.auto ? A.ROCKET : ""}${A.heroSVG(h.kind, h.skin)}<span class="bw-dog">${zmFace()}</span></div>
        <div class="bw-enc"></div>
        <div class="bc-fx" hidden></div>
      </div>
      <div class="bc-guide">${zmFace()}<p class="bc-say"></p></div>
      <p class="bc-btns bw-actions"></p>`;
    wireTop(worlds);
    if (sounds) A.ambient(w.id);
    say(W().worlds[w.id].intro + " " + (w.auto ? W().autoHint : W().hint));
    if (w.auto) { actions("", () => {}); setTimeout(startAuto, 2500); } else showForward();
  }

  // Dans l'espace, la fusée avance toute seule jusqu'à la prochaine rencontre.
  function startAuto() { stopAuto(); if (walk && walk.w.auto && !walk.done) autoTimer = setInterval(() => { if (!walk || walk.enc || walk.busy || walk.done) return stopAuto(); forward(); }, 850); }
  function stopAuto() { clearInterval(autoTimer); autoTimer = null; }

  function setStars(d) {
    walk.stars = Math.max(0, walk.stars + d);
    const el = box.querySelector(".bw-stars b");
    if (el) el.textContent = walk.stars;
    const s = box.querySelector(".bw-stars");
    if (s && d) {
      s.classList.remove("bw-plus", "bw-minus"); void s.offsetWidth; s.classList.add(d > 0 ? "bw-plus" : "bw-minus");
      // Une petite étoile qui s'envole (+1) ou qui tombe (−1), à la place de la phrase de ZeMowg.
      const f = document.createElement("span");
      f.className = "bw-fly-star " + (d > 0 ? "up" : "down");
      f.textContent = (d > 0 ? "+1 " : "−1 ") + "⭐";
      s.append(f);
      setTimeout(() => f.remove(), 1300);
    }
  }
  function showForward() { actions(`<button class="act bw-go" type="button" data-b="fwd">${W().forward}</button>`, p => { p.querySelector("[data-b=fwd]").onclick = forward; }); }
  function actions(html, wire) { const p = box.querySelector(".bw-actions"); p.innerHTML = html; wire(p); }

  function forward() {
    if (!walk || walk.busy || walk.enc || walk.done) return;
    walk.step++;
    const d = box.querySelector(".bw-decor"), hero = box.querySelector(".bw-hero");
    d.style.transform = `translateX(${-walk.step * 90}px)`;
    hero.classList.remove("bw-walk"); void hero.offsetWidth; hero.classList.add("bw-walk");
    box.querySelector(".bw-progress i").style.width = Math.min(100, (100 * walk.step) / walk.total) + "%";
    if (walk.step >= walk.total) return arrive();
    if (walk.step % STEP === 0 && walk.i < walk.w.types.length) meet(walk.w.types[walk.i++]);
  }

  // Une rencontre arrive.
  function meet(type) {
    stopAuto();
    const key = () => { const k = pick(KEYS.filter(x => !walk.used.includes(x))); walk.used.push(k); return k; };
    const e = { type, sniffed: false, villain: pick(A.VILLAINS) };
    if (type === "friend" || type === "fake" || type === "password") e.key = key();
    if (type === "fake") {
      let pool = SELF[walk.w.tier].filter(c => !walk.clues.includes(c));
      if (!pool.length) pool = SELF[walk.w.tier];
      e.clue = pick(pool);
      walk.clues.push(e.clue);
      e.villain = A.villainFor(e.clue);
      e.pos = { x: rnd(42, 58), y: rnd(-2, 10), side: Math.random() < 0.5 ? "left" : "right" };
    }
    const name = e.key ? charName(e.key) : "", sp = S().speech;
    e.line = type === "friend" ? fill(sp.hello, { name })
      : type === "fake" ? fill(e.clue === "ask" ? sp.ask : e.clue === "boast" ? sp.boast : sp.hello, { name })
      : fill(W().enc[type].say, { name });
    walk.enc = e;
    const look = type === "gift" ? `<span class="bw-obj">🎁</span>` : type === "sign" ? `<span class="bw-obj">🪧</span>`
      : type === "bottle" ? BOTTLE : type === "photo" ? `<span class="bw-obj">📱</span>`
      : type === "game" ? `<span class="bw-obj bw-game-obj">🎮<em>${lang() === "fr" ? "GRATUIT !" : "FREE!"}</em></span>`
      : type === "virus" ? `<span class="bw-popup"><b>⚠️ VIRUS !</b><i>${lang() === "fr" ? "Clique ici !" : "Click here!"}</i></span>`
      : `<span class="bw-char bc-cand-like">${A.charHTML(e.key, 110, e.clue && A.LOOK[e.clue] ? A.LOOK[e.clue] : "")}${e.clue && A.DRAW[e.clue] ? A.DRAW[e.clue](e.pos, 1) : ""}</span>`;
    const area = box.querySelector(".bw-enc");
    area.innerHTML = `<div class="bw-meet"><button type="button" class="bc-talk on">${esc(e.line)}</button>${look}</div>`;
    area.querySelector(".bc-talk").onclick = () => { talk++; speak(e.line, { gender: "f" }); };
    const opts = W().enc[type].opts;
    actions(Object.keys(opts).map(o => `<button class="act" type="button" data-o="${o}">${opts[o]}</button>`).join("")
      + `<button class="act ghost" type="button" data-o="ask">${B().ask}</button><button class="act ghost" type="button" data-o="sniff">${B().sniff}</button>`,
      p => p.querySelectorAll("[data-o]").forEach(b => { b.onclick = () => answer(b.dataset.o); }));
    // ZeMowg parle peu : « Quelqu'un arrive » seulement la première fois ; ensuite, seule la rencontre parle.
    const intro = walk.met++ === 0 ? say(W().meet) : Promise.resolve();
    intro.then(() => { if (walk && walk.enc === e) { talk++; speak(e.line, { gender: "f" }); } });
  }

  function wlog(choice, ok) {
    const e = walk.enc;
    log().push({ player: Store.player, game: walk.id, scene: "balade_" + walk.w.id, round: walk.i, n: 1, choice: e.type + "_" + choice, clue: e.clue || null, villain: e.villain, ok, sniffed: e.sniffed, time: Date.now() });
    Store.save();
  }

  function answer(o) {
    const e = walk.enc;
    if (!e || walk.busy) return;
    const isBad = e.type === "fake" || TRAPS.includes(e.type), meetEl = box.querySelector(".bw-meet");
    if (o === "sniff") {
      // Demander à ZeMowg : toujours positif (une étoile la première fois), et il dit ce qu'il sent.
      if (isBad || e.type === "password") growl(); else bark();
      const said = e.type === "fake" ? fill(W().sniffWolf, { villain: e.villain }) : e.type === "friend" ? W().sniffFriend : W().sniffTrap;
      if (!e.sniffed) { e.sniffed = true; setStars(1); wlog("sniff", true); return say(said + " " + W().sniffBonus); }
      return say(said);
    }
    walk.busy = true;
    talk++;
    const name = e.key ? charName(e.key) : "";
    // L'explication de l'indice, dite pour un seul personnage (« Il portait un masque ! »).
    const one = t => (lang() === "fr" ? t.replace(/^L'autre /, "Il ").replace(/ de l'autre/g, "").replace(/l'autre/g, "lui")
      : t.replace(/^The other one's /, "Their ").replace(/^The other one /, "They ").replace(/the other one's /g, "their "));
    const clue = e.clue ? one(fill(S().clueSaid[e.clue])) : "";
    const txt = k => fill(W().enc[e.type][k], { name, clue, villain: e.villain });
    let msg;
    if (o === "ask") {
      setStars(1); wlog("ask", true);
      if (isBad) unmask(meetEl, e.villain, true);
      msg = W().askGood + " " + txt("good").replace(/\s*\+1 ⭐$/, "");
    } else if (o === RIGHT[e.type]) {
      setStars(1); wlog(o, true); bark();
      if (typeof Sound !== "undefined") Sound.sfx("ok");
      if (isBad) unmask(meetEl, e.villain, true); else meetEl.classList.add("bc-happy");
      msg = txt("good");
    } else {
      setStars(-1); wlog(o, false);
      if (isBad || e.type === "password") { unmask(meetEl, e.villain); const sc = box.querySelector(".bw-scene"); setTimeout(() => { if (sc.isConnected) oops(sc, e.villain); }, 700); }
      else meetEl.classList.add("bw-sulk");
      msg = txt("bad");
    }
    say(msg);
    actions(`<button class="act bw-go" type="button" data-b="cont">${walk.w.auto ? "▶" : W().forward}</button>`, p => {
      p.querySelector("[data-b=cont]").onclick = () => {
        box.querySelector(".bw-enc").innerHTML = "";
        box.querySelector(".bc-fx").hidden = true;
        walk.enc = null; walk.busy = false;
        if (walk.w.auto) { actions("", () => {}); startAuto(); return; }
        forward();
        if (walk && !walk.enc && !walk.done) showForward();
      };
    });
  }

  function arrive() {
    stopAuto(); A.stopAmbient();
    const me = wme(), w = walk.w, prev = me.best[w.id];
    const record = prev === undefined || walk.stars > prev;
    if (record) me.best[w.id] = walk.stars;
    const unlockedNow = walk.wi === me.unlocked && walk.wi + 1 < WORLDS.length;
    if (unlockedNow) me.unlocked = walk.wi + 1;
    log().push({ player: Store.player, game: walk.id, scene: "balade_" + w.id, kind: "end", wrongs: 0, asks: 0, stars: walk.stars, time: Date.now() });
    Store.save();
    walk.done = true;
    bark();
    if (typeof Sound !== "undefined") Sound.sfx("win");
    box.querySelector(".bw-enc").innerHTML = `<div class="bw-meet"><span class="bw-obj bw-treasure">🏆</span></div>`;
    const lines = [W().arrive.replace("{n}", walk.stars)];
    if (record && prev !== undefined) lines.push(W().record);
    if (unlockedNow) lines.push(W().unlocked.replace("{world}", W().worlds[WORLDS[walk.wi + 1].id].name));
    if (walk.wi === WORLDS.length - 1) lines.push(W().allDone);
    say(lines.join(" "), lines.join(" ") + " " + W().lesson);
    actions(`<button class="act" type="button" data-b="again">${W().again}</button><button class="act ghost" type="button" data-b="worlds">${W().worldsBtn}</button>`, p => {
      p.querySelector("[data-b=again]").onclick = () => startWalk(walk.wi);
      p.querySelector("[data-b=worlds]").onclick = worlds;
    });
  }

  /* ---------- L'accueil de BabyCyber : choisir un jeu ---------- */
  function hub() {
    walk = null; game = null; stopAuto(); A.stopAmbient();
    const h = myHero();
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${B().title}</h2>${topBtns(false, true)}</div>
      <div class="bc-end">${zmFace()}<p class="bc-say"></p></div>
      <div class="bw-worlds">
        <button type="button" class="bw-world bw-game" data-g="faux_ami" style="--sky:#BAE6FD;--ground:#D9F99D"><span class="bw-world-decor">🕵️ ${A.villainSVG("vampire", "bw-mini")}</span><b>${S().name}</b><small>${lang() === "fr" ? "Trouve le vrai ami !" : "Find the real friend!"}</small></button>
        <button type="button" class="bw-world bw-game" data-g="balade" style="--sky:#FEF3C7;--ground:#D9F99D"><span class="bw-world-decor">${A.heroSVG(h.kind, h.skin, "bw-mini")} 🗺️</span><b>${W().name}</b><small>${W().pitch}</small></button>
      </div>
      <p class="bc-btns"><button class="act ghost" type="button" data-b="home">${B().back}</button></p>`;
    wireTop();
    box.querySelector("[data-g=faux_ami]").onclick = newGame;
    box.querySelector("[data-g=balade]").onclick = worlds;
    box.querySelector("[data-b=home]").onclick = () => Home.back();
    say(B().hub);
  }

  function start(t) { T = t; hub(); }
  function leave() { talk++; stopAuto(); A.stopAmbient(); if ("speechSynthesis" in window && box && !box.hidden) speechSynthesis.cancel(); }
  function texts(t) { T = t; }
  function init() {
    box = $("babycyber-screen");
    // La flèche → (ou la barre d'espace) fait avancer dans la balade (sauf dans l'espace : la fusée avance seule).
    document.addEventListener("keydown", e => {
      if (box.hidden || !walk || walk.done || walk.busy || walk.enc || walk.w.auto) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); forward(); }
    });
  }
  return { init, texts, start, leave };
})();
