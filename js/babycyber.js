/* BabyCyber : la cybersécurité pour les 4–8 ans, avec ZeMowg comme guide. Textes dans lang/babycyber.js.
   Première scène : « Le faux ami ». Un ami (un personnage des cartes, sans le cadre de la carte)
   appelle l'enfant ; plusieurs « amis » se présentent, et un ou deux sont le Loup Masqué déguisé,
   avec un indice (queue ou oreilles de loup, fausse moustache, lunettes noires, mauvaise couleur).
   - Le vrai : il saute de joie, ZeMowg aboie, et on démasque les faux.
   - Un faux : conséquence comique tirée au hasard (avalé, filet, bave, chatouilles, bulle), puis
     ZeMowg explique l'indice et « on rembobine » : l'erreur n'est jamais une faute.
   - « Je demande à un grand » est toujours une bonne réponse ; « ZeMowg, renifle ! » est une aide
     (au choix de l'enfant) : ZeMowg grogne devant un faux.
   Tout est lu à voix haute par ZeMowg (bouton pour le faire taire). Rien n'est demandé à l'enfant
   sur lui-même (pas de vrai prénom) : le jeu ne fait pas ce qu'il apprend à éviter.
   Données : Store.data.babycyber. Export : babycyber_choice/7, babycyber_end/4. */
const BabyCyber = (() => {
  "use strict";
  const ROUNDS = [
    { n: 2, clues: ["moustache"], size: 1.2 },
    { n: 2, clues: ["ears"], size: 1.1 },
    { n: 3, clues: ["glasses", "tail"], size: 1 },
    { n: 3, clues: ["colour", "ears"], size: 0.9 },
    { n: 3, clues: ["tail", "colour"], size: 0.75 },
  ];
  const OOPS = ["eat", "net", "slime", "tickle", "bubble"];
  const VOICE_KEY = "kimind-babycyber-voice";
  let T = null, box = null, game = null, voice = true;
  try { voice = localStorage.getItem(VOICE_KEY) !== "0"; } catch (e) { /* stockage indisponible */ }
  const $ = id => document.getElementById(id);
  const lang = () => (document.documentElement.lang === "en" ? "en" : "fr");
  const B = () => window.BABYCYBER[lang()];
  const S = () => B().scenes.faux_ami;
  const pick = l => l[Math.floor(Math.random() * l.length)];
  const shuffle = l => l.slice().sort(() => Math.random() - 0.5);
  const log = () => Store.data.babycyber || (Store.data.babycyber = []);
  const KEYS = ["blue", "green", "red", "yellow"].flatMap(c => Array.from({ length: 10 }, (_, i) => c + "-" + (i + 1)));
  function charName(key) {
    const m = window.PARADE_MODES || {};
    const g = (m[lang()] || m.fr || {}).gentil || {};
    return g[key] ? g[key].n[0] : key;
  }

  /* ---------- Les dessins ---------- */
  // Un personnage des cartes, sans le cadre : on ne garde que le dessin (recadrage comme dans les ateliers).
  function charHTML(key, w) {
    const fw = w / 0.72, fh = fw * 220 / 145, h = fh * 0.515;
    return `<span class="bc-img" style="width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;background-image:url(assets/cards/${key}.webp);background-size:${fw.toFixed(1)}px ${fh.toFixed(1)}px;background-position:${(-0.14 * fw).toFixed(1)}px ${(-0.17 * fh).toFixed(1)}px"></span>`;
  }
  // Les indices du déguisement (dessinés ici).
  const CLUE = {
    ears: `<svg class="bc-clue bc-ears" viewBox="0 0 100 30"><polygon points="12,30 22,0 34,30" fill="#6B7280" stroke="#374151" stroke-width="2"/><polygon points="66,30 78,0 88,30" fill="#6B7280" stroke="#374151" stroke-width="2"/><polygon points="18,28 22,10 28,28" fill="#F9A8D4"/><polygon points="72,28 78,10 82,28" fill="#F9A8D4"/></svg>`,
    tail: `<svg class="bc-clue bc-tail" viewBox="0 0 60 40"><path d="M2 30 Q20 38 34 26 Q50 12 58 2 Q48 22 40 30 Q26 42 2 34 Z" fill="#6B7280" stroke="#374151" stroke-width="2"/><path d="M50 8 Q54 4 58 2 Q55 8 52 12 Z" fill="#E5E7EB"/></svg>`,
    moustache: `<svg class="bc-clue bc-moustache" viewBox="0 0 100 30"><path d="M50 12 Q38 2 24 8 Q10 14 2 6 Q6 24 24 24 Q40 24 50 16 Q60 24 76 24 Q94 24 98 6 Q90 14 76 8 Q62 2 50 12 Z" fill="#1F2937"/></svg>`,
    glasses: `<svg class="bc-clue bc-glasses" viewBox="0 0 100 30"><rect x="4" y="6" width="38" height="20" rx="8" fill="#111827"/><rect x="58" y="6" width="38" height="20" rx="8" fill="#111827"/><rect x="40" y="12" width="20" height="4" fill="#111827"/><rect x="10" y="9" width="10" height="4" rx="2" fill="#4B5563"/><rect x="64" y="9" width="10" height="4" rx="2" fill="#4B5563"/></svg>`,
    colour: "",
  };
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
  // Écrit le texte dans la bulle de ZeMowg et le lit (spoken : un texte lu plus long que celui écrit).
  function say(text, spoken) {
    const b = box && box.querySelector(".bc-say");
    if (b) b.textContent = text;
    if (voice && typeof Voice !== "undefined") Voice.speak(pronounce(spoken || text), { lang: lang(), gender: "m" });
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
    game = { id: "bc_" + Date.now().toString(36), i: 0, wrongs: 0, asks: 0, sniffs: 0, used: [] };
    newRound();
  }
  function newRound() {
    const cfg = ROUNDS[game.i];
    const friend = pick(KEYS.filter(k => !game.used.includes(k)));
    game.used.push(friend);
    const fakes = cfg.clues.slice(0, cfg.n - 1).map(c => ({ fake: true, clue: c }));
    game.round = { cfg, friend, cands: shuffle([{ fake: false }].concat(fakes)), done: false, sniffed: [], tries: 0 };
    render(true);
  }

  function render(first) {
    const r = game.round, name = charName(r.friend), w = Math.round(150 * Math.min(1.15, Math.max(0.75, r.cfg.size)));
    box.innerHTML = `
      <div class="bc-top"><h2>🛡️ ${B().title} · ${S().name}</h2><span class="bc-step">${game.i + 1} / ${ROUNDS.length}</span>
        <button class="act ghost" type="button" data-b="voice">${voice ? B().voiceOn : B().voiceOff}</button></div>
      <div class="bc-scene">
        <div class="bc-photo"><span class="bc-photo-lbl">📸 ${esc(name)}</span>${charHTML(r.friend, 70)}</div>
        <div class="bc-cands">${r.cands.map((c, k) => `<button type="button" class="bc-cand${c.fake && c.clue === "colour" ? " bc-colour" : ""}" data-k="${k}" style="--s:${r.cfg.size}">
          ${charHTML(r.friend, w)}${c.fake ? CLUE[c.clue] : ""}<span class="bc-mark" hidden></span></button>`).join("")}</div>
        <div class="bc-fx" hidden></div>
      </div>
      <div class="bc-guide">${zmFace()}<p class="bc-say"></p></div>
      <p class="bc-btns"><button class="act" type="button" data-b="ask">${B().ask}</button><button class="act ghost" type="button" data-b="sniff">${B().sniff}</button></p>`;
    box.querySelectorAll(".bc-cand").forEach(b => { b.onclick = () => choose(+b.dataset.k); });
    box.querySelector("[data-b=ask]").onclick = ask;
    box.querySelector("[data-b=sniff]").onclick = sniff;
    box.querySelector("[data-b=voice]").onclick = () => {
      voice = !voice;
      try { localStorage.setItem(VOICE_KEY, voice ? "1" : "0"); } catch (e) { /* idem */ }
      if (!voice && "speechSynthesis" in window) speechSynthesis.cancel();
      box.querySelector("[data-b=voice]").textContent = voice ? B().voiceOn : B().voiceOff;
    };
    const call = (r.cands.length > 2 ? S().callMany : S().call).split("{name}").join(name);
    say(first && game.i === 0 && !r.tries ? S().intro + " " + call : call);
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function record(choice, clue) {
    const r = game.round;
    log().push({ player: Store.player, game: game.id, scene: "faux_ami", round: game.i + 1, n: r.cands.length, choice, clue: clue || null, sniffed: r.sniffed.length > 0, time: Date.now() });
    Store.save();
  }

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
  function lock() { game.round.done = true; box.querySelectorAll(".bc-cand").forEach(b => { b.disabled = true; }); }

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
      say(pick(S().good).split("{name}").join(charName(r.friend)) + (firstFake ? " " + S().clueSaid[firstFake.clue] : ""));
      return endButtons(game.i + 1 < ROUNDS.length ? B().next : "🏁 " + B().next, next);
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
      say(S().explain.replace("{clue}", S().clueSaid[c.clue]));
      // On montre l'indice, puis on rembobine (même manche, les candidats mélangés).
      box.querySelector(`.bc-cand[data-k="${k}"]`).classList.add("bc-show-clue");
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
    endButtons(game.i + 1 < ROUNDS.length ? B().next : "🏁 " + B().next, next);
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
    box.querySelector("[data-b=home]").onclick = () => Home.back();
    say(S().end, S().end + " " + S().lesson);
  }

  function start(t) { T = t; newGame(); }
  function leave() { if ("speechSynthesis" in window && box && !box.hidden) speechSynthesis.cancel(); }
  function texts(t) { T = t; }
  function init() { box = $("babycyber-screen"); }
  return { init, texts, start, leave };
})();
