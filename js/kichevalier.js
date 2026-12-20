/* KiChevalier (KiKnight) : jeu inventé par Malik (« Wisdom Dungeon »). Textes, traits et niveaux :
   lang/kichevalier.js (KICHEVALIER).
   Une règle cachée (un trait, ou plusieurs reliés par « et », parfois « pas … ») choisit les cartes
   gagnantes. Chaque carte cliquée va dans la case verte (exemple positif : le chevalier avance d'une
   case vers l'épée du donjon) ou dans la case rouge (exemple négatif : il reste sur place). Trop de
   cartes rouges : le chevalier ne peut plus arriver, c'est perdu (0 point). Arrivé : des points, plus
   un bonus si l'on retrouve la règle (exacte, ou qui marche avec toutes les cartes jouées).
   L'aide « ? » montre les règles encore possibles : l'espace des versions de l'ILP, c'est-à-dire
   les règles du langage du niveau qui acceptent tous les positifs joués et rejettent tous les négatifs.
   Les traits des cartes viennent de la BK des cartes (Mentaliste.feats, qui suit le jeu de cartes
   Classique / Nouveau) et de leur valeur (pair, plus grand que 5, multiple de 3…). */
const KiChevalier = (() => {
  "use strict";
  const K = () => window.KICHEVALIER;
  const FAMS = ["blue", "green", "red", "yellow"];
  const DECK = FAMS.flatMap(f => Array.from({ length: 10 }, (_, i) => f + "-" + (i + 1)));
  const ROWS = 7, COLS = 7;
  let T = null, level = 1, round = null, screen = null, lostInRow = 0, showHelp = false;
  const q = role => screen.querySelector("[data-r=" + role + "]");
  const X = () => K().text[document.documentElement.lang === "en" ? "en" : "fr"];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const code = k => k[0] + k.split("-")[1];

  /* ---------- La BK : les traits de chaque carte ---------- */
  function has(k, id) {
    const [f, s] = k.split("-"), v = +s;
    if (id.startsWith("fam:")) return id === "fam:" + f;
    if (id === "even") return v % 2 === 0;
    if (id === "odd") return v % 2 === 1;
    if (id === "gt5") return v > 5;
    if (id === "lt5") return v < 5;
    if (id === "mult3") return v % 3 === 0;
    if (id === "rank:small") return v <= 3;
    if (id === "rank:medium") return v >= 4 && v <= 7;
    if (id === "rank:big") return v >= 8;
    const F = typeof Mentaliste !== "undefined" ? Mentaliste.feats()[k] : null;
    return !!(F && F.has(id));
  }
  // Masque d'une liste de cartes sur les 40 (BigInt : un bit par carte).
  const bit = k => 1n << BigInt(DECK.indexOf(k));
  const count = m => { let n = 0; while (m) { n += Number(m & 1n); m >>= 1n; } return n; };
  function litMask(l) {
    let m = 0n;
    DECK.forEach(k => { if (has(k, l.id) !== !!l.neg) m |= bit(k); });
    return m;
  }

  /* ---------- Le langage d'un niveau : toutes les règles possibles ----------
     Un littéral : { id, neg, d } ; une règle : une liste de littéraux reliés par « et ».
     Deux règles qui acceptent exactement les mêmes cartes n'en font qu'une (on garde la plus simple). */
  function language(lv) {
    const lits = [];
    K().traits.forEach(t => {
      if (t.d <= lv.d) lits.push({ id: t.id, neg: false, d: t.d });
      if (lv.neg && t.neg && t.d + 1 <= lv.d) lits.push({ id: t.id, neg: true, d: t.d + 1 });
    });
    lits.forEach(l => { l.mask = litMask(l); });
    const useful = lits.filter(l => l.mask && count(l.mask) < DECK.length);
    const byMask = new Map();
    const keep = (h, mask) => {
      const cost = h.length * 10 + h.reduce((s, l) => s + l.d, 0);
      const old = byMask.get(mask);
      if (!old || cost < old.cost) byMask.set(mask, { lits: h, mask, cost, n: h.length, dmax: Math.max(...h.map(l => l.d)) });
    };
    const grow = (h, mask, from) => {
      keep(h, mask);
      if (h.length >= lv.n) return;
      for (let i = from; i < useful.length; i++) {
        const l = useful[i];
        if (h.some(x => x.id === l.id)) continue;
        const m = mask & l.mask;
        if (!m || m === mask || m === l.mask) continue;          // vide, ou le « et » ne précise rien
        grow(h.concat(l), m, i + 1);
      }
    };
    useful.forEach((l, i) => grow([l], l.mask, i + 1));
    return [...byMask.values()];
  }

  /* ---------- Une partie ---------- */
  function pickRule(lv, hyps) {
    const ok = h => count(h.mask) >= lv.steps && count(h.mask) <= 30;
    // De préférence une règle qui montre la nouveauté du niveau (trait plus difficile, ou « pas … »).
    const novel = h => h.dmax === lv.d || (lv.neg && h.lits.some(l => l.neg));
    let c = hyps.filter(h => ok(h) && h.n === lv.n && novel(h));
    if (!c.length) c = hyps.filter(h => ok(h) && h.n === lv.n);
    if (!c.length) c = hyps.filter(ok);
    return c[Math.floor(Math.random() * c.length)];
  }
  function deal(lv, rule) {
    const pos = shuffle(DECK.filter(k => rule.mask & bit(k)));
    const neg = shuffle(DECK.filter(k => !(rule.mask & bit(k))));
    const P = Math.min(pos.length, lv.steps + 1), N = Math.min(neg.length, lv.hand - P);
    // Des négatifs « presque » : ils respectent tous les traits de la règle sauf un (bons indices).
    const near = neg.filter(k => rule.lits.filter(l => has(k, l.id) !== l.neg).length === rule.lits.length - 1);
    const negs = shuffle(near).slice(0, Math.ceil(N / 2));
    neg.forEach(k => { if (negs.length < N && !negs.includes(k)) negs.push(k); });
    return shuffle(pos.slice(0, P).concat(negs));
  }

  function leave() {
    if (round && !round.done && round.inst) {
      round.inst.ragequit = true;
      round.inst.ragequitTry = round.inst.tries.length;
      round.inst.end = Date.now();
      Store.save();
    }
  }

  /* On part toujours d'une règle, puis on choisit les cartes (demande de l'auteure) : il doit TOUJOURS
     y avoir assez d'exemples positifs dans les cartes proposées pour arriver au but (on avance d'une
     case par positif). Sinon on retire une autre règle ; on ne propose jamais une partie impossible. */
  const winnable = (lv, rule, hand) => !!rule && hand.filter(k => rule.mask & bit(k)).length >= lv.steps;
  function generate(lv, hyps) {
    for (let i = 0; i < 100; i++) {
      const rule = pickRule(lv, hyps);
      if (!rule) break;
      const hand = deal(lv, rule);
      if (winnable(lv, rule, hand)) return { rule, hand };
    }
    // Secours (ne devrait jamais servir) : une règle d'un trait facile, avec assez de cartes.
    const easy = language(K().levels[0]).filter(h => count(h.mask) >= lv.steps);
    const rule = easy[Math.floor(Math.random() * easy.length)];
    return { rule, hand: deal(lv, rule) };
  }
  // Vérification (tests) : n parties par niveau, toutes gagnables ?
  function check(n = 200) {
    return K().levels.map((lv, i) => {
      const hyps = language(lv);
      let bad = 0;
      for (let j = 0; j < n; j++) { const g = generate(lv, hyps); if (!winnable(lv, g.rule, g.hand)) bad++; }
      return { level: i + 1, bad };
    });
  }

  function newRound() {
    leave();
    const lv = K().levels[level - 1], hyps = language(lv), { rule, hand } = generate(lv, hyps);
    round = {
      lv, hyps, rule, hand, pos: [], neg: [], done: false, won: false,
      tryStart: Date.now(), helpThisTry: false, guess: null, options: null, points: 0,
    };
    showHelp = false;
    round.inst = Store.startInstance({
      game: "kichevalier", level, steps: lv.steps, misses: lv.misses,
      cards: round.hand.map(code), rule: rule.lits.map(l => (l.neg ? "not_" : "") + l.id),
    });
    say(X().start, null);
    render();
  }

  const missesLeft = () => round.lv.misses - round.neg.length;
  const stepsLeft = () => round.lv.steps - round.pos.length;

  function play(k) {
    if (round.done) return;
    const good = !!(round.rule.mask & bit(k));
    round.hand = round.hand.filter(x => x !== k);
    (good ? round.pos : round.neg).push(k);
    round.inst.tries.push({ card: code(k), success: good, time: Math.round((Date.now() - round.tryStart) / 100) / 10, autonomous: !round.helpThisTry });
    round.tryStart = Date.now();
    round.helpThisTry = false;
    round.inst.feedback = good ? "appreciative" : "informative";
    if (good && stepsLeft() === 0) return finish(true);
    if (!good && missesLeft() < 0) return finish(false);
    say(good ? X().yes : X().no, good);
    Store.save();
    render();
  }

  function best() {
    const pts = Store.data.instances.filter(i => i.game === "kichevalier" && i.player === Store.player && i.level === level && i.points).map(i => i.points);
    return pts.length ? Math.max(...pts) : 0;
  }

  function finish(won) {
    round.done = true;
    round.won = won;
    round.inst.success = won;
    round.inst.errors = round.neg.length;
    round.inst.end = Date.now();
    if (won) {
      const P = K().points;
      round.points = P.arrive + P.spare * Math.max(0, missesLeft());
      round.inst.points = round.points;
      lostInRow = 0;
      round.options = guessOptions();
      say(goal() ? X().joined(charName(goal())) : X().win, true);
    } else {
      round.inst.points = 0;
      lostInRow++;
      say(X().lost, false);
    }
    Store.save();
    render();
  }

  // Le bonus : la vraie règle, deux autres règles encore possibles, et des règles que les cartes ont éliminées.
  const consistent = h => round.pos.every(k => h.mask & bit(k)) && round.neg.every(k => !(h.mask & bit(k)));
  function versionSpace() { return round.hyps.filter(consistent).sort((a, b) => a.cost - b.cost); }
  function guessOptions() {
    const vs = versionSpace().filter(h => h.mask !== round.rule.mask);
    const other = round.hyps.filter(h => !consistent(h) && h.n === round.rule.n);
    const opts = [round.rule].concat(shuffle(vs.slice(0, 6)).slice(0, 2), shuffle(other).slice(0, 5 - Math.min(2, vs.length) - 1));
    return shuffle(opts);
  }
  function guess(h) {
    if (round.guess) return;
    const P = K().points;
    const r = !h ? "skip" : h.mask === round.rule.mask ? "exact" : consistent(h) ? "consistent" : "wrong";
    const bonus = r === "exact" ? P.exact : r === "consistent" ? P.consistent : 0;
    round.guess = r;
    round.points += bonus;
    round.inst.points = round.points;
    round.inst.ruleGuess = { answer: r, rule: h ? h.lits.map(l => (l.neg ? "not_" : "") + l.id) : null };
    if (r === "exact" && round.neg.length <= 1 && level < K().levels.length) level++;
    else if (round.won && round.neg.length <= 1 && r !== "exact" && level < K().levels.length && Math.random() < 0.5) level++;
    Store.save();
    say(r === "exact" ? X().guessExact(bonus) : r === "consistent" ? X().guessConsistent(bonus) : r === "wrong" ? X().guessWrong : (goal() ? X().joined(charName(goal())) : X().win), r !== "wrong");
    render();
  }

  function help() {
    showHelp = !showHelp;
    if (showHelp) {
      round.helpThisTry = true;
      round.inst.help++;
      (round.inst.helps = round.inst.helps || []).push({ type: "version_space", try: round.inst.tries.length, time: Math.round((Date.now() - round.inst.start) / 100) / 10, left: versionSpace().length });
      Store.save();
    }
    render();
  }

  /* ---------- Le personnage à rejoindre (idée de l'auteure) ----------
     Au lieu de l'épée, le chevalier va rejoindre un personnage des cartes (détouré, sans la carte) :
     celui que l'enfant choisit ici ; sinon son avatar (Ego) ; sinon son chouchou (classement du
     mentaliste) ; sinon l'épée du donjon. Gardé par joueur (Store.data.kcGoal). */
  function goal() {
    const g = (Store.data.kcGoal || {})[Store.player];
    if (g) return g;
    if (Store.avatar) return Store.avatar;
    const r = (Store.data.cardRanks || []).filter(x => x.player === Store.player && x.order && x.order.length).slice(-1)[0];
    return r ? r.order[0] : null;
  }
  function charName(k) {
    const t = ((window.KIBOO_CHARACTERS || {})[document.documentElement.lang === "en" ? "en" : "fr"] || {})[k] || "";
    const m = t.match(/^(?:Je suis|I'm|I am) (.+?) ?!/);
    return m ? m[1] : "";
  }
  let picking = false;
  function pickGoal(k) {
    (Store.data.kcGoal = Store.data.kcGoal || {})[Store.player] = k;
    Store.save();
    picking = false;
    render();
  }

  /* ---------- Affichage ---------- */
  function ruleText(h) {
    const t = Object.fromEntries(K().traits.map(x => [x.id, x]));
    const L = document.documentElement.lang === "en" ? "en" : "fr";
    return h.lits.map(l => (l.neg ? X().not : "") + t[l.id][L]).join(X().and);
  }
  function say(text, good) {
    const m = q("msg");
    m.textContent = text;
    m.className = "cg-msg" + (good === true ? " ok" : good === false ? " ko" : "");
  }
  function render() {
    const keepY = window.scrollY;
    renderScreen();
    if (window.scrollY !== keepY) window.scrollTo(0, keepY);
  }
  const cardBtn = (k, cls) => `<button type="button" class="card face kc-card ${cls || ""}" data-k="${k}" style="background-image:url(${cardImg(k)})" aria-label="${esc(T.colours[k.split("-")[0]] + " " + k.split("-")[1])}"></button>`;
  function renderScreen() {
    q("level").value = level;
    // Le plateau : le chevalier part d'en bas à gauche et monte en diagonale vers l'épée du donjon.
    const steps = round.lv.steps, at = round.pos.length;
    const cell = i => ({ x: i, y: ROWS - 1 - i });
    let board = "";
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = x === ROWS - 1 - y ? x : -1, path = i >= 0 && i <= steps;
      board += `<span class="kc-cell${path ? " path" : ""}${path && i < at ? " done" : ""}"></span>`;
    }
    const g = cell(steps), c = cell(Math.min(at, steps)), goalK = goal();
    q("board").innerHTML = board
      + (goalK ? `<img class="kc-goal kc-goal-char" src="${cutImg(goalK)}" alt="${esc(charName(goalK))}" title="${esc(charName(goalK))}" style="--x:${g.x};--y:${g.y}">`
        : `<span class="kc-goal" style="--x:${g.x};--y:${g.y}" title="${esc(X().sword)}">🏰<b>🗡️</b></span>`)
      + `<img class="kc-knight${round.won ? " won" : ""}" src="assets/kichevalier/chevalier.svg" alt="${esc(X().knight)}" style="--x:${c.x};--y:${c.y}">`
      + (round.won ? `<span class="kc-won">${esc(goalK ? X().joined(charName(goalK)) : X().win.split("!")[0] + " !")}</span>` : "");
    q("goal").innerHTML = `<button type="button" class="act ghost kc-goal-btn">🎯 ${esc(goalK ? X().goal(charName(goalK)) : X().goalPick)}</button>`
      + (picking ? `<div class="kc-pick"><p>${esc(X().goalAsk)}</p>${DECK.map(k => `<button type="button" class="kc-pick-c${k === goalK ? " on" : ""}" data-goal="${k}" title="${esc(charName(k))}"><img src="${cutImg(k)}" alt="${esc(charName(k))}"></button>`).join("")}</div>` : "");
    q("goal").querySelector(".kc-goal-btn").onclick = () => { picking = !picking; render(); };
    q("goal").querySelectorAll("[data-goal]").forEach(b => { b.onclick = () => pickGoal(b.dataset.goal); });
    q("hand").innerHTML = round.hand.map(k => cardBtn(k)).join("");
    q("hand").querySelectorAll("[data-k]").forEach(b => { b.disabled = round.done; b.onclick = () => play(b.dataset.k); });
    q("pos").innerHTML = `<span class="kc-zlabel">✔ ${esc(X().green)}</span>` + round.pos.map(k => cardBtn(k, "small")).join("");
    q("neg").innerHTML = `<span class="kc-zlabel">✖ ${esc(X().red)}</span>` + round.neg.map(k => cardBtn(k, "small")).join("");
    [q("pos"), q("neg")].forEach(z => z.querySelectorAll("button").forEach(b => { b.disabled = true; }));
    q("left").textContent = round.done ? "" : X().actions(stepsLeft() + Math.max(0, missesLeft()), stepsLeft());
    // L'aide : les règles encore possibles (espace des versions).
    q("help").hidden = round.done;
    q("help").setAttribute("aria-pressed", showHelp);
    const box = q("vs");
    if (showHelp && !round.done) {
      const vs = versionSpace();
      box.hidden = false;
      box.innerHTML = !round.pos.length && !round.neg.length ? `<p>${esc(X().helpNone)}</p>`
        : `<p>${esc(X().helpTitle(vs.length))}</p><ul>${vs.slice(0, 5).map(h => `<li>${esc(ruleText(h))}</li>`).join("")}</ul>`;
    } else box.hidden = true;
    // Fin : points, bonus de la règle, la vraie règle.
    const end = q("end");
    end.hidden = !round.done;
    if (round.done) {
      let html = "";
      if (round.won && !round.guess) {
        html += `<p class="kc-ask">${esc(X().guessAsk)}</p><div class="kc-opts">${round.options.map((h, i) => `<button type="button" class="act ghost" data-g="${i}">${esc(ruleText(h))}</button>`).join("")}<button type="button" class="act ghost" data-g="skip">${esc(X().guessSkip)}</button></div>`;
      } else {
        html += `<p class="kc-truth">${esc(round.won ? X().truth : X().lostRule)}<b>${esc(ruleText(round.rule))}</b></p>`;
      }
      if (round.won) html += `<p class="kc-points">${esc(X().points(round.points, best()))}</p>`;
      end.innerHTML = html;
      end.querySelectorAll("[data-g]").forEach(b => { b.onclick = () => guess(b.dataset.g === "skip" ? null : round.options[+b.dataset.g]); });
    }
    q("next").hidden = !round.done || (round.won && !round.guess);
  }

  function init() {
    screen = document.getElementById("kichevalier-screen");
    screen.innerHTML = `
      <div class="other-head">
        <img class="other-face kc-face" src="assets/kichevalier/chevalier.svg" alt="">
        <div><h2 class="other-title" data-r="title"></h2><p class="other-rule" data-r="rule"></p><p class="kc-by" data-r="by"></p></div>
        <div class="other-ctrl">
          <button class="act ghost" type="button" data-r="menu"></button>
          <label class="level-wrap"><span data-r="lbl-level"></span><select data-r="level"></select></label>
        </div>
      </div>
      <div class="table kc-table">
        <div><div class="kc-board" data-r="board" style="--rows:${ROWS};--cols:${COLS}"></div><div class="kc-goalbox" data-r="goal"></div></div>
        <div class="kc-hand" data-r="hand"></div>
      </div>
      <div class="kc-zones"><div class="kc-zone pos" data-r="pos"></div><div class="kc-zone neg" data-r="neg"></div></div>
      <div class="kc-vs" data-r="vs" hidden></div>
      <div class="kc-end" data-r="end" hidden></div>
      <div class="panel cg-panel">
        <div class="pick-row">
          <button class="act ghost" type="button" data-r="help"></button>
          <button class="act big" type="button" data-r="next" hidden></button>
          <span class="cg-msg" data-r="msg" aria-live="polite"></span>
        </div>
        <p class="status" data-r="left"></p>
      </div>`;
    q("help").addEventListener("click", help);
    q("next").addEventListener("click", () => {
      if (!round.won && lostInRow >= 2 && level > 1) { level--; lostInRow = 0; }
      newRound();
    });
    q("level").addEventListener("change", () => { level = Number(q("level").value); lostInRow = 0; newRound(); });
    q("menu").addEventListener("click", () => Home.back("fun"));
    // Jeu de cartes changé (Classique / Nouveau) : les traits des cartes changent, on rejoue une partie.
    document.addEventListener("kiboo:deck", () => { if (round && !screen.hidden) newRound(); else round = null; });
  }

  function texts(t) {
    T = t;
    q("title").textContent = X().name;
    q("rule").textContent = X().rule;
    q("by").textContent = X().by;
    q("lbl-level").textContent = T.level;
    q("menu").textContent = "← " + (T.nav ? T.nav.fun : T.menu);
    q("help").textContent = "❓ " + X().help;
    q("next").textContent = X().next;
    const s = q("level");
    s.textContent = "";
    K().levels.forEach((l, i) => s.append(new Option((i + 1) + " / " + K().levels.length, i + 1)));
    s.value = level;
    if (round) render();
  }

  function start(t, lvl) {
    if (lvl) level = lvl;
    texts(t);
    lostInRow = 0;
    newRound();
  }

  return { init, start, texts, leave, current: () => (round && round.inst ? round.inst.id : null), language, has, check, DECK };
})();
