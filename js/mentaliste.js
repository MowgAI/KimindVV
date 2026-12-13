/* « ZeMowg le mentaliste » (nom de l'auteure), dans Ego ZeMowg. Version 2, d'après les remarques de l'auteure.

   1. Étiquetage, famille par famille (moins lassant ; on s'arrête et on reprend quand on veut) : pour
      chaque carte, « Tu l'aimes ? » (oui / bof / non) et « Il te fait peur ? » (oui / non). C'est la BK
      individuelle de l'enfant (Store.data.cardTags), qui sert de base d'exemples complète à l'ILP.
   2. Classement de chaque famille, du préféré au moins aimé (glisser-déposer ou flèches), modifiable à
      tout moment ; l'ordre de départ suit l'étiquetage (aimées, bof, pas aimées). Store.data.cardRanks.
   3. « Lis dans mes pensées » : ILP léger sur trois cibles :
        ce que l'enfant aime   (positifs : oui ; négatifs : non ; les bof sont retirés),
        ce qu'il n'aime pas    (l'inverse),
        ce qui lui fait peur   (positifs : peur ; négatifs : pas peur).
      Langage des hypothèses : un trait ou deux traits ensemble, pris dans la BK des cartes
      (lang/bk-cartes.js : la BK de l'auteure + les abstractions) et dans la BK individuelle (« qui te font
      peur ») : « tu n'aimes pas les robots qui te font peur », « tu aimes les personnages féminins ».
      Précision lissée de Laplace ≥ 0,75, au moins 2 exemples, couverture séquentielle (3 règles au plus) ;
      les exceptions sont dites, et si elles ont un point commun, ZeMowg le nomme (« … sauf les ours »).
   4. « Tiens… tu m'expliques ? » : écarts avec le questionnaire (peurs, avatar, « Ceci ou cela ? »,
      passe-temps) et avec son propre classement. Le but de l'auteure : un dialogue.
   Export (js/stats.js) : card_like/4, card_fear/4, card_rank/4, mentalist_rule/5, mentalist_talk/4,
   card_concept/2. */
const Mentaliste = (() => {
  "use strict";
  const BK = () => window.BK_CARTES;
  const FAMS = ["blue", "green", "red", "yellow"];
  const lang = () => (document.getElementById("lang") || {}).value === "en" ? "en" : "fr";
  const X = () => BK().text[lang()];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const DECK = FAMS.flatMap(c => Array.from({ length: 10 }, (_, i) => c + "-" + (i + 1)));
  const famCards = f => DECK.filter(k => k.startsWith(f + "-"));
  const card = (k, cls = "") => `<span class="card face ${cls}" style="background-image:url(assets/cards/${k}.webp)" role="img" aria-label="${esc(name(k))}"></span>`;
  function name(k) {
    const t = ((window.KIBOO_CHARACTERS || {})[lang()] || {})[k] || "";
    const m = t.match(/^(?:Je suis|I'm|I am) (.+?) ?!/);
    return m ? m[1] : k;
  }
  const names = l => {
    const n = l.map(name), and = lang() === "en" ? " and " : " et ";
    return n.length < 2 ? n.join("") : n.slice(0, -1).join(", ") + and + n[n.length - 1];
  };

  /* ---------- La BK des cartes (générale) ---------- */
  let FEATS = null;
  function ancestors(c, out) {
    if (out.has(c)) return out;
    out.add(c);
    ((BK().concepts[c] || {}).is || []).forEach(p => ancestors(p, out));
    return out;
  }
  function feats() {
    if (FEATS) return FEATS;
    const B = BK().base, G = (window.KIBOO_CHARACTERS || {}).genderEn || {};
    FEATS = {};
    DECK.forEach(k => {
      const ch = B.character[k], fam = k.split("-")[0], s = new Set();
      ancestors(B.family[fam], s);
      (BK().is[ch] || []).forEach(c => ancestors(c, s));
      if (G[k] === "f") s.add("feminine"); else if (G[k] === "m" && fam !== "red") s.add("masculine");
      if (B.color[ch]) s.add("color:" + B.color[ch]);
      if (B.legs[ch] === 4) s.add("legs:4");
      const v = +k.split("-")[1];
      s.add(v <= 3 ? "rank:small" : v <= 7 ? "rank:medium" : "rank:big");
      FEATS[k] = new Set([...s].filter(f => BK().concepts[f]));
    });
    return FEATS;
  }
  const kind = f => BK().concepts[f].kind || "concept";
  const say = f => BK().concepts[f].say[lang()];
  const adj = f => (BK().adj[f] || {})[lang()];

  /* ---------- La BK individuelle : étiquettes et classements ---------- */
  const tagLog = () => Store.data.cardTags || (Store.data.cardTags = []);
  const rankLog = () => Store.data.cardRanks || (Store.data.cardRanks = []);
  const rulesLog = () => Store.data.mentalRules || (Store.data.mentalRules = []);
  const talkLog = () => Store.data.mentalTalk || (Store.data.mentalTalk = []);
  function tags() {
    const t = {};
    tagLog().filter(r => r.player === Store.player).forEach(r => { t[r.card] = r; });
    return t;
  }
  const complete = r => r && r.like && r.fear;
  function ranking(fam) {
    const r = rankLog().filter(x => x.player === Store.player && x.family === fam).pop();
    return r ? r.order : null;
  }
  // Les traits d'une carte pour CET enfant : la BK des cartes + « qui te font peur ».
  function myFeats(k, t, withFear) {
    const s = new Set(feats()[k]);
    if (withFear && t[k] && t[k].fear === "yes") s.add("my_fear");
    return s;
  }

  /* ---------- L'apprentissage (ILP léger) ---------- */
  /* Algorithme glouton à graines (comme Progol ou Aleph ; idée de l'auteure) : on part d'une carte au
     hasard parmi les exemples pas encore expliqués (la graine), on cherche les règles construites avec SES
     traits (un ou deux) qui couvrent d'autres exemples « proches » et rejettent tous les négatifs ; la
     meilleure est gardée, on retire les exemples qu'elle couvre, et on recommence jusqu'à ce que tous les
     exemples soient couverts. Pour chaque graine, ZeMowg garde aussi 2 autres explications possibles :
     l'enfant valide celles qui sont vraies.
     soft : les cartes « bof », qui pèsent un peu contre une règle trop large (sans être des négatifs). */
  function learn(pos, neg, F, max = 5, soft = []) {
    const has = (k, h) => h.every(f => F(k).has(f));
    const deck = h => DECK.filter(k => h.every(f => F(k).has(f))).length;
    const cover = (l, h) => l.filter(k => has(k, h));
    const rules = [], alone = [];
    let left = pos.slice().sort(() => Math.random() - 0.5);    // la graine : une carte au hasard
    while (left.length && rules.length < max) {
      const seed = left[0], fs = [...F(seed)];
      const hyps = fs.map(f => [f]);
      for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) hyps.push([fs[i], fs[j]]);
      const seen = new Set(), scored = [];
      hyps.forEach(h => {
        const P = cover(pos, h), L = cover(left, h), N = cover(neg, h), B = cover(soft, h);
        if (N.length || P.length < 2) return;                              // rejette tous les négatifs
        // Une paire doit vraiment préciser chacun de ses deux traits (sinon, une seule idée suffit).
        if (h.length === 2 && h.some(f => cover(pos.concat(soft, neg), [f]).length === P.length + B.length)) return;
        const fams = new Set(P.map(k => k.split("-")[0])).size;
        let s = L.length + 0.3 * P.length + 0.25 * Math.log2(Math.max(2, deck(h))) - 0.5 * B.length;
        if (h.length === 2) s -= 0.6;
        if (h.some(f => kind(f) === "surface")) s -= 2;
        if (h.some(f => kind(f) === "value")) s -= 1;
        if (h.some(f => kind(f) === "trait" || kind(f) === "personal")) s += fams > 1 ? 1 : 0.4;
        scored.push({ h, P, L, s });
      });
      scored.sort((a, b) => b.s - a.s);
      const keep = [];
      for (const c of scored) {                                            // explications vraiment différentes
        const k = c.P.join();
        if (seen.has(k) && keep.length) continue;
        // pas une simple précision de la première (« féminins de grande valeur » après « féminins »)
        if (keep.length && keep[0].h.every(f => c.h.includes(f))) continue;
        if (keep.length && c.h.some(f => kind(f) === "surface")) continue;   // pas de couleur ni de pattes en « Ou peut-être »
        seen.add(k); keep.push(c);
        if (keep.length === 3) break;
      }
      if (!keep.length) { alone.push(seed); left = left.slice(1); continue; }
      const [best, ...alts] = keep;
      rules.push({ h: best.h, pos: best.P, except: [], seed, alts: alts.map(a => ({ h: a.h, pos: a.P })) });
      left = left.filter(k => !has(k, best.h));
    }
    rules.rest = alone.concat(left);                  // les cartes qu'aucune règle n'explique encore
    return rules;
  }
  // « les robots qui te font peur » ; « les dinosaures à cornes » ; sinon « les robots… et tout ce qui vole ».
  function ruleText(h) {
    if (h.length === 1) return say(h[0]);
    const [a, b] = h, noun = f => kind(f) === "family" || kind(f) === "concept";
    if (noun(a) && adj(b)) return say(a) + " " + adj(b);
    if (noun(b) && adj(a)) return say(b) + " " + adj(a);
    if (adj(b)) return say(a) + ", " + adj(b);
    return say(a) + (lang() === "en" ? " that are also " : " qui sont aussi ") + say(b).replace(/^(les|la|le|l'|tout ce qui|ceux qui) ?/, "");
  }
  function readMind() {
    const t = tags(), done = DECK.filter(k => complete(t[k]));
    const like = done.filter(k => t[k].like === "like"), dislike = done.filter(k => t[k].like === "dislike");
    const fear = done.filter(k => t[k].fear === "yes"), calm = done.filter(k => t[k].fear === "no");
    const withFear = k => myFeats(k, t, true), plain = k => myFeats(k, t, false);
    const bof = done.filter(k => t[k].like === "neutral");
    return {
      like: learn(like, dislike, withFear, 3, bof),
      dislike: learn(dislike, like, withFear, 3, bof),
      fear: learn(fear, calm, plain),
      done: done.length,
    };
  }

  /* ---------- L'écran ---------- */
  let box = null, onBack = null, fam = null, idx = 0;
  const face = () => (typeof ZeMowg !== "undefined" ? ZeMowg.face("big mt-face") : "🔮");
  const head = text => `<div class="mt-head">${face()}<p class="mt-say">${text}</p></div>`;

  function start(el, back) {
    box = el; onBack = back;
    if (!Store.player) return back();
    hub();
  }

  function hub() {
    const t = tags();
    const n = f => famCards(f).filter(k => complete(t[k])).length;
    const anyDone = FAMS.some(f => n(f) === 10);
    box.innerHTML = `<div class="mt-box">${head(X().hubIntro)}
      <div class="mt-fams">${FAMS.map(f => {
        const c = n(f), r = ranking(f);
        return `<section class="mt-fam mt-${f}">
          <div class="mt-fam-cards">${[1, 5, 9].map(v => card(f + "-" + v, "mt-mini")).join("")}</div>
          <h3>${X().families[f]}</h3>
          <div class="mt-bar"><i style="width:${c * 10}%"></i></div><p class="mt-fam-n">${c} / 10</p>
          <p class="mt-fam-btns">
            <button class="act${c === 10 ? " ghost" : ""}" type="button" data-tag="${f}">${c === 10 ? X().tagRedo : c ? X().tagResume : X().tagGo}</button>
            ${c === 10 ? `<button class="act${r ? " ghost" : ""}" type="button" data-rank="${f}">${r ? X().ranked : X().rank}</button>` : ""}
          </p></section>`;
      }).join("")}</div>
      <p class="pick-row"><button class="act mt-read" type="button" data-m="read" ${anyDone ? "" : "disabled"}>${X().read}</button>
        <button class="act ghost" type="button" data-m="back">← ${X().back}</button></p>
      ${anyDone ? "" : `<p class="mt-note">${X().readNeed}</p>`}</div>`;
    box.querySelectorAll("[data-tag]").forEach(b => { b.onclick = () => {
      fam = b.dataset.tag;
      const first = famCards(fam).findIndex(k => !complete(t[k]));
      idx = first < 0 ? 0 : first;
      tagCard();
    }; });
    box.querySelectorAll("[data-rank]").forEach(b => { b.onclick = () => { fam = b.dataset.rank; rankScreen(); }; });
    box.querySelector("[data-m=read]").onclick = reveal;
    box.querySelector("[data-m=back]").onclick = onBack;
    window.scrollTo(0, 0);
  }

  /* 1. Étiqueter une famille, carte par carte. */
  function tagCard() {
    const list = famCards(fam), k = list[idx], cur = tags()[k] || {};
    let like = cur.like || null, fear = cur.fear || null;
    const btn = (q, v, label) => `<button class="act ghost mt-opt" type="button" data-q="${q}" data-v="${v}" aria-pressed="${(q === "like" ? like : fear) === v}">${label}</button>`;
    box.innerHTML = `<div class="mt-box">
      <p class="mt-count">${X().count.replace("{family}", X().families[fam]).replace("{n}", idx + 1)}</p>
      <div class="mt-bar"><i style="width:${idx * 10}%"></i></div>
      <div class="mt-tag">
        <div class="mt-stage">${card(k, "mt-card")}<p class="mt-name">${esc(name(k))}</p></div>
        <div class="mt-qs">
          <div class="mt-q"><p>${X().qLike}</p><div>${btn("like", "like", X().like)}${btn("like", "neutral", X().neutral)}${btn("like", "dislike", X().dislike)}</div></div>
          <div class="mt-q"><p>${X().qFear}</p><div>${btn("fear", "yes", X().fearYes)}${btn("fear", "no", X().fearNo)}</div></div>
        </div>
      </div>
      <p class="pick-row">${idx ? `<button class="act ghost" type="button" data-m="prev">${X().prev}</button>` : ""}<button class="act ghost" type="button" data-m="pause">${X().pause}</button></p></div>`;
    box.querySelectorAll("[data-q]").forEach(b => { b.onclick = () => {
      if (b.dataset.q === "like") like = b.dataset.v; else fear = b.dataset.v;
      box.querySelectorAll(`[data-q=${b.dataset.q}]`).forEach(x => x.setAttribute("aria-pressed", x === b));
      if (like && fear) {
        tagLog().push({ player: Store.player, card: k, like, fear, time: Date.now() });
        Store.save();
        setTimeout(() => {
          if (idx < list.length - 1) { idx++; tagCard(); }
          else { rankScreen(X().familyDone); }
        }, 250);
      }
    }; });
    const prev = box.querySelector("[data-m=prev]"); if (prev) prev.onclick = () => { idx--; tagCard(); };
    box.querySelector("[data-m=pause]").onclick = hub;
  }

  /* 2. Classer une famille : ordre de départ = l'étiquetage ; modifiable à tout moment. */
  function rankScreen(intro) {
    const t = tags(), w = k => ({ like: 0, neutral: 1, dislike: 2 }[(t[k] || {}).like] ?? 1) + ((t[k] || {}).fear === "yes" ? 0.5 : 0);
    let order = ranking(fam) || famCards(fam).slice().sort((a, b) => w(a) - w(b));
    const save = () => { rankLog().push({ player: Store.player, family: fam, order: order.slice(), time: Date.now() }); Store.save(); };
    const draw = msg => {
      box.innerHTML = `<div class="mt-box">${head(intro || X().rankTitle.replace("{family}", X().families[fam].toLowerCase()))}
        <p class="mt-note">${X().rankHint}</p>
        <ol class="mt-rank">${order.map((k, i) => `<li draggable="true" data-k="${k}"><span class="mt-pos">${i + 1}</span>${card(k, "mt-rk")}<span class="mt-rk-name">${esc(name(k))}</span>
          <span class="mt-arrows"><button type="button" data-up="${i}" aria-label="↑" ${i ? "" : "disabled"}>◀</button><button type="button" data-down="${i}" aria-label="↓" ${i < order.length - 1 ? "" : "disabled"}>▶</button></span></li>`).join("")}</ol>
        <p class="mt-thanks" aria-live="polite">${msg || ""}</p>
        <p class="pick-row"><button class="act" type="button" data-m="done">✓ ${X().done}</button></p></div>`;
      const move = (i, j) => { if (j < 0 || j >= order.length) return; const [x] = order.splice(i, 1); order.splice(j, 0, x); save(); draw(X().rankSaved); };
      box.querySelectorAll("[data-up]").forEach(b => { b.onclick = () => move(+b.dataset.up, +b.dataset.up - 1); });
      box.querySelectorAll("[data-down]").forEach(b => { b.onclick = () => move(+b.dataset.down, +b.dataset.down + 1); });
      let drag = null;
      box.querySelectorAll(".mt-rank li").forEach(li => {
        li.ondragstart = () => { drag = li.dataset.k; li.classList.add("dragging"); };
        li.ondragend = () => li.classList.remove("dragging");
        li.ondragover = e => e.preventDefault();
        li.ondrop = e => { e.preventDefault(); if (drag && drag !== li.dataset.k) move(order.indexOf(drag), order.indexOf(li.dataset.k)); };
      });
      box.querySelector("[data-m=done]").onclick = () => { if (!ranking(fam)) save(); hub(); };
    };
    draw();
  }

  /* 3. Lire dans les pensées. */
  const ruleId = (target, h) => target + ":" + h.join("+");
  function reveal() {
    const m = readMind(), t = tags();
    const block = (target, r, alt) => {
      const line = { like: X().likes, dislike: X().dislikes, fear: X().fears }[target].replace("{x}", ruleText(r.h));
      const icon = alt ? "🤔" : { like: "💜", dislike: "🙃", fear: "😱" }[target];
      let html = `<p class="mt-rule">${icon} ${alt ? esc(X().orMaybe) + " " : ""}${esc(alt ? line : line.charAt(0).toUpperCase() + line.slice(1))}</p>
        <p class="mt-why">${esc(X().examples.replace("{names}", names(r.pos)))} ${r.pos.map(k => card(k, "mt-mini")).join("")}</p>`;
      if (r.except && r.except.length) html += `<p class="mt-why">${esc(r.exceptWhy ? X().except.replace("{x}", say(r.exceptWhy)) : X().exceptNames.replace("{names}", names(r.except)))} ${r.except.map(k => card(k, "mt-mini")).join("")}</p>`;
      return { id: ruleId(target, r.h), target, r: Object.assign({ except: [] }, r), html, alt };
    };
    // Pour chaque graine : la meilleure explication, puis les autres possibles (l'enfant valide chacune).
    const group = (target, r) => [block(target, r)].concat((r.alts || []).map(a => block(target, a, true)));
    const items = [].concat(...m.like.map(r => group("like", r)), ...m.dislike.map(r => group("dislike", r)), ...m.fear.map(r => group("fear", r)));
    const rest = ["like", "dislike", "fear"].filter(x => (m[x].rest || []).length).map(x => `<p class="mt-rest">${{ like: "💜", dislike: "🙃", fear: "😱" }[x]} ${esc(X().rest[x].replace("{names}", names(m[x].rest)))} ${m[x].rest.map(k => card(k, "mt-mini")).join("")}</p>`).join("");
    const uniq = new Set();
    for (let i = items.length - 1; i >= 0; i--) { if (uniq.has(items[i].id)) items.splice(i, 1); else uniq.add(items[i].id); }
    const talks = surprises(t);
    // Pourquoi il a peur (idée de l'auteure) : pas seulement quoi, mais ce qui fait peur chez eux.
    const scary = DECK.filter(k => t[k] && t[k].fear === "yes");
    const fearWhy = scary.length ? `<div class="mt-talk mt-fearwhy" data-topic="fear_why"><p class="mt-say">${esc(X().fearWhy.replace("{names}", names(scary.slice(0, 4))))}</p>
      <div class="mt-chips">${X().fearReasons.map((r, i) => `<button type="button" class="act ghost mt-chip" data-chip="${i}" aria-pressed="false">${r}</button>`).join("")}</div>
      <div class="mt-talk-form"><input type="text" maxlength="200" placeholder="${esc(X().fearOther)}"><button class="act" type="button" data-t="send">💬 ${X().send}</button></div></div>` : "";
    box.innerHTML = `<div class="mt-box">${head(X().reveal)}
      ${items.length ? "" : `<p class="mt-say">${X().blur}</p>`}
      <ul class="mt-rules">${items.map(it => `<li class="mt-r-${it.target}${it.alt ? " mt-alt" : ""}" data-rule="${esc(it.id)}">${it.html}
        <p class="mt-fb"><button class="act" type="button" data-fb="yes">${X().right}</button><button class="act ghost" type="button" data-fb="bit">${X().bit}</button><button class="act ghost" type="button" data-fb="no">${X().wrong}</button></p></li>`).join("")}</ul>
      ${rest ? `<div class="mt-rests"><p class="mt-note">${X().restTitle}</p>${rest}</div>` : ""}
      ${fearWhy}
      ${talks.map(tk => `<div class="mt-talk" data-topic="${esc(tk.id)}"><p class="mt-say">${esc(X().surprise + tk.text)} ${esc(X().explain)}</p>
        <div class="mt-talk-form"><input type="text" maxlength="200" placeholder="${esc(X().send)}…"><button class="act" type="button" data-t="send">💬 ${X().send}</button><button class="act ghost" type="button" data-t="dunno">${X().dunno}</button></div></div>`).join("")}
      <p class="pick-row"><button class="act ghost" type="button" data-m="back">← ${X().back}</button></p></div>`;
    box.querySelectorAll(".mt-rules li").forEach(li => {
      const it = items.find(x => x.id === li.dataset.rule);
      li.querySelectorAll("[data-fb]").forEach(b => { b.onclick = () => {
        const ans = b.dataset.fb;
        rulesLog().push({ player: Store.player, id: it.id, pol: it.target, h: it.r.h, pos: it.r.pos, except: it.r.except, answer: ans, time: Date.now() });
        Store.save();
        li.querySelector(".mt-fb").outerHTML = `<p class="mt-thanks">${esc(X().thanks[ans])}</p>` + (ans === "no" ? `<div class="mt-talk-form" data-topic="rule:${esc(it.id)}"><input type="text" maxlength="200" placeholder="${esc(X().whyWrong)}"><button class="act" type="button" data-t="send">💬 ${X().send}</button></div>` : "");
        wireTalk(li);
      }; });
    });
    wireTalk(box);
    box.querySelector("[data-m=back]").onclick = hub;
    window.scrollTo(0, 0);
  }
  function wireTalk(root) {
    root.querySelectorAll("[data-chip]").forEach(c => { c.onclick = () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"); });
    root.querySelectorAll("[data-t]").forEach(b => { b.onclick = () => {
      const wrap = b.closest("[data-topic]"), input = wrap.querySelector("input");
      const chips = [...wrap.querySelectorAll('[data-chip][aria-pressed="true"]')].map(c => c.textContent.trim());
      const typed = (input && input.value.trim()) || "";
      const text = b.dataset.t === "dunno" ? "(dunno)" : chips.concat(typed ? [typed] : []).join(" ; ");
      if (!text) { if (input) input.focus(); return; }
      talkLog().push({ player: Store.player, topic: wrap.dataset.topic, text, time: Date.now() });
      Store.save();
      const form = wrap.classList.contains("mt-talk-form") ? wrap : wrap.querySelector(".mt-talk-form");
      const ch = wrap.querySelector(".mt-chips"); if (ch) ch.remove();
      form.outerHTML = `<p class="mt-thanks">${esc(X().heard)}</p>`;
    }; });
  }

  /* 4. « Tiens… » : ce qu'il a dit (questionnaire, classement) et ce qu'il montre ici. */
  function surprises(t) {
    const out = [], lk = Store.likes ? Store.likes() : {}, FAM = { blue: "animal", green: "dinosaur", red: "robot", yellow: "human" };
    const done = f => famCards(f).every(k => complete(t[k]));
    const is = (k, field, v) => t[k] && t[k][field] === v;
    const fears = lk.fears || [];
    FAMS.filter(done).forEach(f => {
      const scary = famCards(f).filter(k => is(k, "fear", "yes"));
      if (fears.includes(f) && !scary.length) out.push({ id: "fears_said:" + f, text: X().fearsSaid.replace("{x}", say(FAM[f])) });
      if (!fears.includes(f) && fears.length && scary.length >= 2) out.push({ id: "fears_not_said:" + f, text: X().fearsNotSaid.replace("{names}", names(scary.slice(0, 3))) });
      const both = scary.filter(k => is(k, "like", "like"));
      if (both.length >= 2) out.push({ id: "fear_liked:" + f, text: X().fearLiked.replace("{names}", names(both.slice(0, 3))) });
      (ranking(f) || []).slice(0, 3).filter(k => is(k, "like", "dislike")).forEach(k => out.push({ id: "rank_like:" + k, text: X().rankVsLike.replace("{name}", name(k)) }));
    });
    const av = Store.avatar;
    if (av && is(av, "like", "dislike")) out.push({ id: "avatar:" + av, text: X().avatar.replace("{name}", name(av)) });
    const tot = {};
    (Store.data.tot || []).filter(x => x.player === Store.player).forEach(x => { tot[x.id] = x.answer; });
    if (tot.cat_dog === "a" && is("blue-4", "like", "like") && is("blue-3", "like", "dislike")) out.push({ id: "tot:cat_dog", text: X().totCat });
    if (tot.cat_dog === "b" && is("blue-3", "like", "like") && is("blue-4", "like", "dislike")) out.push({ id: "tot:cat_dog", text: X().totDog });
    const sc = f => famCards(f).filter(k => is(k, "like", "like")).length - famCards(f).filter(k => is(k, "like", "dislike")).length;
    if (done("green") && done("red")) {
      if (tot.dino_robot === "a" && sc("red") > sc("green") + 1) out.push({ id: "tot:dino_robot", text: X().totDino });
      if (tot.dino_robot === "b" && sc("green") > sc("red") + 1) out.push({ id: "tot:dino_robot", text: X().totRobot });
    }
    if (done("blue") && (lk.hobbies || []).includes("nature") && sc("blue") < -1) out.push({ id: "hobby:nature", text: X().nature });
    const said = new Set(talkLog().filter(x => x.player === Store.player).map(x => x.topic));
    return out.filter(x => !said.has(x.id)).slice(0, 3);
  }

  /* ---------- Pour Ego ZeMowg, « Ce que ZeMowg sait de moi » et les statistiques ---------- */
  function cardHTML(num, todo) {
    const t = tags(), n = DECK.filter(k => complete(t[k])).length;
    return `<section class="ego-chapter ego-mentaliste">
      <div class="ego-ch-num">${num}</div>
      <div class="ego-ch-icon" aria-hidden="true">🔮</div>
      <h3>${X().title}</h3><p>${X().cardText}</p>
      <p class="ego-ch-status">${n ? "🃏 " + n + " / 40" : "▶ " + (todo || "")}</p>
      <div class="ego-ch-btns"><button class="act" type="button" data-a="mentaliste">🔮 ${X().go}</button></div>
    </section>`;
  }
  function facts() {
    const t = tags(), out = [];
    FAMS.forEach(f => { const r = ranking(f); if (r) out.push({ id: "mental_top_" + f, src: "told", text: X().factTop.replace("{family}", X().families[f].toLowerCase()).replace("{names}", names(r.slice(0, 3))) }); });
    const scary = DECK.filter(k => t[k] && t[k].fear === "yes");
    if (scary.length) out.push({ id: "mental_fears", src: "told", text: X().factFears.replace("{names}", names(scary.slice(0, 6))) });
    const why = talkLog().filter(x => x.player === Store.player && x.topic === "fear_why").pop();
    if (why && why.text !== "(dunno)") out.push({ id: "mental_fear_why", src: "told", text: X().factFearWhy.replace("{x}", why.text) });
    return out.concat(ruleFacts());
  }
  function ruleFacts() {
    const last = new Map();
    rulesLog().filter(r => r.player === Store.player && r.h).forEach(r => last.set(r.id, r));
    return [...last.values()].filter(r => r.answer === "yes" || r.answer === "bit").map(r => {
      const tpl = { like: X().likes, dislike: X().dislikes, fear: X().fears }[r.pol] || X().likes;
      return { id: "mental_" + r.id, src: "guess", text: X().fact + tpl.replace("{x}", ruleText(r.h)), why: names(r.pos || []) };
    });
  }
  function bkFacts() { return DECK.map(k => ({ card: k, concepts: [...feats()[k]] })); }
  // Pour l'export : la dernière étiquette de chaque carte et le dernier classement de chaque famille.
  function exportData(playerId) {
    const byPlayer = {};
    tagLog().forEach(r => { (byPlayer[r.player] = byPlayer[r.player] || {})[r.card] = r; });
    const ranks = {};
    rankLog().forEach(r => { (ranks[r.player] = ranks[r.player] || {})[r.family] = r; });
    return { tags: byPlayer, ranks };
  }

  return { start, cardHTML, facts, bkFacts, exportData, learn, feats, readMind, ruleText, DECK };
})();
