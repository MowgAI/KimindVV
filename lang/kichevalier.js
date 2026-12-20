"use strict";
/* KiKnight (même nom dans toutes les langues ; identifiant « kichevalier » dans le code et les données) : jeu inventé par Malik (présentation « Wisdom Dungeon »).
   Une règle cachée décrit certaines cartes. On clique sur une carte : si elle respecte la règle
   (exemple positif), elle va dans la case verte et le chevalier avance d'une case vers l'épée du
   donjon ; sinon (exemple négatif), elle va dans la case rouge et il ne bouge pas. Chaque carte
   est un indice pour deviner la règle (de l'ILP pour les enfants).
   Ce fichier : les textes, et les « traits » dont sont faites les règles (la BK du jeu).
   Chaque trait : id, d (difficulté pour un enfant : 1 facile à voir, 2 il faut connaître la notion,
   3 notion difficile), neg (on peut aussi dire « pas … », ce qui ajoute 1 à la difficulté),
   fr / en (comment le dire). Les traits « concept » viennent de la BK des cartes de ZeMowg le
   mentaliste (lang/bk-cartes.js) ; les autres sont calculés sur la carte (test, dans js/kichevalier.js).
   Premier jet de Claude, à corriger par l'auteure (difficultés surtout : « pair » est plus dur qu'il
   n'en a l'air pour un petit). */
window.KICHEVALIER = {
  traits: [
    // Ce qu'on voit tout de suite (difficulté 1)
    { id: "fam:blue",   d: 1, neg: true, fr: "carte bleue (animal)",     en: "blue card (animal)" },
    { id: "fam:green",  d: 1, neg: true, fr: "carte verte (dinosaure)",  en: "green card (dinosaur)" },
    { id: "fam:red",    d: 1, neg: true, fr: "carte rouge (robot)",      en: "red card (robot)" },
    { id: "fam:yellow", d: 1, neg: true, fr: "carte jaune (métier)",     en: "yellow card (job)" },
    { id: "legs:4",     d: 1, neg: true, fr: "a 4 pattes",               en: "has 4 legs" },
    { id: "flies",      d: 1, neg: true, fr: "vole",                     en: "flies" },
    { id: "rank:small", d: 1, neg: true, fr: "valeur 1, 2 ou 3",         en: "value 1, 2 or 3" },
    { id: "rank:big",   d: 1, neg: true, fr: "valeur 8, 9 ou 10",        en: "value 8, 9 or 10" },
    // Il faut connaître la notion (difficulté 2)
    { id: "even",        d: 2, fr: "valeur paire",               en: "even value" },
    { id: "odd",         d: 2, fr: "valeur impaire",             en: "odd value" },
    { id: "gt5",         d: 2, fr: "plus grande que 5",          en: "greater than 5" },
    { id: "lt5",         d: 2, fr: "plus petite que 5",          en: "less than 5" },
    { id: "rank:medium", d: 2, fr: "valeur 4, 5, 6 ou 7",        en: "value 4, 5, 6 or 7" },
    { id: "mammal",      d: 2, fr: "mammifère",                  en: "mammal" },
    { id: "wild",        d: 2, fr: "animal sauvage",             en: "wild animal" },
    { id: "domestic",    d: 2, fr: "animal domestique",          en: "domestic animal" },
    { id: "sharp_teeth", d: 2, fr: "a des dents pointues",       en: "has sharp teeth" },
    { id: "big_size",    d: 2, fr: "très grand",                 en: "very big" },
    { id: "carnivore_dino", d: 2, fr: "dinosaure carnivore",     en: "meat-eating dinosaur" },
    { id: "herbivore_dino", d: 2, fr: "dinosaure qui mange des plantes", en: "plant-eating dinosaur" },
    { id: "object_robot",   d: 2, fr: "robot-objet",             en: "object robot" },
    { id: "gourmand",    d: 2, fr: "gourmand",                   en: "loves food" },
    { id: "color:red",   d: 2, fr: "personnage rouge",           en: "red character" },
    { id: "color:blue",  d: 2, fr: "personnage bleu",            en: "blue character" },
    { id: "color:green", d: 2, fr: "personnage vert",            en: "green character" },
    { id: "color:white", d: 2, fr: "personnage blanc",           en: "white character" },
    { id: "color:brown", d: 2, fr: "personnage marron",          en: "brown character" },
    // Notion difficile (difficulté 3)
    { id: "mult3",       d: 3, fr: "multiple de 3 (3, 6 ou 9)",  en: "multiple of 3 (3, 6 or 9)" },
  ],
  /* Les niveaux : n = nombre de traits dans la règle (« et ») ; d = difficulté maximale d'un trait ;
     neg = on peut dire « pas … » ; steps = cases jusqu'à l'épée ; hand = cartes proposées ;
     misses = cartes rouges permises (au-delà, le chevalier ne peut plus arriver : perdu).
     Avec deux ou trois traits, peu de cartes respectent la règle (« carte verte et 4 pattes » : 3 cartes) :
     le chemin est alors plus court (steps 3). */
  levels: [
    { n: 1, d: 1, steps: 4, hand: 10, misses: 4 },
    { n: 1, d: 1, steps: 4, hand: 12, misses: 3 },
    { n: 1, d: 2, steps: 4, hand: 12, misses: 4 },
    { n: 1, d: 2, steps: 5, hand: 12, misses: 3 },
    { n: 2, d: 1, steps: 3, hand: 10, misses: 4 },
    { n: 2, d: 2, steps: 4, hand: 12, misses: 4 },
    { n: 1, d: 3, neg: true, steps: 5, hand: 12, misses: 3 },
    { n: 2, d: 2, neg: true, steps: 5, hand: 14, misses: 4 },
    { n: 2, d: 3, neg: true, steps: 5, hand: 14, misses: 3 },
    { n: 3, d: 2, steps: 3, hand: 12, misses: 3 },
  ],
  // Points : en arrivant, base + bonus par carte rouge évitée ; puis bonus si on trouve la règle.
  points: { arrive: 10, spare: 2, exact: 10, consistent: 5 },
  text: {
    fr: {
      name: "KiKnight", subtitle: "Le donjon de la sagesse",
      description: "Trouve la règle cachée : chaque bonne carte fait avancer le chevalier jusqu'au donjon.",
      by: "Jeu inventé par Malik",
      rule: "Une règle cachée choisit les cartes gagnantes. Clique sur une carte : si elle respecte la règle, elle va dans la case verte et le chevalier avance. Sinon, elle va dans la case rouge et il reste sur place… mais c'est un indice ! Amène-le jusqu'au personnage qu'il doit rejoindre (tu peux le choisir 🎯).",
      yes: "Oui ! Cette carte respecte la règle : le chevalier avance.",
      no: "Non, pas celle-là. Le chevalier reste… mais c'est un indice !",
      start: "Clique sur une carte. Laquelle respecte la règle cachée ?",
      green: "Respectent la règle", red: "Ne respectent pas la règle",
      actions: (left, steps) => "Il te reste " + left + " carte" + (left > 1 ? "s" : "") + " à jouer, et " + steps + " case" + (steps > 1 ? "s" : "") + " jusqu'au but.",
      win: "Gagné ! Le chevalier est arrivé au donjon.",
      lost: "Oh non, le chevalier ne peut plus arriver au bout cette fois-ci. On recommence ?",
      lostRule: "La règle cachée était : ",
      guessAsk: "Bonus : quelle était la règle cachée ?",
      guessSkip: "Je ne sais pas",
      guessExact: p => "Bravo, c'est exactement la règle ! +" + p + " points",
      guessConsistent: p => "Bien vu : ta règle marche avec toutes tes cartes ! La mienne était un peu différente. +" + p + " points",
      guessWrong: "Pas tout à fait : une de tes cartes ne va pas avec cette règle.",
      truth: "La règle cachée : ",
      points: (p, best) => "Points : " + p + (best ? " · Ton record à ce niveau : " + best : ""),
      help: "Règles encore possibles",
      helpTitle: n => n > 1 ? "Encore " + n + " règles possibles. Par exemple :" : "Plus qu'une règle possible :",
      helpNone: "Joue d'abord quelques cartes : chaque carte élimine des règles.",
      and: " et ", not: "pas ",
      next: "Nouvelle partie",
      knight: "le chevalier", sword: "l'épée du donjon",
      goal: n => "Le chevalier va rejoindre " + n + " (changer)", goalPick: "Choisir le personnage à rejoindre",
      goalAsk: "Quel personnage le chevalier doit-il rejoindre ?", joined: n => "Gagné ! Il a rejoint " + n + " !",
    },
    en: {
      name: "KiKnight", subtitle: "The wisdom dungeon",
      description: "Find the hidden rule: every right card moves the knight towards the dungeon.",
      by: "Game invented by Malik",
      rule: "A hidden rule picks the winning cards. Click a card: if it follows the rule, it goes into the green box and the knight moves forward. If not, it goes into the red box and the knight stays put… but it's a clue! Lead the knight to the character he must reach (you can choose it 🎯).",
      yes: "Yes! This card follows the rule: the knight moves forward.",
      no: "No, not that one. The knight stays… but it's a clue!",
      start: "Click a card. Which one follows the hidden rule?",
      green: "Follow the rule", red: "Don't follow the rule",
      actions: (left, steps) => left + " card" + (left > 1 ? "s" : "") + " left to play, and " + steps + " square" + (steps > 1 ? "s" : "") + " to go.",
      win: "You won! The knight reached the dungeon.",
      lost: "Oh no, the knight can't make it this time. Shall we try again?",
      lostRule: "The hidden rule was: ",
      guessAsk: "Bonus: what was the hidden rule?",
      guessSkip: "I don't know",
      guessExact: p => "Well done, that's exactly the rule! +" + p + " points",
      guessConsistent: p => "Good thinking: your rule works with all your cards! Mine was a little different. +" + p + " points",
      guessWrong: "Not quite: one of your cards doesn't fit that rule.",
      truth: "The hidden rule: ",
      points: (p, best) => "Points: " + p + (best ? " · Your record at this level: " + best : ""),
      help: "Rules still possible",
      helpTitle: n => n > 1 ? n + " rules still possible. For example:" : "Only one rule left:",
      helpNone: "Play a few cards first: each card rules some out.",
      and: " and ", not: "not ",
      next: "New game",
      knight: "the knight", sword: "the dungeon's sword",
      goal: n => "The knight is going to meet " + n + " (change)", goalPick: "Choose the character to reach",
      goalAsk: "Which character should the knight go and meet?", joined: n => "You won! The knight reached " + n + "!",
    },
  },
};
