/* « ZeMowg le mentaliste » (nom de l'auteure), dans Ego ZeMowg.
   ZeMowg montre une carte de Kiboo à la fois ; l'enfant dit s'il l'aime, bof, ou pas. ZeMowg choisit
   les cartes suivantes pour vérifier ses idées, puis dit ce qu'il a compris, avec ses raisons.

   C'est de l'ILP (comme l'enquête de Kimba, js/enquete.js) : exemples positifs = cartes aimées,
   négatifs = cartes pas aimées, les « bof » sont retirés. La BK est dans lang/bk-cartes.js (la BK de
   l'auteure + les abstractions). ZeMowg cherche la règle la plus générale qui couvre les cartes aimées
   sans couvrir celles qui ne le sont pas (« les mammifères » ; s'il y a l'ours dans les négatifs :
   « les animaux de compagnie », et il dit pourquoi). Couverture séquentielle, 3 règles au plus, une ou
   deux idées par règle ; une exception permise si la règle couvre au moins 4 cartes aimées (« … sauf Rex ? »).
   Puis il compare avec ce que l'enfant a dit dans le questionnaire (peurs, avatar, « Ceci ou cela ? »,
   passe-temps) : « Tiens… tu m'expliques ? ». Le but : un dialogue.
   Données : Store.data.mentaliste (réponses), mentalRules (avis sur les règles), mentalTalk (explications).
   Export : card_preference/4, mentalist_rule/5, mentalist_talk/4, card_concept/2 (js/stats.js). */
const Mentaliste = (() => {
  "use strict";
  const BK = () => window.BK_CARTES;
  const ROUND = 12;                                   // cartes par tour avant que ZeMowg parle
  const lang = () => (document.getElementById("lang") || {}).value === "en" ? "en" : "fr";
  const X = () => BK().text[lang()];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const pick = l => l[Math.floor(Math.random() * l.length)];
  const DECK = ["blue", "green", "red", "yellow"].flatMap(c => Array.from({ length: 10 }, (_, i) => c + "-" + (i + 1)));
  const card = (k, cls = "") => `<span class="card face ${cls}" style="background-image:url(assets/cards/${k}.webp)" role="img" aria-label="${esc(name(k))}"></span>`;
  function name(k) {
    const t = ((window.KIBOO_CHARACTERS || {})[lang()] || {})[k] || "";
    const m = t.match(/^(?:Je suis|I'm|I am) (.+?) ?!/);
    return m ? m[1] : k;
  }
  const names = l => {
    const n = l.map(name);
    const and = lang() === "en" ? " and " : " et ";
    return n.length < 2 ? n.join("") : n.slice(0, -1).join(", ") + and + n[n.length - 1];
  };

  /* ---------- La BK : les traits de chaque carte ---------- */
  let FEATS = null;                                   // carte → Set des traits (concepts et surface)
  function ancestors(c, out) {
    if (out.has(c)) return out;
    out.add(c);
    ((BK().concepts[c] || {}).is || []).forEach(p => ancestors(p, out));
    return out;
  }
  function feats() {
    if (FEATS) return FEATS;
    const B = BK().base;
    FEATS = {};
    DECK.forEach(k => {
      const ch = B.character[k], s = new Set();
      ancestors(B.family[k.split("-")[0]], s);
      (BK().is[ch] || []).forEach(c => ancestors(c, s));
      if (B.color[ch]) s.add("color:" + B.color[ch]);
      if (B.legs[ch] === 4) s.add("legs:4");
      s.add(+k.split("-")[1] > 5 ? "rank:big" : "rank:small");
      FEATS[k] = new Set([...s].filter(f => BK().concepts[f]));
    });
    return FEATS;
  }
  const has = (k, h) => h.every(f => feats()[k].has(f));
  const deckCover = h => DECK.filter(k => has(k, h));
  const kind = f => BK().concepts[f].kind || "concept";
  const say = f => BK().concepts[f].say[lang()];

  /* ---------- L'apprentissage (ILP léger) ---------- */
  function candidates(pos) {
    const singles = [...new Set(pos.flatMap(k => [...feats()[k]]))].map(f => [f]);
    const good = singles.filter(h => pos.filter(k => has(k, h)).length >= 2);
    const pairs = [];
    for (let i = 0; i < good.length; i++) for (let j = i + 1; j < good.length; j++) {
      const h = [good[i][0], good[j][0]];
      const d = deckCover(h).length;
      if (d >= 2 && d < deckCover([h[0]]).length && d < deckCover([h[1]]).length) pairs.push(h);
    }
    return singles.concat(pairs);
  }
  function score(h, pos, neg) {
    const P = pos.filter(k => has(k, h)), N = neg.filter(k => has(k, h)), D = deckCover(h).length;
    if (P.length < 2 || D < 2 || D >= DECK.length) return null;
    if (N.length > 1 || (N.length === 1 && P.length < 4)) return null;
    const fams = new Set(P.map(k => k.split("-")[0])).size;
    let s = 3 * P.length + 0.6 * Math.log2(D);
    if (h.length > 1) s -= 1.5;
    if (h.some(f => kind(f) === "surface")) s -= 2.5;
    if (h.some(f => kind(f) === "trait") && fams > 1) s += 1.2;     // les abstractions qui traversent les familles
    if (N.length) s -= 2.5;
    return { h, pos: P, except: N, score: s };
  }
  // La règle a été « précisée » parce qu'un concept plus général couvrait des cartes pas aimées.
  function refined(r, neg) {
    if (r.h.length !== 1) return null;
    for (const p of BK().concepts[r.h[0]].is || []) {
      const n = neg.filter(k => has(k, [p]));
      if (n.length && !r.except.length) return { concept: p, neg: n };
    }
    return null;
  }
  function learn(pos, neg, max = 3) {
    const rules = [];
    let left = pos.slice();
    while (rules.length < max && left.length >= 2) {
      const best = candidates(left).map(h => score(h, left, neg)).filter(Boolean).sort((a, b) => b.score - a.score)[0];
      if (!best) break;
      best.pos = pos.filter(k => has(k, best.h));
      best.refined = refined(best, neg);
      rules.push(best);
      left = left.filter(k => !has(k, best.h));
    }
    return rules;
  }

  /* ---------- Les réponses de l'enfant ---------- */
  const log = () => Store.data.mentaliste || (Store.data.mentaliste = []);
  const rulesLog = () => Store.data.mentalRules || (Store.data.mentalRules = []);
  const talkLog = () => Store.data.mentalTalk || (Store.data.mentalTalk = []);
  function answers() {
    const a = {};
    log().filter(r => r.player === Store.player && !r.old && r.card !== "*").forEach(r => { a[r.card] = r.answer; });
    return a;
  }
  const split = a => ({ pos: Object.keys(a).filter(k => a[k] === "like"), neg: Object.keys(a).filter(k => a[k] === "dislike") });

  /* ---------- ZeMowg choisit la carte suivante ---------- */
  let round = null;                                   // { shown: [cartes de ce tour], hint }
  function next() {
    const a = answers(), { pos, neg } = split(a);
    const unseen = DECK.filter(k => !(k in a) && !round.shown.includes(k));
    if (!unseen.length) return null;
    // D'abord une carte de chaque famille, pour faire connaissance.
    if (round.shown.length < 4) {
      const fams = new Set(round.shown.map(k => k.split("-")[0]));
      const l = unseen.filter(k => !fams.has(k.split("-")[0]));
      round.hint = null;
      return pick(l.length ? l : unseen);
    }
    const sem = k => [...feats()[k]].filter(f => kind(f) !== "surface");
    const overlap = (k, l) => sem(k).filter(f => l.some(x => feats()[x].has(f))).length;
    // Rien d'aimé encore : explorer (la carte la plus différente de celles déjà vues).
    if (!pos.length) {
      round.hint = null;
      const seen = Object.keys(a).concat(round.shown);
      return unseen.map(k => ({ k, s: -overlap(k, seen) + Math.random() })).sort((x, y) => y.s - x.s)[0].k;
    }
    // Une seule carte aimée : chercher une voisine (le plus de points communs).
    if (pos.length === 1) {
      round.hint = { type: "near", k: pos[0] };
      return unseen.map(k => ({ k, s: overlap(k, pos) + Math.random() })).sort((x, y) => y.s - x.s)[0].k;
    }
    // Ensuite, la carte qui départage le mieux ses idées (comité d'hypothèses), en vérifiant d'abord la meilleure.
    const H = [...new Set(pos.concat(neg).flatMap(k => [...feats()[k]]))].filter(f => kind(f) !== "surface").map(f => [f])
      .filter(h => { const p = pos.filter(k => has(k, h)).length, n = neg.filter(k => has(k, h)).length; return (p >= 1 && n === 0) || (n >= 1 && p === 0); });
    const best = learn(pos, neg, 1)[0];
    const parent = best && best.h.length === 1 ? (BK().concepts[best.h[0]].is || [])[0] : null;
    let top = null;
    unseen.forEach(k => {
      const v = H.filter(h => has(k, h)).length;
      let s = Math.min(v, H.length - v) + Math.random() * 0.5, hint = null;
      s -= 0.9 * round.shown.slice(-3).filter(x => x.split("-")[0] === k.split("-")[0]).length;   // varier les familles
      if (best && has(k, best.h)) { s += 2; hint = { type: "test", f: best.h }; }
      else if (parent && has(k, [parent])) { s += 1.5; hint = { type: "wider" }; }
      if (!top || s > top.s) top = { k, s, hint };
    });
    round.hint = top.hint;
    return top.k;
  }

  /* ---------- L'écran ---------- */
  let box = null, onBack = null, current = null;
  const face = () => (typeof ZeMowg !== "undefined" ? ZeMowg.face("big mt-face") : "🔮");

  function start(el, back) {
    box = el; onBack = back;
    if (!Store.player) return back();
    newRound();
  }
  function newRound() {
    const a = answers();
    if (DECK.every(k => k in a)) {                    // toutes vues : on recommence (les goûts changent)
      box.innerHTML = `<div class="mt-box"><div class="mt-head">${face()}<p class="mt-say">${X().seenAll}</p></div>
        <p class="pick-row"><button class="act" type="button" data-m="again">🔮 ${X().more}</button><button class="act ghost" type="button" data-m="back">← ${X().back}</button></p></div>`;
      box.querySelector("[data-m=again]").onclick = () => { log().push({ player: Store.player, card: "*", answer: "reset", time: Date.now() }); clearAnswers(); Store.save(); newRound(); };
      box.querySelector("[data-m=back]").onclick = onBack;
      return;
    }
    round = { shown: [], hint: null, total: Math.min(ROUND, DECK.filter(k => !(k in a)).length) };
    showCard();
  }
  // Recommencer : les anciennes réponses restent dans le journal (pour l'ILP), mais ne comptent plus.
  function clearAnswers() { log().forEach(r => { if (r.player === Store.player) r.old = true; }); }

  function showCard() {
    current = next();
    if (!current || round.shown.length >= round.total) return reveal();
    const h = round.hint;
    const sayText = h && h.type === "near" ? X().near.replace("{name}", name(h.k)) : h && h.type === "test" ? X().test.replace("{x}", ruleText(h.f)) : h && h.type === "wider" ? X().wider : pick(X().think);
    box.innerHTML = `<div class="mt-box">
      <div class="mt-head">${face()}<p class="mt-say">${round.shown.length ? esc(sayText) : X().intro}</p></div>
      <p class="mt-count">${X().count.replace("{n}", round.shown.length + 1).replace("{total}", round.total)}</p>
      <div class="mt-stage">${card(current, "mt-card")}<p class="mt-name">${esc(name(current))}</p></div>
      <div class="mt-btns">
        <button class="act mt-like" type="button" data-a="like">😍 ${X().like}</button>
        <button class="act ghost mt-neutral" type="button" data-a="neutral">😐 ${X().neutral}</button>
        <button class="act ghost mt-dislike" type="button" data-a="dislike">🙁 ${X().dislike}</button>
      </div>
      <p class="pick-row"><button class="act ghost" type="button" data-m="back">← ${X().back}</button></p></div>`;
    box.querySelectorAll("[data-a]").forEach(b => { b.onclick = () => {
      log().push({ player: Store.player, card: current, answer: b.dataset.a, time: Date.now() });
      Store.save();
      round.shown.push(current);
      showCard();
    }; });
    box.querySelector("[data-m=back]").onclick = onBack;
    if (typeof config !== "undefined" && config.voice && typeof Voice !== "undefined" && round.shown.length) Voice.speak(sayText.replace(/\p{Extended_Pictographic}/gu, ""), { lang: lang() });
  }

  // « les mammifères » ; deux idées : « les animaux… et surtout tout ce qui vole ».
  function ruleText(h) { return h.length === 1 ? say(h[0]) : say(h[0]) + (lang() === "en" ? "… especially " : "… et surtout ") + say(h[1]); }
  const ruleId = (pol, h) => pol + ":" + h.join("+");

  function reveal() {
    const a = answers(), { pos, neg } = split(a);
    const likes = learn(pos, neg), dislikes = learn(neg, pos, 2).filter(r => r.h.every(f => kind(f) !== "surface"));
    const items = [];
    likes.forEach(r => {
      let html = `<p class="mt-rule">💜 ${esc(X().likes.replace("{x}", ruleText(r.h)))}</p>
        <p class="mt-why">${esc(X().because.replace("{names}", names(r.pos)))} ${r.pos.map(k => card(k, "mt-mini")).join("")}</p>`;
      if (r.refined) html += `<p class="mt-why">${esc(X().butNot.replace("{names}", names(r.refined.neg)).replace("{x}", say(r.refined.concept)))} ${r.refined.neg.map(k => card(k, "mt-mini")).join("")}</p>`;
      if (r.except.length) html += `<p class="mt-why">${esc(X().except.replace("{names}", names(r.except)))} ${r.except.map(k => card(k, "mt-mini")).join("")}</p>`;
      items.push({ id: ruleId("like", r.h), pol: "like", r, html });
    });
    dislikes.forEach(r => {
      items.push({ id: ruleId("dislike", r.h), pol: "dislike", r, html: `<p class="mt-rule">🙃 ${esc(X().dislikes.replace("{x}", ruleText(r.h)))}</p>
        <p class="mt-why">${esc(X().becauseNot.replace("{names}", names(r.pos)))} ${r.pos.map(k => card(k, "mt-mini")).join("")}</p>` });
    });
    const talks = surprises(a, likes, dislikes);
    const empty = !items.length ? `<p class="mt-say">${pos.length >= 6 && !neg.length ? X().mixed : X().blur}</p>` : "";
    box.innerHTML = `<div class="mt-box">
      <div class="mt-head">${face()}<p class="mt-say">${X().reveal}</p></div>${empty}
      <ul class="mt-rules">${items.map(it => `<li data-rule="${esc(it.id)}">${it.html}
        <p class="mt-fb"><button class="act" type="button" data-fb="yes">${X().right}</button><button class="act ghost" type="button" data-fb="bit">${X().bit}</button><button class="act ghost" type="button" data-fb="no">${X().wrong}</button></p></li>`).join("")}</ul>
      ${talks.map(t => `<div class="mt-talk" data-topic="${t.id}"><p class="mt-say">${esc(X().surprise + t.text)} ${esc(X().explain)}</p>
        <div class="mt-talk-form"><input type="text" maxlength="200" placeholder="${esc(X().send)}…"><button class="act" type="button" data-t="send">💬 ${X().send}</button><button class="act ghost" type="button" data-t="dunno">${X().dunno}</button></div></div>`).join("")}
      <p class="pick-row"><button class="act" type="button" data-m="more">🔮 ${X().more}</button><button class="act ghost" type="button" data-m="back">← ${X().back}</button></p></div>`;
    box.querySelectorAll(".mt-rules li").forEach(li => {
      const it = items.find(x => x.id === li.dataset.rule);
      li.querySelectorAll("[data-fb]").forEach(b => { b.onclick = () => {
        const ans = b.dataset.fb;
        rulesLog().push({ player: Store.player, id: it.id, pol: it.pol, h: it.r.h, pos: it.r.pos, answer: ans, text: (it.pol === "like" ? "" : "¬ ") + ruleText(it.r.h), time: Date.now() });
        Store.save();
        li.querySelector(".mt-fb").outerHTML = `<p class="mt-thanks">${esc(X().thanks[ans])}</p>` + (ans === "no" ? `<div class="mt-talk-form" data-topic="rule:${esc(it.id)}"><input type="text" maxlength="200" placeholder="${esc(X().whyWrong)}"><button class="act" type="button" data-t="send">💬 ${X().send}</button></div>` : "");
        wireTalk(li);
      }; });
    });
    wireTalk(box);
    box.querySelector("[data-m=more]").onclick = newRound;
    box.querySelector("[data-m=back]").onclick = onBack;
  }
  function wireTalk(root) {
    root.querySelectorAll("[data-t]").forEach(b => { b.onclick = () => {
      const wrap = b.closest("[data-topic]"), input = wrap.querySelector("input");
      const text = b.dataset.t === "dunno" ? "(dunno)" : (input && input.value.trim()) || "";
      if (!text) { if (input) input.focus(); return; }
      talkLog().push({ player: Store.player, topic: wrap.dataset.topic, text, time: Date.now() });
      Store.save();
      const form = wrap.classList.contains("mt-talk-form") ? wrap : wrap.querySelector(".mt-talk-form");
      form.outerHTML = `<p class="mt-thanks">${esc(X().heard)}</p>`;
    }; });
  }

  /* ---------- « Tiens… » : ce qu'il a dit dans le questionnaire, et ce qu'il montre ici ---------- */
  function surprises(a, likes, dislikes) {
    const out = [], lk = Store.likes ? Store.likes() : {}, F = { blue: "animal", green: "dinosaur", red: "robot", yellow: "human" };
    const liked = fam => DECK.filter(k => k.startsWith(fam + "-") && a[k] === "like");
    const disliked = fam => DECK.filter(k => k.startsWith(fam + "-") && a[k] === "dislike");
    const famSay = fam => say(F[fam]);
    (lk.fears || []).filter(f => F[f]).forEach(fam => {
      if (liked(fam).length >= 2) out.push({ id: "fears:" + fam, text: X().fears.replace("{x}", famSay(fam)).replace("{names}", names(liked(fam).slice(0, 3))) });
    });
    const av = Store.avatar, fam = av && av.split("-")[0];
    if (fam && disliked(fam).length >= 2 && liked(fam).length === 0) out.push({ id: "avatar:" + fam, text: X().avatar.replace("{name}", name(av)).replace("{x}", famSay(fam)) });
    const tot = {};
    (Store.data.tot || []).filter(t => t.player === Store.player).forEach(t => { tot[t.id] = t.answer; });
    if (tot.cat_dog === "a" && a["blue-4"] === "like" && a["blue-3"] === "dislike") out.push({ id: "tot:cat_dog", text: X().totCat });
    if (tot.cat_dog === "b" && a["blue-3"] === "like" && a["blue-4"] === "dislike") out.push({ id: "tot:cat_dog", text: X().totDog });
    const sc = fam => liked(fam).length - disliked(fam).length;
    if (tot.dino_robot === "a" && liked("red").length >= 2 && sc("red") > sc("green") + 1) out.push({ id: "tot:dino_robot", text: X().totDino });
    if (tot.dino_robot === "b" && liked("green").length >= 2 && sc("green") > sc("red") + 1) out.push({ id: "tot:dino_robot", text: X().totRobot });
    if ((lk.hobbies || []).includes("nature") && disliked("blue").length >= 2 && disliked("blue").length > liked("blue").length) out.push({ id: "hobby:nature", text: X().nature });
    const done = new Set(talkLog().filter(t => t.player === Store.player).map(t => t.topic));
    return out.filter(t => !done.has(t.id)).slice(0, 2);
  }

  /* ---------- Pour Ego ZeMowg, « Ce que ZeMowg sait de moi » et les statistiques ---------- */
  function cardHTML(num, todo) {
    const n = Object.keys(answers()).length;
    return `<section class="ego-chapter ego-mentaliste">
      <div class="ego-ch-num">${num}</div>
      <div class="ego-ch-icon" aria-hidden="true">🔮</div>
      <h3>${X().title}</h3><p>${X().cardText}</p>
      <p class="ego-ch-status">${n ? "🃏 " + n + " / 40" : "▶ " + (todo || "")}</p>
      <div class="ego-ch-btns"><button class="act" type="button" data-a="mentaliste">🔮 ${X().go}</button></div>
    </section>`;
  }
  // Les règles confirmées (C'est vrai, Un peu), pour « Ce que ZeMowg sait de moi ».
  function facts() {
    const last = new Map();
    rulesLog().filter(r => r.player === Store.player).forEach(r => last.set(r.id, r));
    return [...last.values()].filter(r => r.answer === "yes" || r.answer === "bit").map(r => ({ id: "mental_" + r.id, text: (r.pol === "like" ? X().fact + " " : "🙃 ") + ruleText(r.h), why: names(r.pos) }));
  }
  // Pour l'export Prolog (js/stats.js) : les concepts de chaque carte (BK fermée par « est un »).
  function bkFacts() { return DECK.map(k => ({ card: k, concepts: [...feats()[k]] })); }

  return { start, cardHTML, facts, bkFacts, learn, feats, DECK };
})();
