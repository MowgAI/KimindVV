/* BabyCyber : les dessins et les sons (tout est fait ici : rien à télécharger).
   - Les méchants : le Loup Masqué, le Vampire Grignotin, la Sorcière Chipie, l'Ogre Glouton, le
     Fantôme Farceur (SVG), chacun avec son bruit « qui fait peur »… pour rire.
   - Les déguisements (indices) posés sur les personnages des cartes, et le méchant à qui va chaque indice.
   - Les personnages du joueur pour la balade : une fille, un garçon, un enfant à capuche, 4 couleurs
     de peau, qui marchent (jambes et bras animés) ; dans l'espace, ils volent sur une fusée.
   - L'aboiement de ZeMowg (deux « wouf » de labrador) et son grognement.
   - Les sons de chaque monde : oiseaux (forêt), sonnette de vélo (village), vagues et mouettes
     (plage), bourdonnement et bips (espace).
   Les personnages des cartes sont détourés dans assets/cutouts/ (tools/cutouts.py). */
const BabyArt = (() => {
  "use strict";
  const G = "#6B7280", D = "#374151";
  const pick = l => l[Math.floor(Math.random() * l.length)];

  /* ---------- Les méchants ---------- */
  const VILLAIN_SVG = {
    wolf: `<ellipse cx="60" cy="128" rx="36" ry="14" fill="#4B5563"/>
      <polygon points="20,46 34,4 52,38" fill="#6B7280" stroke="#374151" stroke-width="2"/><polygon points="68,38 86,4 100,46" fill="#6B7280" stroke="#374151" stroke-width="2"/>
      <polygon points="28,40 34,16 44,38" fill="#F9A8D4"/><polygon points="76,38 86,16 92,40" fill="#F9A8D4"/>
      <ellipse cx="60" cy="66" rx="44" ry="40" fill="#9CA3AF" stroke="#374151" stroke-width="2"/>
      <rect x="18" y="48" width="84" height="20" rx="10" fill="#111827"/>
      <circle cx="43" cy="58" r="7" fill="#FDE047"/><circle cx="77" cy="58" r="7" fill="#FDE047"/><circle cx="45" cy="58" r="3" fill="#111827"/><circle cx="79" cy="58" r="3" fill="#111827"/>
      <ellipse cx="60" cy="90" rx="26" ry="18" fill="#E5E7EB"/><ellipse cx="60" cy="80" rx="9" ry="6" fill="#111827"/>
      <path d="M40 94 Q60 114 80 94 Z" fill="#7F1D1D"/><polygon points="46,95 50,103 54,96" fill="#fff"/><polygon points="66,96 70,103 74,95" fill="#fff"/>`,
    vampire: `<path d="M10 140 L28 52 L92 52 L110 140 Z" fill="#111827"/><path d="M22 140 L34 70 L86 70 L98 140 Z" fill="#7F1D1D"/>
      <path d="M22 62 L40 46 L80 46 L98 62 L86 74 L34 74 Z" fill="#991B1B" stroke="#111827" stroke-width="2"/>
      <ellipse cx="60" cy="60" rx="32" ry="36" fill="#E0E7FF" stroke="#374151" stroke-width="2"/>
      <path d="M26 52 Q28 18 60 20 Q92 18 94 52 Q80 30 66 40 L60 52 L54 40 Q40 30 26 52 Z" fill="#111827"/>
      <path d="M38 52 L54 56 M82 52 L66 56" stroke="#111827" stroke-width="3"/>
      <circle cx="47" cy="62" r="6" fill="#DC2626"/><circle cx="73" cy="62" r="6" fill="#DC2626"/><circle cx="48" cy="61" r="2" fill="#fff"/><circle cx="74" cy="61" r="2" fill="#fff"/>
      <path d="M44 80 Q60 90 76 80" stroke="#111827" stroke-width="3" fill="none"/><polygon points="49,82 54,83 51,93" fill="#fff" stroke="#374151"/><polygon points="66,83 71,82 69,93" fill="#fff" stroke="#374151"/>`,
    witch: `<path d="M24 140 Q60 96 96 140 Z" fill="#4C1D95"/>
      <path d="M22 54 Q14 80 20 100 M98 54 Q106 80 100 100" stroke="#7C3AED" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="70" rx="32" ry="34" fill="#86EFAC" stroke="#166534" stroke-width="2"/>
      <ellipse cx="60" cy="42" rx="54" ry="9" fill="#111827"/><path d="M34 42 L64 0 L58 18 L86 42 Z" fill="#111827"/><rect x="36" y="34" width="48" height="7" fill="#A855F7"/>
      <circle cx="48" cy="64" r="5" fill="#111827"/><circle cx="72" cy="64" r="5" fill="#111827"/><circle cx="49" cy="63" r="1.6" fill="#fff"/><circle cx="73" cy="63" r="1.6" fill="#fff"/>
      <path d="M58 68 Q76 80 66 86 Q62 82 58 78 Z" fill="#4ADE80" stroke="#166534" stroke-width="2"/><circle cx="68" cy="80" r="2.5" fill="#166534"/>
      <path d="M44 90 Q60 100 76 90" stroke="#111827" stroke-width="3" fill="none"/><rect x="56" y="92" width="5" height="5" fill="#fff"/>`,
    ogre: `<ellipse cx="60" cy="126" rx="44" ry="18" fill="#65A30D"/>
      <ellipse cx="18" cy="60" rx="8" ry="12" fill="#84CC16" stroke="#3F6212" stroke-width="2"/><ellipse cx="102" cy="60" rx="8" ry="12" fill="#84CC16" stroke="#3F6212" stroke-width="2"/>
      <ellipse cx="60" cy="68" rx="42" ry="44" fill="#A3E635" stroke="#3F6212" stroke-width="2"/>
      <path d="M32 48 Q60 36 88 48" stroke="#3F6212" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="46" cy="60" r="7" fill="#fff"/><circle cx="74" cy="60" r="7" fill="#fff"/><circle cx="47" cy="61" r="3.5" fill="#111827"/><circle cx="73" cy="61" r="3.5" fill="#111827"/>
      <ellipse cx="60" cy="74" rx="8" ry="6" fill="#65A30D"/>
      <path d="M34 88 Q60 112 86 88 Z" fill="#7F1D1D"/><polygon points="40,90 46,90 43,78" fill="#FEF3C7" stroke="#78350F"/><polygon points="74,90 80,90 77,78" fill="#FEF3C7" stroke="#78350F"/>`,
    ghost: `<path d="M20 130 L20 60 Q20 18 60 18 Q100 18 100 60 L100 130 L88 120 L76 132 L64 120 L52 132 L40 120 L28 132 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
      <ellipse cx="46" cy="62" rx="8" ry="11" fill="#111827"/><ellipse cx="74" cy="62" rx="8" ry="11" fill="#111827"/><circle cx="48" cy="58" r="3" fill="#fff"/><circle cx="76" cy="58" r="3" fill="#fff"/>
      <ellipse cx="60" cy="90" rx="9" ry="12" fill="#111827"/><ellipse cx="36" cy="80" rx="6" ry="3" fill="#FBCFE8"/><ellipse cx="84" cy="80" rx="6" ry="3" fill="#FBCFE8"/>`,
  };
  const VILLAINS = Object.keys(VILLAIN_SVG);
  const villainSVG = (id, cls = "bc-wolf") => `<svg class="${cls}" viewBox="0 0 120 140" aria-hidden="true">${VILLAIN_SVG[id] || VILLAIN_SVG.wolf}</svg>`;
  // À quel méchant va un indice (les autres indices : n'importe lequel).
  const CLUE_VILLAIN = { ears: "wolf", smallears: "wolf", tail: "wolf", smalltail: "wolf", paws: "wolf", nose: "wolf", shadow: "wolf",
    fangs: "vampire", cape: "vampire", bat: "vampire", hat: "witch", broom: "witch", greenhand: "ogre", claws: "ogre", ghosty: "ghost", floating: "ghost" };
  const villainFor = clue => CLUE_VILLAIN[clue] || pick(VILLAINS);

  /* ---------- Les déguisements (indices) ---------- */
  // p : position tirée au hasard (en %), s : taille. back : dessiné derrière le personnage.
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
    cape: () => `<svg class="bc-clue bc-back" style="top:12%;left:-14%;width:128%;height:86%" viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M20 0 L80 0 L100 80 L50 70 L0 80 Z" fill="#111827"/><path d="M28 6 L72 6 L88 74 L50 66 L12 74 Z" fill="#B91C1C"/></svg>`,
    bat: (p, s) => `<svg class="bc-clue bc-flap" style="top:${p.y - 10}%;${p.side}:-12%;width:${34 * s}%" viewBox="0 0 60 30"><path d="M30 10 Q24 0 12 4 Q4 6 0 16 Q8 12 12 18 Q16 12 22 18 Q26 12 30 20 Q34 12 38 18 Q44 12 48 18 Q52 12 60 16 Q56 6 48 4 Q36 0 30 10 Z" fill="#111827"/><circle cx="27" cy="12" r="1.6" fill="#FDE047"/><circle cx="33" cy="12" r="1.6" fill="#FDE047"/></svg>`,
    hat: (p, s) => `<svg class="bc-clue" style="top:${p.y - 22}%;left:${p.x - 26}%;width:${52 * s}%" viewBox="0 0 100 70"><ellipse cx="50" cy="60" rx="48" ry="8" fill="#111827"/><path d="M26 60 L56 0 L50 22 L76 60 Z" fill="#111827"/><rect x="28" y="50" width="46" height="7" fill="#A855F7"/></svg>`,
    broom: (p, s) => `<svg class="bc-clue" style="top:${p.y + 6}%;${p.side}:-18%;width:${36 * s}%;${p.side === "left" ? "transform:scaleX(-1)" : ""}" viewBox="0 0 40 100"><rect x="18" y="0" width="5" height="70" rx="2" fill="#92400E" transform="rotate(12 20 50)"/><path d="M14 66 L34 66 L40 100 L4 100 Z" fill="#F59E0B" stroke="#92400E" stroke-width="2" transform="rotate(12 20 80)"/></svg>`,
    greenhand: (p, s) => `<svg class="bc-clue" style="top:${p.y + 36}%;${p.side}:-16%;width:${36 * s}%;${p.side === "left" ? "transform:scaleX(-1)" : ""}" viewBox="0 0 60 50"><path d="M4 30 Q4 14 20 14 L22 2 Q26 -2 30 2 L30 14 L36 4 Q40 0 44 4 L40 16 L50 10 Q56 10 54 16 L44 26 Q50 44 30 46 Q8 46 4 30 Z" fill="#84CC16" stroke="#3F6212" stroke-width="2.5"/></svg>`,
    floating: () => `<svg class="bc-clue bc-shadow" viewBox="0 0 120 40"><ellipse cx="60" cy="34" rx="34" ry="6" fill="rgba(17,24,39,0.3)"/></svg>`,
  };
  // Ce que change l'apparence (classe sur le dessin du personnage).
  const LOOK = { colour: "bc-hue", grey: "bc-grey", mirror: "bc-mirror", ghosty: "bc-ghosty", floating: "bc-float" };

  // Un personnage des cartes, détouré (assets/cutouts/), sans le cadre de la carte.
  const charHTML = (key, w, extra = "") => `<img class="bc-img ${extra}" src="assets/cutouts/${key}.webp" style="width:${Math.round(w)}px" alt="" draggable="false">`;

  /* ---------- Les personnages du joueur (balade) ---------- */
  const SKINS = ["#FCE0C8", "#E8B98F", "#B97A4D", "#6B4226"];
  const HEROES = ["girl", "boy", "kid"];
  function heroSVG(kind, skin, cls = "") {
    const hair = "#3B2314";
    const body = {
      girl: `<path d="M26 58 Q40 52 54 58 L62 92 L18 92 Z" fill="#EC4899" stroke="#9D174D" stroke-width="2"/><circle cx="40" cy="70" r="3" fill="#FDE047"/>`,
      boy: `<rect x="24" y="56" width="32" height="30" rx="8" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2"/><path d="M34 62 L46 62" stroke="#FDE047" stroke-width="3"/>`,
      kid: `<rect x="23" y="54" width="34" height="34" rx="10" fill="#22C55E" stroke="#166534" stroke-width="2"/><rect x="31" y="70" width="18" height="9" rx="3" fill="#16A34A"/>`,
    }[kind];
    const head = {
      girl: `<circle cx="18" cy="30" r="7" fill="${hair}"/><circle cx="62" cy="30" r="7" fill="${hair}"/><circle cx="40" cy="34" r="19" fill="${skin}" stroke="#7C4A2D" stroke-width="1.5"/><path d="M21 30 Q24 12 40 13 Q58 12 60 30 Q50 20 40 24 Q30 20 21 30 Z" fill="${hair}"/><circle cx="18" cy="30" r="2.5" fill="#F472B6"/><circle cx="62" cy="30" r="2.5" fill="#F472B6"/>`,
      boy: `<circle cx="40" cy="34" r="19" fill="${skin}" stroke="#7C4A2D" stroke-width="1.5"/><path d="M21 30 Q20 12 40 12 Q60 12 59 28 Q50 20 36 22 Q28 22 21 30 Z" fill="${hair}"/><path d="M22 22 Q40 8 58 20 L70 22 Q60 26 52 24 Q40 16 24 26 Z" fill="#EF4444"/>`,
      kid: `<path d="M18 40 Q16 12 40 12 Q64 12 62 40 L62 52 L18 52 Z" fill="#16A34A" stroke="#166534" stroke-width="2"/><circle cx="40" cy="36" r="16" fill="${skin}" stroke="#7C4A2D" stroke-width="1.5"/><path d="M26 30 Q40 20 54 30" stroke="${hair}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    }[kind];
    const legs = kind === "girl" ? "#9D174D" : kind === "boy" ? "#1E3A8A" : "#334155";
    return `<svg class="bw-kid ${cls}" viewBox="0 0 80 130" aria-hidden="true">
      <g class="bw-leg bw-leg-b"><rect x="31" y="86" width="9" height="32" rx="4" fill="${legs}" opacity="0.85"/><ellipse cx="38" cy="120" rx="8" ry="4.5" fill="#111827"/></g>
      <g class="bw-arm bw-arm-b"><rect x="44" y="60" width="8" height="26" rx="4" fill="${skin}" stroke="#7C4A2D" stroke-width="1"/></g>
      ${body}
      <g class="bw-leg bw-leg-f"><rect x="40" y="86" width="9" height="32" rx="4" fill="${legs}"/><ellipse cx="47" cy="120" rx="8" ry="4.5" fill="#111827"/></g>
      ${head}
      <circle cx="46" cy="34" r="2.6" fill="#111827"/><circle cx="54" cy="34" r="2.6" fill="#111827"/><circle cx="47" cy="33" r="0.9" fill="#fff"/><circle cx="55" cy="33" r="0.9" fill="#fff"/>
      <path d="M45 42 Q51 47 57 42" stroke="#7C2D12" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="42" cy="40" r="3" fill="#F9A8D4" opacity="0.6"/>
      <g class="bw-arm bw-arm-f"><rect x="28" y="60" width="8" height="26" rx="4" fill="${skin}" stroke="#7C4A2D" stroke-width="1"/></g>
    </svg>`;
  }
  const ROCKET = `<svg class="bw-rocket" viewBox="0 0 140 60" aria-hidden="true"><path d="M10 30 L-6 20 L0 30 L-6 40 Z" fill="#F97316"/><path d="M12 18 Q70 4 120 22 Q132 30 120 38 Q70 56 12 42 Z" fill="#E5E7EB" stroke="#475569" stroke-width="3"/><circle cx="96" cy="30" r="8" fill="#38BDF8" stroke="#475569" stroke-width="3"/><path d="M28 18 L16 4 L44 15 Z M28 42 L16 56 L44 45 Z" fill="#EF4444" stroke="#475569" stroke-width="2"/></svg>`;

  /* ---------- Les sons ---------- */
  let ac = null;
  function ctx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = ac || new AC();
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  let noiseBuf = null;
  function noise(c, d) {
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let k = 0; k < ch.length; k++) ch[k] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }
  function env(c, g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  }
  const shaper = c => {
    const ws = c.createWaveShaper(), n = 512, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / n) * 2 - 1; curve[i] = Math.tanh(x * 4); }
    ws.curve = curve;
    return ws;
  };

  // L'aboiement de ZeMowg : un vrai chien (assets/sounds/zemowg-bark.mp3, domaine public, voir
  // assets/sounds/CREDITS.md), joué deux fois : « wouf wouf ». En secours (fichier pas encore chargé
  // ou introuvable) : un aboiement fabriqué ici.
  let barkBuf = null, barkLoading = null;
  function loadBark(c) {
    if (barkBuf || barkLoading || typeof fetch === "undefined") return;
    barkLoading = fetch("assets/sounds/zemowg-bark.mp3").then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => c.decodeAudioData(b, ok, ko)))
      .then(buf => { barkBuf = buf; }).catch(() => { barkLoading = null; });
  }
  function bark() {
    const c = ctx();
    if (!c) return;
    loadBark(c);
    if (barkBuf) {
      [[0, 1], [0.34, 0.93]].forEach(([x, rate]) => {
        const s = c.createBufferSource(), g = c.createGain();
        s.buffer = barkBuf; s.playbackRate.value = rate; g.gain.value = 0.9;
        s.connect(g); g.connect(c.destination); s.start(c.currentTime + 0.02 + x);
      });
      return;
    }
    synthBark(c);
  }
  // L'aboiement fabriqué (deux « wouf » : souffle, voix rauque, formants de gueule).
  function synthBark(c) {
    [0, 0.3].forEach((x, i) => {
      const t = c.currentTime + 0.02 + x, d = 0.2;
      const out = c.createGain();
      env(c, out, t, 0.012, 0.5, d);
      out.connect(c.destination);
      const f1 = c.createBiquadFilter(); f1.type = "bandpass"; f1.frequency.value = 650; f1.Q.value = 3;
      const f2 = c.createBiquadFilter(); f2.type = "bandpass"; f2.frequency.value = 1500; f2.Q.value = 5;
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
      const ws = shaper(c);
      const o = c.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(i ? 300 : 340, t);
      o.frequency.exponentialRampToValueAtTime(i ? 170 : 190, t + d);
      o.connect(ws); ws.connect(f1); ws.connect(f2); f1.connect(lp); f2.connect(lp); lp.connect(out);
      o.start(t); o.stop(t + d + 0.02);
      const n = noise(c), ng = c.createGain(), hp = c.createBiquadFilter();
      hp.type = "bandpass"; hp.frequency.value = 1200; hp.Q.value = 0.8;
      env(c, ng, t, 0.005, 0.35, 0.07);
      n.connect(hp); hp.connect(ng); ng.connect(out);
      n.start(t); n.stop(t + 0.1);
    });
  }
  // Le grognement de ZeMowg quand il sent un méchant.
  function growl() {
    const c = ctx();
    if (!c) return;
    const t = c.currentTime + 0.02, d = 0.9;
    const out = c.createGain(); env(c, out, t, 0.05, 0.3, d); out.connect(c.destination);
    const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(80, t + d);
    const trem = c.createOscillator(), tg = c.createGain(); trem.frequency.value = 26; tg.gain.value = 0.25;
    const amp = c.createGain(); amp.gain.value = 0.7; trem.connect(tg); tg.connect(amp.gain);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520;
    o.connect(amp); amp.connect(lp); lp.connect(out);
    o.start(t); o.stop(t + d); trem.start(t); trem.stop(t + d);
  }

  // Le bruit « qui fait peur » de chaque méchant (pour rire).
  const SCARE = {
    wolf: c => {   // hurlement : « Aaaoouuuu »
      const t = c.currentTime + 0.02, d = 1.6, out = c.createGain(); env(c, out, t, 0.25, 0.22, d); out.connect(c.destination);
      [1, 2].forEach(h => {
        const o = c.createOscillator(); o.type = h === 1 ? "triangle" : "sine";
        o.frequency.setValueAtTime(280 * h, t); o.frequency.linearRampToValueAtTime(620 * h, t + 0.55); o.frequency.linearRampToValueAtTime(470 * h, t + d);
        const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 6; vg.gain.value = 12 * h; v.connect(vg); vg.connect(o.frequency);
        const g = c.createGain(); g.gain.value = h === 1 ? 1 : 0.3;
        o.connect(g); g.connect(out); o.start(t); o.stop(t + d); v.start(t); v.stop(t + d);
      });
    },
    vampire: c => {   // rire : « Mouah-ah-ah ! »
      [0, 0.42, 0.66, 0.9].forEach((x, i) => {
        const t = c.currentTime + 0.02 + x, d = i ? 0.2 : 0.38, out = c.createGain(); env(c, out, t, 0.02, 0.35, d); out.connect(c.destination);
        const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(i ? 190 - i * 12 : 150, t); o.frequency.exponentialRampToValueAtTime(i ? 150 - i * 12 : 120, t + d);
        const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 700; f.Q.value = 2;
        o.connect(f); f.connect(out); o.start(t); o.stop(t + d + 0.02);
      });
    },
    witch: c => {   // ricanement : « Hi-hi-hi-hi ! »
      for (let i = 0; i < 6; i++) {
        const t = c.currentTime + 0.02 + i * 0.13, d = 0.1, out = c.createGain(); env(c, out, t, 0.01, 0.25, d); out.connect(c.destination);
        const o = c.createOscillator(); o.type = "square"; o.frequency.setValueAtTime(900 - i * 40, t); o.frequency.exponentialRampToValueAtTime(700 - i * 40, t + d);
        const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 3;
        o.connect(f); f.connect(out); o.start(t); o.stop(t + d + 0.02);
      }
    },
    ogre: c => {   // grondement : « Grrrouaaar ! »
      const t = c.currentTime + 0.02, d = 1.2, out = c.createGain(); env(c, out, t, 0.08, 0.45, d); out.connect(c.destination);
      const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(60, t); o.frequency.linearRampToValueAtTime(110, t + 0.4); o.frequency.linearRampToValueAtTime(55, t + d);
      const n = noise(c), ng = c.createGain(); ng.gain.value = 0.4;
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      o.connect(lp); n.connect(ng); ng.connect(lp); lp.connect(out);
      o.start(t); o.stop(t + d); n.start(t); n.stop(t + d);
    },
    ghost: c => {   // « Wouhouhouuu »
      const t = c.currentTime + 0.02, d = 1.8, out = c.createGain(); env(c, out, t, 0.3, 0.2, d); out.connect(c.destination);
      const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(700, t + 0.9); o.frequency.linearRampToValueAtTime(380, t + d);
      const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 5; vg.gain.value = 40; v.connect(vg); vg.connect(o.frequency);
      o.connect(out); o.start(t); o.stop(t + d); v.start(t); v.stop(t + d);
    },
  };
  function scare(id) { const c = ctx(); if (c && SCARE[id]) SCARE[id](c); }

  /* ---------- Les sons de chaque monde ---------- */
  let amb = null;
  function chirp(c, t, f) {
    const out = c.createGain(); env(c, out, t, 0.01, 0.07, 0.09); out.connect(c.destination);
    const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.08);
    o.connect(out); o.start(t); o.stop(t + 0.1);
  }
  const AMBIENT = {
    forest: c => { const t = c.currentTime, f = 2400 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) chirp(c, t + i * 0.12, f + (i % 2) * 300); },
    village: c => {
      if (Math.random() < 0.35) {   // la sonnette d'un vélo : « dring dring »
        [0, 0.18].forEach(x => [2600, 3300].forEach(f => { const t = c.currentTime + x, out = c.createGain(); env(c, out, t, 0.005, 0.05, 0.5); out.connect(c.destination); const o = c.createOscillator(); o.frequency.value = f; o.connect(out); o.start(t); o.stop(t + 0.5); }));
      } else AMBIENT.forest(c);
    },
    beach: c => {
      // Une longue vague : elle monte doucement (3 s), roule, puis se retire en écume (4 s).
      const t = c.currentTime, d = 7.5;
      const roll = noise(c), rollOut = c.createGain(), lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.setValueAtTime(220, t); lp.frequency.linearRampToValueAtTime(900, t + 3); lp.frequency.linearRampToValueAtTime(180, t + d);
      rollOut.gain.setValueAtTime(0.0001, t); rollOut.gain.linearRampToValueAtTime(0.09, t + 3); rollOut.gain.linearRampToValueAtTime(0.0001, t + d);
      roll.loop = true; roll.connect(lp); lp.connect(rollOut); rollOut.connect(c.destination); roll.start(t); roll.stop(t + d);
      const foam = noise(c), foamOut = c.createGain(), hp = c.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 2500;
      foamOut.gain.setValueAtTime(0.0001, t); foamOut.gain.linearRampToValueAtTime(0.0001, t + 2.6); foamOut.gain.linearRampToValueAtTime(0.025, t + 3.4); foamOut.gain.linearRampToValueAtTime(0.0001, t + 6.5);
      foam.loop = true; foam.connect(hp); hp.connect(foamOut); foamOut.connect(c.destination); foam.start(t); foam.stop(t + d);
      if (Math.random() < 0.25) {   // de temps en temps, une mouette : « kiaa »
        const t2 = t + 4 + Math.random() * 2, g = c.createGain(); env(c, g, t2, 0.02, 0.06, 0.45); g.connect(c.destination);
        const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(1300, t2); o.frequency.exponentialRampToValueAtTime(850, t2 + 0.4);
        const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1600; f.Q.value = 4; o.connect(f); f.connect(g); o.start(t2); o.stop(t2 + 0.45);
      }
    },
    space: c => {
      const t = c.currentTime;
      [55, 55.7].forEach(f => { const out = c.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(0.05, t + 1); out.gain.linearRampToValueAtTime(0.0001, t + 3); out.connect(c.destination); const o = c.createOscillator(); o.frequency.value = f; o.connect(out); o.start(t); o.stop(t + 3); });
      if (Math.random() < 0.6) for (let i = 0; i < 3; i++) { const t2 = t + 0.8 + i * 0.09, g = c.createGain(); env(c, g, t2, 0.005, 0.04, 0.07); g.connect(c.destination); const o = c.createOscillator(); o.type = "square"; o.frequency.value = 1200 + Math.random() * 1400; o.connect(g); o.start(t2); o.stop(t2 + 0.08); }
    },
  };
  // Des sons espacés (sinon c'est lassant) : quelques secondes de silence entre deux.
  const AMB_EVERY = { forest: [7000, 13000], village: [9000, 15000], beach: [12000, 18000], space: [9000, 14000] };
  function ambient(world) {
    stopAmbient();
    if (!world || !AMBIENT[world]) return;
    const loop = () => {
      const c = ctx();
      if (c) AMBIENT[world](c);
      const [a, b] = AMB_EVERY[world];
      amb = setTimeout(loop, a + Math.random() * (b - a));
    };
    amb = setTimeout(loop, 1500);
  }
  function stopAmbient() { clearTimeout(amb); amb = null; }

  // Charger l'aboiement dès que le son est permis (premier clic), pour qu'il soit prêt à temps.
  for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => { const c = ctx(); if (c) loadBark(c); }, { once: true, capture: true });

  return { VILLAINS, villainSVG, villainFor, DRAW, LOOK, charHTML, SKINS, HEROES, heroSVG, ROCKET, bark, growl, scare, ambient, stopAmbient };
})();
