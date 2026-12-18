"use strict";
/* Le jeu de cartes : « Classique » (les cartes d'origine) ou « Nouveau » (repris de Kiboo,
   MowgAI/Kiboo, js/deck.js). Le Nouveau garde 33 cartes et en remplace 7 :
   blue-2 Galop le cheval, blue-4 Éclair le faucon, blue-5 Dune le chameau, yellow-1 Astrolabe
   l'astronome, yellow-2 Pixel l'informaticienne, yellow-3 Calame le calligraphe, yellow-4 Tableau
   la maîtresse. Les règles et les cartes (couleur, valeur) ne changent pas : seulement les images,
   les prénoms, les textes et les bruits de ces 7 personnages.
   Choix gardé dans localStorage « kiboo.deck » (même site que Kiboo : le choix est partagé) ;
   changement immédiat (sans recharger la page), annoncé par l'événement « kiboo:deck ».
   cardImg(clé) et cutImg(clé) donnent l'image d'une carte et son personnage détouré. */
(function () {
  const KEY = "kiboo.deck";
  const CHANGED = ["blue-2", "blue-4", "blue-5", "yellow-1", "yellow-2", "yellow-3", "yellow-4"];
  const NAMES = {"fr": {"blue-2": "Galop", "blue-4": "Éclair", "blue-5": "Dune", "yellow-1": "Astrolabe", "yellow-2": "Pixel", "yellow-3": "Calame", "yellow-4": "Tableau"}, "en": {"blue-2": "Gallop", "blue-4": "Flash", "blue-5": "Dune", "yellow-1": "Astrolabe", "yellow-2": "Pixel", "yellow-3": "Reed", "yellow-4": "Chalky"}};
  const GENDER = {"blue-2": "m", "blue-4": "m", "blue-5": "m", "yellow-1": "m", "yellow-2": "f", "yellow-3": "m", "yellow-4": "f"};
  const PARADE = {"fr": {"blue-2": ["Je suis Galop ! Tagada, tagada, j'arrive au grand galop !", "Je suis Galop ! Mon fer à cheval me porte bonheur… et à toi aussi."], "blue-4": ["Je suis Éclair ! Je tourne tout là-haut, au-dessus des nuages.", "Je suis Éclair ! Pouce levé : bien joué !"], "blue-5": ["Je suis Dune ! Deux bosses, c'est deux fois plus de réserves.", "Je suis Dune ! Le sable chaud ne me fait pas peur."], "yellow-1": ["Je suis Astrolabe ! Regarde là-haut : cette étoile, c'est la tienne.", "Je suis Astrolabe ! Avec mon astrolabe, je retrouve toujours mon chemin."], "yellow-2": ["Je suis Pixel ! Clic, clac, tap : j'ai programmé une carte magique pour toi.", "Je suis Pixel ! Un bug ? Pas de panique, je le répare."], "yellow-3": ["Je suis Calame ! Une goutte d'encre, et hop, une belle lettre.", "Je suis Calame ! J'écris ton prénom en lettres toutes dorées."], "yellow-4": ["Je suis Tableau ! Un, deux, trois… tout le monde sait compter jusqu'à dix ?", "Je suis Tableau ! Bravo, tu mérites une bonne note !"]}, "en": {"blue-2": ["I'm Gallop! Clippety-clop, here I come at full gallop!", "I'm Gallop! My horseshoe brings me luck… and you too."], "blue-4": ["I'm Flash! I circle way up high, above the clouds.", "I'm Flash! Thumbs up: well played!"], "blue-5": ["I'm Dune! Two humps means twice the supplies.", "I'm Dune! Hot sand doesn't scare me."], "yellow-1": ["I'm Astrolabe! Look up there: that star is yours.", "I'm Astrolabe! With my astrolabe, I always find my way."], "yellow-2": ["I'm Pixel! Click, clack, tap: I coded a magic card for you.", "I'm Pixel! A bug? Don't panic, I'll fix it."], "yellow-3": ["I'm Reed! One drop of ink, and there you go, a beautiful letter.", "I'm Reed! I'll write your name in golden letters."], "yellow-4": ["I'm Chalky! One, two, three… can everybody count to ten?", "I'm Chalky! Well done, you get a gold star!"]}};
  const MODES = {"fr": {"gentil": {"blue-2": {"n": ["Galop"], "p": ["Je suis {n} ! Tagada, tagada, j'arrive au grand galop !", "Je suis {n} ! Mon fer à cheval me porte bonheur… et à toi aussi."]}, "blue-4": {"n": ["Éclair"], "p": ["Je suis {n} ! Je tourne tout là-haut, au-dessus des nuages.", "Je suis {n} ! Pouce levé : bien joué !"]}, "blue-5": {"n": ["Dune"], "p": ["Je suis {n} ! Deux bosses, c'est deux fois plus de réserves.", "Je suis {n} ! Le sable chaud ne me fait pas peur."]}, "yellow-1": {"n": ["Astrolabe"], "p": ["Je suis {n} ! Regarde là-haut : cette étoile, c'est la tienne.", "Je suis {n} ! Avec mon astrolabe, je retrouve toujours mon chemin."]}, "yellow-2": {"n": ["Pixel"], "p": ["Je suis {n} ! Clic, clac, tap : j'ai programmé une carte magique pour toi.", "Je suis {n} ! Un bug ? Pas de panique, je le répare."]}, "yellow-3": {"n": ["Calame"], "p": ["Je suis {n} ! Une goutte d'encre, et hop, une belle lettre.", "Je suis {n} ! J'écris ton prénom en lettres toutes dorées."]}, "yellow-4": {"n": ["Tableau"], "p": ["Je suis {n} ! Un, deux, trois… tout le monde sait compter jusqu'à dix ?", "Je suis {n} ! Bravo, tu mérites une bonne note !"]}}, "bebe": {"blue-2": {"n": ["Galopin", "Petit Poulain", "Dadou"], "p": ["Hiii ! Moi c'est {n}, moi fais tagada tagada !", "{n} a perdu son fer… il est où ? Ah, dans ma main !", "Moi {n}, moi veux une pomme… et un câlin !"]}, "blue-4": {"n": ["Petit Éclair", "Fauconnet", "Kiki"], "p": ["Kiii ! Moi c'est {n}, moi vole… un tout petit peu !", "{n} a fait boum contre un nuage… ouille !", "Moi {n}, moi fais pouce en l'air !"]}, "blue-5": {"n": ["Petit Dune", "Chamelou", "Bosselou"], "p": ["Moi c'est {n} ! Moi a deux pitites bosses !", "{n} fait un château de sable… oh, tout tombé !", "Moi {n}, moi fais dodo dans le sable tout chaud."]}, "yellow-1": {"n": ["Petit Astro", "Astrou", "Étoilou"], "p": ["Moi c'est {n} ! Oh, une étoile ! Et une autre ! Et…", "{n} regarde dans la lunette… y a rien ! Ah, fallait enlever le bouchon.", "Moi {n}, moi fais dodo sous les étoiles."]}, "yellow-2": {"n": ["Pixelette", "Petite Pixel", "Pixou"], "p": ["Moi c'est {n} ! Tap tap tap sur le clavier !", "{n} a appuyé sur tous les boutons… oups !", "Moi {n}, moi fais un dessin sur l'ordi pour toi !"]}, "yellow-3": {"n": ["Petit Calame", "Calamou", "Gribouillou"], "p": ["Moi c'est {n} ! Moi fais gribouillis… c'est joli ?", "{n} a de l'encre sur le nez… hihi !", "Moi {n}, moi écris ton nom… presque !"]}, "yellow-4": {"n": ["Maîtressounette", "Petite Craie", "Tatabou"], "p": ["Moi c'est {n} ! Un, deux… euh… trois !", "{n} a dessiné sur le tableau… un gros soleil !", "Moi {n}, moi donne une étoile à toi !"]}}, "drole": {"blue-2": {"n": ["Galop Tornade", "Galop Patapouf", "Capitaine Sabot"], "p": ["Je suis {n} ! J'ai gagné la course… contre une tortue. De justesse.", "Je suis {n} ! J'ai mis mon fer à cheval à l'envers. Maintenant, je recule.", "Je suis {n} ! Je fais du trot, du galop… et parfois une sieste debout."]}, "blue-4": {"n": ["Éclair Turbo", "Éclair Plumeau", "Commandant Éclair"], "p": ["Je suis {n} ! Je vole si vite que j'arrive avant d'être parti.", "Je suis {n} ! J'ai des yeux perçants. Mais je cherche encore mes lunettes de soleil.", "Je suis {n} ! J'ai fait la course avec un avion. Il a demandé une revanche."]}, "blue-5": {"n": ["Dune Bosse-Bosse", "Dune Ensablé", "Capitaine Mirage"], "p": ["Je suis {n} ! On me demande si mes bosses sont des sacs à dos. Presque !", "Je suis {n} ! J'ai vu une oasis au loin. C'était une flaque.", "Je suis {n} ! J'ai du sable partout. Même dans les oreilles."]}, "yellow-1": {"n": ["Astrolabe Tête-en-l'Air", "Astro Rigolo", "Professeur Lune"], "p": ["Je suis {n} ! J'ai compté les étoiles toute la nuit. J'en suis à trois mille… et quatre.", "Je suis {n} ! J'ai découvert une nouvelle étoile. C'était une miette sur ma lunette.", "Je suis {n} ! Je regarde tellement le ciel que je rentre dans les poteaux."]}, "yellow-2": {"n": ["Pixel Bug-Bug", "Pixel Clic-Clac", "Pixel Wi-Fi"], "p": ["Je suis {n} ! Mon ordinateur a éternué. Il a attrapé un virus.", "Je suis {n} ! J'ai essayé d'éteindre et de rallumer mon chat. Ça ne marche pas.", "Je suis {n} ! J'ai voulu ranger ma chambre avec un copier-coller. Maintenant j'ai deux fois plus de bazar."]}, "yellow-3": {"n": ["Calame Pâté-d'Encre", "Calame Plume-Folle", "Maître Gribouille"], "p": ["Je suis {n} ! J'ai renversé mon encre. Ça a fait une tache en forme de chat.", "Je suis {n} ! J'écris si bien que même ma liste de courses est au musée.", "Je suis {n} ! J'ai trempé mon calame dans mon chocolat chaud. L'encre est délicieuse."]}, "yellow-4": {"n": ["Tableau Craie-Craie", "Tableau Récré", "Madame Bonne-Note"], "p": ["Je suis {n} ! J'ai donné des devoirs à mon chat. Il a tout dormi.", "Je suis {n} ! Ma craie fait crrriii sur le tableau. Bouchez-vous les oreilles !", "Je suis {n} ! La récré, c'est mon cours préféré."]}}, "mechant": {"blue-2": {"n": ["Galop le Fonceur", "Galop le Ruadeur", "Galop Tonnerre"], "p": ["Je suis {n} ! Je galope si vite que tes cartes vont s'envoler !", "Je suis {n} ! Hiii ! J'ai mangé toutes les pommes du verger. Toutes.", "Je suis {n} ! Gare à toi, je fais des ruades !"]}, "blue-4": {"n": ["Éclair le Rapace", "Éclair le Chipeur", "Éclair le Foudroyant"], "p": ["Je suis {n} ! Je fonce sur tes cartes comme l'éclair. Zioup !", "Je suis {n} ! Ton goûter ? Je l'ai emporté là-haut, dans mon nid.", "Je suis {n} ! De là-haut, je vois toutes tes erreurs. Toutes !"]}, "blue-5": {"n": ["Dune le Grognon", "Dune le Cracheur", "Dune Tempête-de-Sable"], "p": ["Je suis {n} ! Pfff… attention, je crache quand je suis fâché !", "Je suis {n} ! J'ai bu toute l'eau de l'oasis. Il n'en reste pas une goutte.", "Je suis {n} ! Je souffle une tempête de sable sur tes cartes !"]}, "yellow-1": {"n": ["Astrolabe le Ronchon", "Astrolabe le Nuageux", "Astrolabe Nuit-Noire"], "p": ["Je suis {n} ! J'ai éteint toutes les étoiles. Bonne chance pour trouver ton chemin !", "Je suis {n} ! Ma lunette, personne n'y touche. Même pas toi !", "Je suis {n} ! Grrr… un nuage cache mes étoiles. Tout le monde est puni !"]}, "yellow-2": {"n": ["Pixel la Pirate", "Pixel la Bugueuse", "Pixel Écran-Noir"], "p": ["Je suis {n} ! J'ai mis un bug dans tes cartes. Hi hi !", "Je suis {n} ! J'ai changé le mot de passe du goûter. Tu ne le trouveras jamais !", "Je suis {n} ! Un clic, et ton écran devient tout noir. Bouh !"]}, "yellow-3": {"n": ["Calame le Râleur", "Calame Tache-Noire", "Calame le Pointilleux"], "p": ["Je suis {n} ! Une faute ? J'ai tout vu. Je la souligne trois fois !", "Je suis {n} ! Je vais faire une grosse tache d'encre sur ta carte. Splatch !", "Je suis {n} ! Mon encre, personne n'y touche. Sinon… des taches partout !"]}, "yellow-4": {"n": ["Tableau la Sévère", "Tableau la Grondeuse", "Tableau la Punisseuse"], "p": ["Je suis {n} ! Silence ! Celui qui parle copie cent fois : « Je joue bien aux cartes. »", "Je suis {n} ! Interro surprise ! Combien font 7 plus 3 ?", "Je suis {n} ! Pas de récré aujourd'hui. Ha ha !"]}}}, "en": {"gentil": {"blue-2": {"n": ["Gallop"], "p": ["I'm {n}! Clippety-clop, here I come at full gallop!", "I'm {n}! My horseshoe brings me luck… and you too."]}, "blue-4": {"n": ["Flash"], "p": ["I'm {n}! I circle way up high, above the clouds.", "I'm {n}! Thumbs up: well played!"]}, "blue-5": {"n": ["Dune"], "p": ["I'm {n}! Two humps means twice the supplies.", "I'm {n}! Hot sand doesn't scare me."]}, "yellow-1": {"n": ["Astrolabe"], "p": ["I'm {n}! Look up there: that star is yours.", "I'm {n}! With my astrolabe, I always find my way."]}, "yellow-2": {"n": ["Pixel"], "p": ["I'm {n}! Click, clack, tap: I coded a magic card for you.", "I'm {n}! A bug? Don't panic, I'll fix it."]}, "yellow-3": {"n": ["Reed"], "p": ["I'm {n}! One drop of ink, and there you go, a beautiful letter.", "I'm {n}! I'll write your name in golden letters."]}, "yellow-4": {"n": ["Chalky"], "p": ["I'm {n}! One, two, three… can everybody count to ten?", "I'm {n}! Well done, you get a gold star!"]}}, "bebe": {"blue-2": {"n": ["Gallopy", "Little Foal", "Horsey"], "p": ["Neigh! Me {n}, me go clip-clop clip-clop!", "{n} lost his shoe… where is it? Oh, in my hand!", "Me {n}, me want an apple… and a cuddle!"]}, "blue-4": {"n": ["Little Flash", "Falcy", "Kiki"], "p": ["Kee-ee! Me {n}, me fly… just a teeny bit!", "{n} bumped into a cloud… ouchie!", "Me {n}, me do thumbs up!"]}, "blue-5": {"n": ["Little Dune", "Cammy", "Humpy"], "p": ["Me {n}! Me got two teeny humps!", "{n} made a sandcastle… oh, all fall down!", "Me {n}, me sleepy in the warm sand."]}, "yellow-1": {"n": ["Little Astro", "Astro-Wastro", "Starry"], "p": ["Me {n}! Oh, a star! And another! And…", "{n} looks in the telescope… nothing! Oh, the cap is on.", "Me {n}, me go night-night under the stars."]}, "yellow-2": {"n": ["Pixie-Pixel", "Little Pixel", "Pixy"], "p": ["Me {n}! Tap tap tap on the keyboard!", "{n} pressed all the buttons… oopsie!", "Me {n}, me draw a picture on the 'puter for you!"]}, "yellow-3": {"n": ["Little Reed", "Reedy", "Scribbly"], "p": ["Me {n}! Me make scribbles… pretty?", "{n} got ink on his nose… hee hee!", "Me {n}, me write your name… almost!"]}, "yellow-4": {"n": ["Teachy", "Little Chalk", "Chalky-Walky"], "p": ["Me {n}! One, two… um… three!", "{n} drew on the board… a big sun!", "Me {n}, me give you a star!"]}}, "drole": {"blue-2": {"n": ["Gallop Tornado", "Gallop Chubbychops", "Captain Hoof"], "p": ["I'm {n}! I won the race… against a tortoise. Just barely.", "I'm {n}! I put my horseshoe on backwards. Now I only go in reverse.", "I'm {n}! I trot, I gallop… and sometimes I nap standing up."]}, "blue-4": {"n": ["Flash Turbo", "Flash Feather-Duster", "Commander Flash"], "p": ["I'm {n}! I fly so fast I arrive before I've left.", "I'm {n}! I have super sharp eyes. But I still can't find my sunglasses.", "I'm {n}! I raced an airplane. It asked for a rematch."]}, "blue-5": {"n": ["Dune Bumpy-Hump", "Dune Sandy-Pants", "Captain Mirage"], "p": ["I'm {n}! People ask if my humps are backpacks. Almost!", "I'm {n}! I saw an oasis far away. It was a puddle.", "I'm {n}! I've got sand everywhere. Even in my ears."]}, "yellow-1": {"n": ["Astrolabe Head-in-the-Clouds", "Astro Giggles", "Professor Moon"], "p": ["I'm {n}! I counted the stars all night. I'm up to three thousand… and four.", "I'm {n}! I discovered a new star. It was a crumb on my telescope.", "I'm {n}! I look at the sky so much that I keep bumping into lampposts."]}, "yellow-2": {"n": ["Pixel Buggy", "Pixel Click-Clack", "Pixel Wi-Fi"], "p": ["I'm {n}! My computer sneezed. It caught a virus.", "I'm {n}! I tried turning my cat off and on again. It doesn't work.", "I'm {n}! I tried to tidy my room with copy-paste. Now it's twice as messy."]}, "yellow-3": {"n": ["Reed Inky-Blot", "Reed Wiggle-Pen", "Master Scribble"], "p": ["I'm {n}! I spilled my ink. It made a blot shaped like a cat.", "I'm {n}! My handwriting is so nice, even my shopping list is in a museum.", "I'm {n}! I dipped my pen in my hot chocolate. The ink is delicious."]}, "yellow-4": {"n": ["Chalky Squeak", "Chalky Playtime", "Miss Gold-Star"], "p": ["I'm {n}! I gave my cat homework. He slept through all of it.", "I'm {n}! My chalk goes screeeech on the board. Cover your ears!", "I'm {n}! Playtime is my favourite lesson."]}}, "mechant": {"blue-2": {"n": ["Gallop the Charger", "Gallop the Kicker", "Gallop Thunder"], "p": ["I'm {n}! I gallop so fast your cards will blow away!", "I'm {n}! Neigh! I ate every apple in the orchard. Every single one.", "I'm {n}! Watch out, I kick!"]}, "blue-4": {"n": ["Flash the Raptor", "Flash the Snatcher", "Flash the Lightning"], "p": ["I'm {n}! I swoop down on your cards like lightning. Zoom!", "I'm {n}! Your snack? I took it way up to my nest.", "I'm {n}! From up here, I can see all your mistakes. All of them!"]}, "blue-5": {"n": ["Dune the Grump", "Dune the Spitter", "Dune Sandstorm"], "p": ["I'm {n}! Pfft… careful, I spit when I'm cross!", "I'm {n}! I drank all the water in the oasis. Not a drop left.", "I'm {n}! I'm blowing a sandstorm onto your cards!"]}, "yellow-1": {"n": ["Astrolabe the Grouch", "Astrolabe the Cloudy", "Astrolabe Pitch-Dark"], "p": ["I'm {n}! I switched off all the stars. Good luck finding your way!", "I'm {n}! Nobody touches my telescope. Not even you!", "I'm {n}! Grrr… a cloud is hiding my stars. Everybody's in trouble!"]}, "yellow-2": {"n": ["Pixel the Pirate", "Pixel the Glitch", "Pixel Black-Screen"], "p": ["I'm {n}! I put a bug in your cards. Tee-hee!", "I'm {n}! I changed the snack password. You'll never guess it!", "I'm {n}! One click, and your screen goes all black. Boo!"]}, "yellow-3": {"n": ["Reed the Grumbler", "Reed Black-Blot", "Reed the Fussy"], "p": ["I'm {n}! A mistake? I saw it. I'm underlining it three times!", "I'm {n}! I'm going to drop a big blot of ink on your card. Splat!", "I'm {n}! Nobody touches my ink. Or else… blots everywhere!"]}, "yellow-4": {"n": ["Chalky the Strict", "Chalky the Scolder", "Chalky Detention"], "p": ["I'm {n}! Silence! Whoever talks writes a hundred lines: \"I play cards well.\"", "I'm {n}! Pop quiz! What's 7 plus 3?", "I'm {n}! No playtime today. Ha ha!"]}}}};
  // Pour la BK des cartes (lang/bk-cartes.js) et les ateliers (lang/creatif.js) : ce qu'on voit sur les nouvelles cartes.
  const BK_CHAR = { "blue-2": "horse", "blue-4": "falcon", "blue-5": "camel", "yellow-1": "astronomer", "yellow-2": "computer_scientist", "yellow-3": "calligrapher", "yellow-4": "teacher" };
  const BK_COLOR = { horse: "brown", falcon: "brown", camel: "yellow" };
  const BK_LEGS = { horse: 2, falcon: 2, camel: 2 };
  const BK_IS = {
    horse: ["farm_animal", "horse", "fast"], falcon: ["bird", "flies", "wild", "fast"], camel: ["domestic", "mammal"],
    astronomer: ["science", "space", "observer"], computer_scientist: ["science", "screen"],
    calligrapher: ["art"], teacher: ["helper", "school"],
  };
  const BK_CONCEPTS = {
    art:    { kind: "trait", say: { fr: "l'art et les belles lettres", en: "art and beautiful writing" } },
    school: { kind: "trait", say: { fr: "l'école", en: "school" } },
  };
  const ATTRS = {
    "blue-2": { colour: "brown", legs: 2 }, "blue-4": { colour: "brown", legs: 2, flies: true }, "blue-5": { colour: "yellow", legs: 2 },
    "yellow-1": { colour: null, legs: 2, head: true }, "yellow-2": { colour: null, legs: 2, head: true },
    "yellow-3": { colour: null, legs: 2, head: true }, "yellow-4": { colour: null, legs: 2, head: true },
  };

  let current = "classique";
  try { if (localStorage.getItem(KEY) === "nouveau") current = "nouveau"; } catch (e) { /* stockage indisponible */ }
  const nv = k => current === "nouveau" && CHANGED.includes(k);
  window.cardImg = k => (nv(k) ? "assets/cards-nouveau/" : "assets/cards/") + k + ".webp";
  window.cutImg = k => (nv(k) ? "assets/cutouts-nouveau/" : "assets/cutouts/") + k + ".webp";

  /* Les données des autres fichiers : on garde les valeurs classiques une fois (CLASSIC),
     puis on remet soit elles, soit les nouvelles. */
  let CLASSIC = null;
  const pick = (o, keys) => { const r = {}; keys.forEach(k => { if (o && k in o) r[k] = o[k]; }); return r; };
  function snapshot() {
    if (CLASSIC) return;
    const C = window.KIBOO_CHARACTERS || {}, P = window.PARADE_MODES || {}, B = window.BK_CARTES, E = window.EGO;
    CLASSIC = {
      chars: { fr: pick(C.fr, CHANGED), en: pick(C.en, CHANGED), gender: pick(C.gender, CHANGED), genderEn: pick(C.genderEn, CHANGED) },
      modes: {},
      bk: B ? pick(B.base.character, CHANGED) : null,
      attrs: window.CREATIF ? pick(window.CREATIF.attrs, CHANGED) : null,
      catDog: E && E.thisOrThat ? JSON.stringify((E.thisOrThat.find(q => q.id === "cat_dog") || {}).b || null) : null,
    };
    ["fr", "en"].forEach(l => { CLASSIC.modes[l] = {}; Object.keys(P[l] || {}).forEach(m => { CLASSIC.modes[l][m] = pick(P[l][m], CHANGED); }); });
  }
  function apply() {
    snapshot();
    const on = current === "nouveau", C = window.KIBOO_CHARACTERS, P = window.PARADE_MODES, B = window.BK_CARTES;
    if (C) {
      ["fr", "en"].forEach(l => Object.assign(C[l], on ? Object.fromEntries(CHANGED.map(k => [k, PARADE[l][k][0]])) : CLASSIC.chars[l]));
      Object.assign(C.gender, on ? GENDER : CLASSIC.chars.gender);
      Object.assign(C.genderEn, on ? GENDER : CLASSIC.chars.genderEn);
    }
    if (P) ["fr", "en"].forEach(l => Object.keys(P[l] || {}).forEach(m => Object.assign(P[l][m], on ? (MODES[l][m] || {}) : CLASSIC.modes[l][m])));
    if (B) {
      Object.assign(B.base.character, on ? BK_CHAR : CLASSIC.bk);
      Object.assign(B.base.color, BK_COLOR); Object.assign(B.base.legs, BK_LEGS);   // de nouveaux noms : rien à remettre
      Object.assign(B.is, BK_IS); Object.assign(B.concepts, BK_CONCEPTS);
    }
    if (window.CREATIF) Object.assign(window.CREATIF.attrs, on ? ATTRS : CLASSIC.attrs);
    const q = window.EGO && window.EGO.thisOrThat && window.EGO.thisOrThat.find(x => x.id === "cat_dog");
    // « Ceci ou cela ? » : le chien de la carte blue-4 n'existe plus dans le Nouveau jeu → un émoji.
    if (q && CLASSIC.catDog) q.b = on ? { e: "🐶", fr: "le chien", en: "dogs" } : JSON.parse(CLASSIC.catDog);
    if (typeof Sound !== "undefined" && Sound.deck) Sound.deck(current);
  }

  const lang = () => (document.getElementById("lang") || {}).value === "en" ? "en" : "fr";
  const text = () => ((typeof LANGS !== "undefined" && (LANGS[lang()] || LANGS.fr)) || {}).deck || { label: "Jeu de cartes", colon: " :", classique: "Classique", nouveau: "Nouveau" };
  function syncSelect() {
    const s = document.getElementById("cfg-deck");
    if (!s) return;
    const X = text();
    s.innerHTML = ["classique", "nouveau"].map(v => `<option value="${v}">${X[v]}</option>`).join("");
    s.value = current;
    s.setAttribute("aria-label", X.label);
    const t = document.getElementById("cfg-deck-lbl");
    if (t) t.textContent = X.label;
  }
  // Les images déjà affichées : on remplace l'ancien chemin des 7 cartes par le nouveau (ou l'inverse).
  function swapImages() {
    const from = current === "nouveau" ? "" : "-nouveau", to = current === "nouveau" ? "-nouveau" : "";
    const re = new RegExp("assets/(cards|cutouts)" + from + "/(" + CHANGED.join("|") + ")\\.webp", "g");
    const fix = s => s.replace(re, (m, d, k) => "assets/" + d + to + "/" + k + ".webp");
    document.querySelectorAll("img[src*='assets/c']").forEach(i => { const a = i.getAttribute("src"), b = fix(a); if (a !== b) i.setAttribute("src", b); });
    document.querySelectorAll("[style*='assets/c']").forEach(e => { const a = e.getAttribute("style"), b = fix(a); if (a !== b) e.setAttribute("style", b); });
  }
  function set(v) {
    v = v === "nouveau" ? "nouveau" : "classique";
    if (v === current) { syncSelect(); return; }
    current = v;
    try { localStorage.setItem(KEY, v); } catch (e) { /* stockage indisponible */ }
    apply();
    syncSelect();
    swapImages();
    document.dispatchEvent(new CustomEvent("kiboo:deck", { detail: { deck: v } }));
  }
  // Le HTML de la ligne « 🃏 Jeu de cartes : Classique / Nouveau » (page de lancement).
  function lineHTML() {
    const X = text();
    return `<div class="home-deck" role="group" aria-label="${X.label}"><span>🃏 ${X.label}${X.colon}</span>${["classique", "nouveau"].map(v =>
      `<button type="button" data-deck="${v}" aria-pressed="${v === current}">${X[v]}</button>`).join("")}</div>`;
  }
  function wire(box) { box.querySelectorAll("[data-deck]").forEach(b => { b.onclick = () => set(b.dataset.deck); }); }
  function init() {
    apply();
    syncSelect();
    const s = document.getElementById("cfg-deck");
    if (s) s.addEventListener("change", () => set(s.value));
    // Changé dans Kiboo (autre onglet, même site) : on suit.
    window.addEventListener("storage", e => { if (e.key === KEY) set(e.newValue); });
  }

  window.KIBOO_DECK = {
    get current() { return current; }, CHANGED, set, init, texts: syncSelect, lineHTML, wire,
    isChanged: k => CHANGED.includes(k),
  };
})();
