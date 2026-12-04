/* BabyCyber : la cybersécurité pour les 4–8 ans, avec ZeMowg comme guide. Textes dans lang/babycyber.js.
   Première scène : « Le faux ami ». Un ami (un personnage des cartes, sans le cadre de la carte)
   appelle l'enfant ; plusieurs « amis » se présentent et disent qui ils sont (bulle lue à voix haute),
   et un ou plusieurs sont le Loup Masqué déguisé. Les indices changent à chaque partie (plus de 20
   variantes, placées au hasard, de plus en plus fines) :
   - le déguisement : moustache, oreilles, queue, pattes, truffe, crocs, masque, lunettes, fermeture
     éclair du costume, ombre de loup, griffes ;
   - l'apparence : mauvaise couleur (tout, la tête ou le bas), tout gris, à l'envers comme dans un miroir ;
   - ce qu'il dit : un faux nom (inventé, ou presque le bon), une demande de secret (mot de passe,
     adresse, photo, « sans le dire à tes parents »), ou il insiste trop (« le VRAI, promis juré ! »).
   - Le vrai : il saute de joie, ZeMowg aboie, et on démasque les faux.
   - Un faux : conséquence comique tirée au hasard (avalé, filet, bave, chatouilles, bulle), puis
     ZeMowg explique l'indice et « on rembobine » : l'erreur n'est jamais une faute.
   - « Je demande à un grand » est toujours une bonne réponse ; « ZeMowg, renifle ! » est une aide
     (au choix de l'enfant) : ZeMowg grogne devant un faux.
   Rien n'est demandé à l'enfant sur lui-même (pas de vrai prénom) : le jeu ne fait pas ce qu'il
   apprend à éviter. Données : Store.data.babycyber. Export : babycyber_choice/7, babycyber_end/4. */
const BabyCyber = (() => {
  "use strict";
  // Les indices, du plus visible au plus fin. Chaque partie en tire de nouveaux (jamais deux fois le même).
  const TIERS = {
    easy: ["moustache", "ears", "tail", "mask", "glasses", "ask", "fakename", "paws"],
    medium: ["nose", "fangs", "zipper", "shadow", "grey", "boast", "colour", "claws"],
    hard: ["mirror", "colourTop", "colourBottom", "nearname", "smallears", "smalltail"],
  };
  // Six manches : nombre de personnages et difficulté des indices.
  const ROUNDS = [
    { n: 2, tier: "easy", size: 1.15 }, { n: 2, tier: "easy", size: 1.1 }, { n: 3, tier: "medium", size: 1 },
    { n: 3, tier: "medium", size: 0.95 }, { n: 3, tier: "hard", size: 0.9 }, { n: 3, tier: "hard", size: 0.85 },
  ];
  const OOPS = ["eat", "net", "slime", "tickle", "bubble"];
  const VOICE_KEY = "kimind-babycyber-voice";
  let T = null, box = null, game = null, voice = true, talk = 0;
  try { voice = localStorage.getItem(VOICE_KEY) !== "0"; } catch (e) { /* stockage indisponible */ }
  const $ = id => document.getElementById(id);
  const lang = () => (document.documentElement.lang === "en" ? "en" : "fr");
  const B = () => window.BABYCYBER[lang()];
  const S = () => B().scenes.faux_ami;
  const pick = l => l[Math.floor(Math.random() * l.length)];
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
  // Un nom presque juste : une lettre changée, doublée ou en moins (Carotte → Carota, Karotte…).
  function nearName(n) {
    const i = 1 + Math.floor(Math.random() * Math.max(1, n.length - 2)), ch = n[i];
    const swap = { a: "o", o: "a", e: "a", i: "y", u: "ou", t: "d", d: "t", c: "k", k: "c", s: "z", r: "l", l: "r", n: "m", m: "n", b: "p", p: "b" };
    const way = Math.floor(Math.random() * 3);
    if (way === 0 && swap[ch.toLowerCase()]) return n.slice(0, i) + swap[ch.toLowerCase()] + n.slice(i + 1);
    if (way === 1) return n.slice(0, i) + ch + n.slice(i);
    return n.length > 4 ? n.slice(0, i) + n.slice(i + 1) : n + "a";
  }

  /* ---------- Les dessins ---------- */
  // Un personnage des cartes, sans le cadre : on ne garde que le dessin (recadrage comme dans les ateliers).
  function charHTML(key, w, extra = "") {
    const fw = w / 0.72, fh = fw * 220 / 145, h = fh * 0.515;
    return `<span class="bc-img ${extra}" style="width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;background-image:url(assets/cards/${key}.webp);background-size:${fw.toFixed(1)}px ${fh.toFixed(1)}px;background-position:${(-0.14 * fw).toFixed(1)}px ${(-0.17 * fh).toFixed(1)}px"></span>`;
  }
  const G = "#6B7280", D = "#374151";
  // Les déguisements (dessinés ici) ; p : position tirée au hasard (en %), pour qu'ils ne soient jamais au même endroit.
  const DRAW = {
    ears: (p, s) => `<svg class="bc-clue" style="top:${p.y - 6}%;left:${p.x - 22}%;width:${44 * s}%" viewBox="0 0 100 30"><polygon points="8,30 20,0 34,30" fill="${G}" stroke="${D}" stroke-width="2"/><polygon points="66,30 80,0 92,30" fill="${G}" stroke="${D}" stroke-width="2"/><polygon points="15,28 20,10 27,28" fill="#F9A8D4"/><polygon points="73,28 80,10 85,28" fill="#F9A8D4"/></svg>`,
    smallears: (p, s) => DRAW.ears(p, s * 0.55),
    tail: (p, s) => `<svg class="bc-clue" style="top:${p.y + 30}%;${p.side}:-16%;width:${40 * s}%;${p.side === "left" ? "transform:scaleX(-1)" : ""}" viewBox="0 0 60 40"><path d="M2 30 Q20 38 34 26 Q50 12 58 2 Q48 22 40 30 Q26 42 2 34 Z" fill="${G}" stroke="${D}" stroke-width="2"/><path d="M50 8 Q54 4 58 2 Q55 8 52 12 Z" fill="#E5E7EB"/></svg>`,
    smalltail: (p, s) => DRAW.tail(p, s * 0.55),
    moustache: (p, s) => `<svg class="bc-clue" style="top:${p.y + 14}%;left:${p.x - 20}%;width:${40 * s}%" viewBox="0 0 100 30"><path d="M50 12 Q38 2 24 8 Q10 14 2 6 Q6 24 24 24 Q40 24 50 16 Q60 24 76 24 Q94 24 98 6 Q90 14 76 8 Q62 2 50 12 Z" fill="#1F2937"/></svg>`,
    glasses: (p, s) => `<svg class="bc-clue" style="top:${p.y + 2}%;left:${p.x - 28}%;width:${56 * s}%" viewBox="0 0 100 30"><rect x="4" y="6" width="38" height="20" rx="8" fill="#111827"/><rect x="58" y="6" width="38" height="20" rx="8" fill="#111827"/><rect x="40" y="12" width="20" height="4" fill="#111827"/><rect x="10" y="9" width="10" height="4" rx="2" fill="#4B5563"/><rect x="64" y="9" width="10" height="4" rx="2" fill="#4B5563"/></svg>`,
    mask: (p, s) => `<svg class="bc-clue" style="top:${p.y}%;left:${p.x - 32}%;width:${64 * s}%" viewBox="0 0 100 26"><path d="M2 8 Q50 -4 98 8 L94 22 Q72 26 56 16 Q50 12 44 16 Q28 26 6 22 Z" fill="#111827"/><ellipse cx="28" cy="13" rx="9" ry="5" fill="#FDE047"/><ellipse cx="72" cy="13" rx="9" ry="5" fill="#FDE047"/></svg>`,
    nose: (p, s) => `<svg class="bc-clue" style="top:${p.y + 12}%;left:${p.x - 11}%;width:${22 * s}%" viewBox="0 0 40 30"><path d="M4 6 Q20 -4 36 6 Q30 26 20 28 Q10 26 4 6 Z" fill="#111827"/><ellipse cx="14" cy="9" rx="5" ry="3" fill="#6B7280"/></svg>`,
    fangs: (p, s) => `<svg class="bc-clue" style="top:${p.y + 22}%;left:${p.x - 12}%;width:${24 * s}%" viewBox="0 0 40 24"><polygon points="4,0 12,0 8,22" fill="#fff" stroke="${D}" stroke-width="1.5"/><polygon points="28,0 36,0 32,22" fill="#fff" stroke="${D}" stroke-width="1.5"/></svg>`,
    paws: (p, s) => `<svg class="bc-clue" style="bottom:-4%;left:${p.x - 34}%;width:${68 * s}%" viewBox="0 0 100 26"><g fill="${G}" stroke="${D}" stroke-width="2"><ellipse cx="20" cy="16" rx="18" ry="9"/><ellipse cx="80" cy="16" rx="18" ry="9"/></g><g fill="#fff"><circle cx="9" cy="11" r="2"/><circle cx="17" cy="8" r="2"/><circle cx="25" cy="8" r="2"/><circle cx="71" cy="8" r="2"/><circle cx="79" cy="8" r="2"/><circle cx="88" cy="11" r="2"/></g></svg>`,
    claws: (p, s) => `<svg class="bc-clue" style="top:${p.y + 40}%;${p.side}:-6%;width:${22 * s}%" viewBox="0 0 30 20"><g fill="#fff" stroke="${D}" stroke-width="1.5"><path d="M2 2 Q8 10 6 18"/><path d="M12 2 Q18 10 16 18"/><path d="M22 2 Q28 10 26 18"/></g></svg>`,
    zipper: (p, s) => `<svg class="bc-clue" style="top:${p.y + 10}%;left:${p.x - 4}%;height:${60 * s}%" viewBox="0 0 12 100"><rect x="5" y="0" width="2" height="100" fill="#9CA3AF"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i % 2 ? 6 : 2}" y="${i * 8 + 2}" width="4" height="3" fill="#D1D5DB"/>`).join("")}<rect x="1" y="78" width="10" height="14" rx="3" fill="#F59E0B" stroke="${D}"/></svg>`,
    shadow: () => `<svg class="bc-clue bc-shadow" viewBox="0 0 120 40"><path d="M10 34 Q30 20 50 26 L56 6 L64 22 L70 6 L74 26 Q100 22 112 34 Z" fill="rgba(17,24,39,0.45)"/></svg>`,
  };
  // Ce que change l'apparence (classe sur le dessin).
  const LOOK = { colour: "bc-hue", grey: "bc-grey", mirror: "bc-mirror" };
  // Ce qu'il dit (bulle) : nom inventé, nom presque juste, demande de secret, il insiste trop.
  const SPEECH = ["fakename", "nearname", "ask", "boast"];

  // Le Loup Masqué (le méchant, dessiné ici ; à remplacer par une image si l'auteure en trouve une).
  const WOLF = `<svg class="bc-wolf" viewBox="0 0 120 140" aria-hidden="true">
    <ellipse cx="60" cy="128" rx="36" ry="14" fill="#4B5563"/>
    <polygon points="20,46 34,4 52,38" fill="#6B7280" stroke="#374151" stroke-width="2"/><polygon points="68,38 86,4 100,46" fill="#6B7280" stroke="#374151" stroke-width="2"/>
    <polygon points="28,40 34,16 44,38" fill="#F9A8D4"/><polygon points="76,38 86,16 92,40" fill="#F9A8D4"/>
    <ellipse cx="60" cy="66" rx="44" ry="40" fill="#9CA3AF" stroke="#374151" stroke-width="2"/>
    <rect x="18" y="48" width="84" height="20" rx="10" fill="#111827"/>
    <circle cx="43" cy="58" r="7" fill="#FDE047"/><circle cx="77" cy="58" r="7" fill="#FDE047"/><circle cx="45" cy="58" r="3" fill="#111827"/><circle cx="79" cy="58" r="3" fill="#111827"/>
    <ellipse cx="60" cy="90" rx="26" ry="18" fill="#E5E7EB"/><ellipse cx="60" cy="80" rx="9" ry="6" fill="#111827"/>
    <path d="M40 94 Q60 114 80 94 Z" fill="#7F1D1D"/><polygon points="46,95 50,103 54,96" fill="#fff"/><polygon points="66,96 70,103 74,95" fill="#fff"/>
  </svg>`;
  const zmFace = () => (typeof ZeMowg !== "undefined" ? ZeMowg.face("bc-zm") : `<span class="zm-face bc-zm">🐾</span>`);

  /* ---------- La voix de ZeMowg et son aboiement ---------- */
  const pronounce = t => (lang() === "fr" ? t.replace(/ZeMowg/g, "Zemoug") : t.replace(/ZeMowg/g, "Zeh-moog")).replace(/\p{Extended_Pictographic}|‍|️/gu, "");
  const speak = (text, opts = {}) => (voice && typeof Voice !== "undefined" ? Voice.speak(pronounce(text), Object.assign({ lang: lang(), gender: "m" }, opts)) : Promise.resolve(false));
  // Écrit le texte dans la bulle de ZeMowg et le lit (spoken : un texte lu plus long que celui écrit).
  function say(text, spoken) {
    talk++;
    const b = box && box.querySelector(".bc-say");
    if (b) b.textContent = text;
    return speak(spoken || text);
  }
  let ac = null;
  function bark(grr) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = ac || new AC();
    if (ac.state === "suspended") ac.resume();
    const t0 = ac.currentTime + 0.02;
    (grr ? [0] : [0, 0.24]).forEach((x, i) => {
      const t = t0 + x, d = grr ? 0.7 : 0.16;
      const out = ac.createGain(), lp = ac.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = grr ? 500 : 900;
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(grr ? 0.12 : 0.16, t + 0.02);
      out.gain.exponentialRampToValueAtTime(0.0001, t + d);
      lp.connect(out); out.connect(ac.destination);
      const o = ac.createOscillator();
      o.type = grr ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(grr ? 90 : i ? 230 : 250, t);
      o.frequency.exponentialRampToValueAtTime(grr ? 70 : 120, t + d);
      if (grr) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 22; lg.gain.value = 18; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); }
      o.connect(lp); o.start(t); o.stop(t + d + 0.02);
    });
  }

  /* ---------- Une partie ---------- */
  function newGame() {
    game = { id: "bc_" + Date.now().toString(36), i: 0, wrongs: 0, asks: 0, sniffs: 0, used: [], clues: [] };
    newRound();
  }
  // Un indice de cette difficulté, pas encore vu dans la partie (et un seul indice « qui parle » par manche).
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
      return { fake: true, clue, pos: { x: rnd(42, 58), y: rnd(-2, 10), side: Math.random() < 0.5 ? "left" : "right" } };
    });
    // Ce que dit chacun : le vrai dit son nom ; un faux dit son nom… sauf si son indice est dans ce qu'il dit.
    const all = [{ fake: false }].concat(fakes).map(c => {
      const s = S().speech;
      if (c.clue === "fakename") c.fakeName = pick(s.sillyNames);
      if (c.clue === "nearname") c.fakeName = nearName(name);
      c.line = c.clue === "fakename" || c.clue === "nearname" ? pick(s.hello).split("{name}").join(c.fakeName)
        : c.clue === "ask" ? pick(s.ask).split("{name}").join(name)
        : c.clue === "boast" ? pick(s.boast).split("{name}").join(name)
        : pick(s.hello).split("{name}").join(name);
      return c;
    });
    game.round = { cfg, friend, cands: shuffle(all), done: false, sniffed: [], tries: 0 };
    render(true);
  }

  function candHTML(c, k, friend, w, size) {
    const look = c.fake && LOOK[c.clue] ? LOOK[c.clue] : "";
    const part = c.fake && (c.clue === "colourTop" || c.clue === "colourBottom")
      ? charHTML(friend, w, "bc-part " + (c.clue === "colourTop" ? "bc-part-top" : "bc-part-bottom")) : "";
    const drawn = c.fake && DRAW[c.clue] ? DRAW[c.clue](c.pos, size) : "";
    return `<div class="bc-slot"><button type="button" class="bc-talk" data-t="${k}" aria-label="🔊">${esc(c.line)}</button>
      <button type="button" class="bc-cand" data-k="${k}">${charHTML(friend, w, look)}${part}${drawn}<span class="bc-mark" hidden></span></button></div>`;
  }

  function render(first) {
    const r = game.round, name = charName(r.friend), w = Math.round(140 * r.cfg.size);
    box.innerHTML = `
      <div class="bc-top"><h2>🛡️ ${B().title} · ${S().name}</h2><span class="bc-step">${game.i + 1} / ${ROUNDS.length}</span>
        <button class="act ghost" type="button" data-b="voice">${voice ? B().voiceOn : B().voiceOff}</button></div>
      <div class="bc-scene">
        <div class="bc-photo"><span class="bc-photo-lbl">📸 ${esc(name)}</span>${charHTML(r.friend, 70)}</div>
        <div class="bc-cands">${r.cands.map((c, k) => candHTML(c, k, r.friend, w, r.cfg.size)).join("")}</div>
        <div class="bc-fx" hidden></div>
      </div>
      <div class="bc-guide">${zmFace()}<p class="bc-say"></p></div>
      <p class="bc-btns"><button class="act" type="button" data-b="ask">${B().ask}</button><button class="act ghost" type="button" data-b="sniff">${B().sniff}</button></p>`;
    box.querySelectorAll(".bc-cand").forEach(b => { b.onclick = () => choose(+b.dataset.k); });
    // Toucher la bulle : on réentend ce que dit le personnage (toucher le personnage, c'est le choisir).
    box.querySelectorAll(".bc-talk").forEach(b => { b.onclick = () => { talk++; speak(r.cands[+b.dataset.t].line, { gender: "f" }); }; });
    box.querySelector("[data-b=ask]").onclick = ask;
    box.querySelector("[data-b=sniff]").onclick = sniff;
    box.querySelector("[data-b=voice]").onclick = () => {
      voice = !voice;
      try { localStorage.setItem(VOICE_KEY, voice ? "1" : "0"); } catch (e) { /* idem */ }
      if (!voice && "speechSynthesis" in window) speechSynthesis.cancel();
      box.querySelector("[data-b=voice]").textContent = voice ? B().voiceOn : B().voiceOff;
    };
    const call = (r.cands.length > 2 ? S().callMany : S().call).split("{name}").join(name);
    // ZeMowg parle, puis chaque personnage dit sa phrase (sa bulle s'allume pendant ce temps).
    const me = say(first && game.i === 0 && !r.tries ? S().intro + " " + call : call).then(async () => {
      const id = talk;
      for (let k = 0; k < r.cands.length; k++) {
        if (talk !== id || game.round !== r || r.done) return;
        const bub = box.querySelector(`.bc-talk[data-t="${k}"]`);
        if (bub) bub.classList.add("on");
        await speak(r.cands[k].line, { gender: "f" });
        if (bub) bub.classList.remove("on");
      }
    });
    return me;
  }

  function record(choice, clue) {
    const r = game.round;
    log().push({ player: Store.player, game: game.id, scene: "faux_ami", round: game.i + 1, n: r.cands.length, choice, clue: clue || null, sniffed: r.sniffed.length > 0, time: Date.now() });
    Store.save();
  }
  const clueText = c => S().clueSaid[c.clue].split("{fake}").join(c.fakeName || "");

  // Démasquer : le déguisement tombe, le Loup Masqué apparaît.
  function unmask(k, quiet) {
    const el = box.querySelector(`.bc-cand[data-k="${k}"]`);
    if (!el || el.classList.contains("bc-unmasked")) return;
    el.classList.add("bc-unmasked");
    el.insertAdjacentHTML("beforeend", WOLF);
    if (!quiet) el.classList.add("bc-pop");
  }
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
    if (!c.fake) {
      lock();
      record("real");
      box.querySelector(`.bc-cand[data-k="${k}"]`).classList.add("bc-happy");
      bark(false);
      if (typeof Sound !== "undefined") Sound.sfx("ok");
      const firstFake = r.cands.find(x => x.fake);
      r.cands.forEach((x, j) => { if (x.fake) setTimeout(() => unmask(j), 700); });
      say(pick(S().good).split("{name}").join(charName(r.friend)) + (firstFake ? " " + clueText(firstFake) : ""));
      return endButtons(nextLabel(), next);
    }
    // Un faux : le déguisement tombe, puis une conséquence comique, puis on rembobine.
    lock();
    record("fake", c.clue);
    game.wrongs++;
    r.tries++;
    unmask(k);
    const fx = box.querySelector(".bc-fx"), kind = pick(OOPS);
    setTimeout(() => {
      fx.hidden = false;
      fx.className = "bc-fx bc-fx-" + kind;
      fx.innerHTML = kind === "eat" ? `<span class="bc-big-wolf">${WOLF}</span><b>${lang() === "fr" ? "MIAM !" : "GULP!"}</b>`
        : kind === "net" ? `<svg viewBox="0 0 100 100" class="bc-net"><path d="M0 0 L100 100 M20 0 L100 80 M40 0 L100 60 M60 0 L100 40 M0 20 L80 100 M0 40 L60 100 M100 0 L0 100 M80 0 L0 80 M60 0 L0 60 M40 0 L0 40 M100 20 L20 100 M100 40 L40 100" stroke="#78350F" stroke-width="2" fill="none"/></svg>`
        : kind === "slime" ? Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 11 + 3}%;animation-delay:${(i % 4) * 0.12}s"></i>`).join("")
        : kind === "bubble" ? `<span class="bc-bubble">🫧</span>` : `<b>${lang() === "fr" ? "Guili-guili !" : "Tickle tickle!"}</b>`;
      if (kind === "tickle") box.querySelector(".bc-scene").classList.add("bc-shake");
      if (typeof Sound !== "undefined") Sound.sfx("ko");
      say(S().oops[kind]);
    }, 650);
    setTimeout(() => {
      say(S().explain.replace("{clue}", clueText(c)));
      // On montre l'indice, puis on rembobine (même manche, les personnages mélangés).
      box.querySelector(`.bc-cand[data-k="${k}"]`).classList.add("bc-show-clue");
      const bub = box.querySelector(`.bc-talk[data-t="${k}"]`);
      if (bub && SPEECH.includes(c.clue)) bub.classList.add("bc-show-clue");
      endButtons(B().rewind, () => {
        r.cands = shuffle(r.cands);
        r.done = false;
        r.sniffed = [];
        render(false);
      });
    }, 3200);
  }

  function ask() {
    const r = game.round;
    if (r.done) return;
    lock();
    record("ask");
    game.asks++;
    r.cands.forEach((x, j) => { if (x.fake) unmask(j, true); else box.querySelector(`.bc-cand[data-k="${j}"]`).classList.add("bc-happy"); });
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
    bark(true);
    const m = box.querySelector(`.bc-cand[data-k="${k}"] .bc-mark`);
    m.hidden = false;
    m.textContent = "Grrr !";
    say(S().sniffed);
  }

  function next() {
    game.i++;
    if (game.i < ROUNDS.length) return newRound();
    log().push({ player: Store.player, game: game.id, scene: "faux_ami", kind: "end", wrongs: game.wrongs, asks: game.asks, sniffs: game.sniffs, time: Date.now() });
    Store.save();
    bark(false);
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${B().title} · ${S().name}</h2></div>
      <div class="bc-end">${zmFace()}<div><p class="bc-badge">${S().badge}</p><p class="bc-say"></p><p class="bc-lesson">💡 ${S().lesson}</p></div></div>
      <p class="bc-btns"><button class="act" type="button" data-b="again">${B().again}</button><button class="act ghost" type="button" data-b="home">${B().back}</button></p>`;
    box.querySelector("[data-b=again]").onclick = newGame;
    box.querySelector("[data-b=home]").onclick = hub;
    say(S().end, S().end + " " + S().lesson);
  }

  /* =====================================================================
     La grande balade : l'enfant fait avancer son avatar (bouton ou flèche →) dans un monde ; il
     rencontre des personnages et des pièges. Une étoile quand il voit juste, une étoile volée par
     le Loup quand il se trompe (jamais en dessous de zéro) ; demander à un grand ou à ZeMowg
     rapporte toujours une étoile. Quatre mondes, chacun débloqué par le précédent ; record par monde
     (comparé à lui-même seulement). Données : Store.data.babywalk[joueur] = { unlocked, best }.
     ===================================================================== */
  const STEP = 3;            // pas entre deux rencontres
  const WORLDS = [
    { id: "forest", sky: "#BAE6FD", ground: "#86EFAC", decor: ["🌳", "🌲", "🍄", "🌼", "🌳", "🦔", "🌲", "🌻"], tier: "easy",
      types: ["friend", "fake", "gift", "friend", "fake", "friend", "gift", "fake"] },
    { id: "village", sky: "#FDE68A", ground: "#D6D3D1", decor: ["🏠", "🏡", "🌷", "⛲", "🏪", "🚲", "🏘️", "🌳"], tier: "medium",
      types: ["friend", "sign", "fake", "password", "gift", "fake", "friend", "sign", "fake"] },
    { id: "beach", sky: "#7DD3FC", ground: "#FDE68A", decor: ["🌴", "🐚", "⛱️", "🦀", "🌊", "🏖️", "🐚", "🌴"], tier: "medium",
      types: ["friend", "bottle", "fake", "photo", "password", "fake", "bottle", "friend", "fake"] },
    { id: "space", sky: "#1E1B4B", ground: "#4C1D95", decor: ["🪐", "⭐", "🌙", "☄️", "🛸", "🌟", "🛰️", "✨"], tier: "hard",
      types: ["fake", "photo", "friend", "bottle", "fake", "password", "sign", "fake", "gift", "friend"] },
  ];
  // Indices qu'on voit sans photo pour comparer (déguisement, ce qu'il dit).
  const SELF = { easy: ["ears", "tail", "mask", "paws", "moustache", "ask", "boast"], medium: ["nose", "fangs", "zipper", "shadow", "claws", "glasses", "ask", "boast"], hard: ["smallears", "smalltail", "fangs", "claws", "shadow", "zipper", "ask"] };
  // Pour chaque sorte de rencontre : la bonne réponse et la mauvaise.
  const RIGHT = { friend: "hello", fake: "unmask", gift: "pass", sign: "other", password: "secret", bottle: "bin", photo: "no" };
  const TRAPS = ["gift", "sign", "bottle", "photo"];
  const W = () => S2().balade;
  const S2 = () => B().scenes;
  const wstore = () => Store.data.babywalk || (Store.data.babywalk = {});
  const wme = () => wstore()[Store.player] || (wstore()[Store.player] = { unlocked: 0, best: {} });
  let walk = null;

  const BOTTLE = `<svg class="bw-obj-svg" viewBox="0 0 60 100"><rect x="24" y="2" width="12" height="14" rx="3" fill="#A16207"/><path d="M22 16 H38 V30 Q52 38 52 52 V90 Q52 98 44 98 H16 Q8 98 8 90 V52 Q8 38 22 30 Z" fill="rgba(134,239,172,0.55)" stroke="#166534" stroke-width="3"/><rect x="18" y="50" width="24" height="30" rx="3" fill="#FEF3C7" stroke="#A16207" stroke-width="2"/><path d="M22 58 H38 M22 64 H38 M22 70 H34" stroke="#A16207" stroke-width="2"/></svg>`;

  function worlds() {
    const me = wme();
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${B().title} · ${W().name}</h2></div>
      <p class="bw-choose">${W().choose}</p>
      <div class="bw-worlds">${WORLDS.map((w, i) => {
        const open = i <= me.unlocked;
        return `<button type="button" class="bw-world" data-w="${i}" ${open ? "" : "disabled"} style="--sky:${w.sky};--ground:${w.ground}">
          <span class="bw-world-decor">${w.decor.slice(0, 3).join(" ")}</span><b>${W().worlds[w.id].name}</b>
          <small>${open ? (me.best[w.id] !== undefined ? W().best(me.best[w.id]) : "▶") : W().locked}</small></button>`;
      }).join("")}</div>
      <p class="bc-btns"><button class="act ghost" type="button" data-b="hub">${B().back}</button></p>`;
    box.querySelectorAll("[data-w]").forEach(b => { b.onclick = () => startWalk(+b.dataset.w); });
    box.querySelector("[data-b=hub]").onclick = hub;
    say(W().choose);
  }

  function startWalk(wi) {
    const w = WORLDS[wi];
    walk = { id: "bw_" + Date.now().toString(36), wi, w, step: 0, i: 0, stars: 0, enc: null, busy: false, used: [], clues: [] };
    walk.total = (w.types.length + 1) * STEP;
    const L = Math.ceil(walk.total * 90 / 140) + 12;
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${W().worlds[w.id].name}</h2><span class="bw-stars">⭐ <b>0</b></span>
        <button class="act ghost" type="button" data-b="voice">${voice ? B().voiceOn : B().voiceOff}</button></div>
      <div class="bw-progress"><i></i><span>🏁</span></div>
      <div class="bw-scene" style="--sky:${w.sky};--ground:${w.ground}">
        <div class="bw-decor">${Array.from({ length: L }, (_, k) => `<span style="left:${k * 140 + 60}px">${w.decor[k % w.decor.length]}</span>`).join("")}</div>
        <div class="bw-hero">${charHTML(Store.avatar || "blue-10", 96)}<span class="bw-dog">${zmFace()}</span></div>
        <div class="bw-enc"></div>
        <div class="bc-fx" hidden></div>
      </div>
      <div class="bc-guide">${zmFace()}<p class="bc-say"></p></div>
      <p class="bc-btns bw-actions"></p>`;
    box.querySelector("[data-b=voice]").onclick = () => {
      voice = !voice;
      try { localStorage.setItem(VOICE_KEY, voice ? "1" : "0"); } catch (e) { /* idem */ }
      if (!voice && "speechSynthesis" in window) speechSynthesis.cancel();
      box.querySelector("[data-b=voice]").textContent = voice ? B().voiceOn : B().voiceOff;
    };
    showForward();
    say(W().worlds[w.id].intro + " " + W().hint);
  }

  function setStars(d) {
    walk.stars = Math.max(0, walk.stars + d);
    const el = box.querySelector(".bw-stars b");
    if (el) el.textContent = walk.stars;
    const s = box.querySelector(".bw-stars");
    if (s && d) { s.classList.remove("bw-plus", "bw-minus"); void s.offsetWidth; s.classList.add(d > 0 ? "bw-plus" : "bw-minus"); }
  }
  function showForward() {
    const p = box.querySelector(".bw-actions");
    p.innerHTML = `<button class="act bw-go" type="button" data-b="fwd">${W().forward}</button>`;
    p.querySelector("[data-b=fwd]").onclick = forward;
  }
  function actions(html, wire) { const p = box.querySelector(".bw-actions"); p.innerHTML = html; wire(p); }

  function forward() {
    if (!walk || walk.busy || walk.enc) return;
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
    const key = () => { const k = pick(KEYS.filter(x => x !== Store.avatar && !walk.used.includes(x))); walk.used.push(k); return k; };
    const e = { type, sniffed: false };
    if (type === "friend" || type === "fake" || type === "password") e.key = key();
    if (type === "fake") {
      let pool = SELF[walk.w.tier].filter(c => !walk.clues.includes(c));
      if (!pool.length) pool = SELF[walk.w.tier];
      e.clue = pick(pool);
      walk.clues.push(e.clue);
      e.pos = { x: rnd(42, 58), y: rnd(-2, 10), side: Math.random() < 0.5 ? "left" : "right" };
    }
    const name = e.key ? charName(e.key) : "", sp = S().speech;
    e.line = type === "friend" ? pick(sp.hello).split("{name}").join(name)
      : type === "fake" ? (e.clue === "ask" ? pick(sp.ask) : e.clue === "boast" ? pick(sp.boast) : pick(sp.hello)).split("{name}").join(name)
      : W().enc[type].say.split("{name}").join(name);
    walk.enc = e;
    const look = type === "gift" ? `<span class="bw-obj">🎁</span>` : type === "sign" ? `<span class="bw-obj">🪧</span>`
      : type === "bottle" ? BOTTLE : type === "photo" ? `<span class="bw-obj">📱</span>`
      : `<span class="bw-char">${charHTML(e.key, 110)}${e.clue && DRAW[e.clue] ? DRAW[e.clue](e.pos, 1) : ""}</span>`;
    const box2 = box.querySelector(".bw-enc");
    box2.innerHTML = `<div class="bw-meet"><button type="button" class="bc-talk on">${esc(e.line)}</button>${look}</div>`;
    box2.querySelector(".bc-talk").onclick = () => { talk++; speak(e.line, { gender: "f" }); };
    const opts = W().enc[type].opts;
    actions(Object.keys(opts).map(o => `<button class="act" type="button" data-o="${o}">${opts[o]}</button>`).join("")
      + `<button class="act ghost" type="button" data-o="ask">${B().ask}</button><button class="act ghost" type="button" data-o="sniff">${B().sniff}</button>`,
      p => p.querySelectorAll("[data-o]").forEach(b => { b.onclick = () => answer(b.dataset.o); }));
    say(W().meet).then(() => { const id = talk; if (walk && walk.enc === e && talk === id) speak(e.line, { gender: "f" }); });
  }

  function wlog(choice, ok) {
    const e = walk.enc;
    log().push({ player: Store.player, game: walk.id, scene: "balade_" + walk.w.id, round: walk.i, n: 1, choice: e.type + "_" + choice, clue: e.clue || null, ok, sniffed: e.sniffed, time: Date.now() });
    Store.save();
  }
  // Le méchant se montre (déguisement qui tombe, ou il sort du piège).
  function reveal() {
    const m = box.querySelector(".bw-meet");
    if (m && !m.querySelector(".bc-wolf")) { m.classList.add("bc-unmasked"); m.insertAdjacentHTML("beforeend", WOLF); }
  }
  function oops() {
    const fx = box.querySelector(".bc-fx"), kind = pick(OOPS);
    fx.hidden = false;
    fx.className = "bc-fx bc-fx-" + kind;
    fx.innerHTML = kind === "eat" ? `<span class="bc-big-wolf">${WOLF}</span><b>${lang() === "fr" ? "MIAM !" : "GULP!"}</b>`
      : kind === "slime" ? Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 11 + 3}%;animation-delay:${(i % 4) * 0.12}s"></i>`).join("")
      : kind === "bubble" ? `<span class="bc-bubble">🫧</span>` : kind === "net" ? `<b>${lang() === "fr" ? "Attrapé !" : "Caught!"}</b>` : `<b>${lang() === "fr" ? "Guili-guili !" : "Tickle tickle!"}</b>`;
    if (typeof Sound !== "undefined") Sound.sfx("ko");
    setTimeout(() => { fx.hidden = true; }, 1800);
  }

  function answer(o) {
    const e = walk.enc;
    if (!e || walk.busy) return;
    const isWolf = e.type === "fake" || TRAPS.includes(e.type);
    if (o === "sniff") {
      // Demander à ZeMowg : toujours positif (une étoile la première fois), et il dit ce qu'il sent.
      bark(isWolf || e.type === "password");
      const said = e.type === "fake" ? W().sniffWolf : e.type === "friend" ? W().sniffFriend : W().sniffTrap;
      if (!e.sniffed) { e.sniffed = true; setStars(1); wlog("sniff", true); return say(said + " " + W().sniffBonus); }
      return say(said);
    }
    walk.busy = true;
    const name = e.key ? charName(e.key) : "";
    // L'explication de l'indice, dite pour un seul personnage (« Il portait un masque ! »).
    const one = t => (lang() === "fr" ? t.replace(/^L'autre /, "Il ").replace(/ de l'autre/g, "").replace(/l'autre/g, "lui")
      : t.replace(/^The other one's /, "Their ").replace(/^The other one /, "They ").replace(/the other one's /g, "their "));
    const clue = e.clue ? one(S().clueSaid[e.clue].split("{fake}").join("")) : "";
    const txt = k => W().enc[e.type][k].split("{name}").join(name).split("{clue}").join(clue);
    let msg;
    if (o === "ask") {
      setStars(1); wlog("ask", true);
      if (isWolf) reveal();
      msg = W().askGood + " " + txt("good").replace(/\s*\+1 ⭐$/, "");
    } else if (o === RIGHT[e.type]) {
      setStars(1); wlog(o, true); bark(false);
      if (typeof Sound !== "undefined") Sound.sfx("ok");
      if (isWolf) reveal(); else box.querySelector(".bw-meet").classList.add("bc-happy");
      msg = txt("good");
    } else {
      setStars(-1); wlog(o, false);
      if (isWolf || e.type === "password") { reveal(); oops(); } else box.querySelector(".bw-meet").classList.add("bw-sulk");
      msg = txt("bad");
    }
    say(msg);
    actions(`<button class="act bw-go" type="button" data-b="cont">${W().forward}</button>`, p => {
      p.querySelector("[data-b=cont]").onclick = () => {
        box.querySelector(".bw-enc").innerHTML = "";
        walk.enc = null; walk.busy = false;
        forward();
        if (walk && !walk.enc && walk.step < walk.total) showForward();
      };
    });
  }

  function arrive() {
    const me = wme(), w = walk.w, prev = me.best[w.id];
    const record = prev === undefined || walk.stars > prev;
    if (record) me.best[w.id] = walk.stars;
    const unlockedNow = walk.wi === me.unlocked && walk.wi + 1 < WORLDS.length;
    if (unlockedNow) me.unlocked = walk.wi + 1;
    log().push({ player: Store.player, game: walk.id, scene: "balade_" + w.id, kind: "end", wrongs: 0, asks: 0, stars: walk.stars, time: Date.now() });
    Store.save();
    bark(false);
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
    walk.done = true;
  }

  /* ---------- L'accueil de BabyCyber : choisir un jeu ---------- */
  function hub() {
    walk = null;
    box.innerHTML = `<div class="bc-top"><h2>🛡️ ${B().title}</h2><button class="act ghost" type="button" data-b="voice">${voice ? B().voiceOn : B().voiceOff}</button></div>
      <div class="bc-end">${zmFace()}<p class="bc-say"></p></div>
      <div class="bw-worlds">
        <button type="button" class="bw-world bw-game" data-g="faux_ami" style="--sky:#BAE6FD;--ground:#86EFAC"><span class="bw-world-decor">🕵️</span><b>${S().name}</b><small>${lang() === "fr" ? "Trouve le vrai ami !" : "Find the real friend!"}</small></button>
        <button type="button" class="bw-world bw-game" data-g="balade" style="--sky:#FDE68A;--ground:#86EFAC"><span class="bw-world-decor">🗺️</span><b>${W().name}</b><small>${W().pitch}</small></button>
      </div>
      <p class="bc-btns"><button class="act ghost" type="button" data-b="home">${B().back}</button></p>`;
    box.querySelector("[data-g=faux_ami]").onclick = newGame;
    box.querySelector("[data-g=balade]").onclick = worlds;
    box.querySelector("[data-b=home]").onclick = () => Home.back();
    box.querySelector("[data-b=voice]").onclick = () => {
      voice = !voice;
      try { localStorage.setItem(VOICE_KEY, voice ? "1" : "0"); } catch (e) { /* idem */ }
      if (!voice && "speechSynthesis" in window) speechSynthesis.cancel();
      box.querySelector("[data-b=voice]").textContent = voice ? B().voiceOn : B().voiceOff;
    };
    say(B().hub);
  }

  function start(t) { T = t; hub(); }
  function leave() { talk++; if ("speechSynthesis" in window && box && !box.hidden) speechSynthesis.cancel(); }
  function texts(t) { T = t; }
  function init() {
    box = $("babycyber-screen");
    // La flèche → (ou la barre d'espace) fait avancer dans la balade.
    document.addEventListener("keydown", e => {
      if (box.hidden || !walk || walk.done || walk.busy || walk.enc) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); forward(); }
    });
  }
  return { init, texts, start, leave };
})();
