"use strict";
/* BabyCyber : la cybersécurité pour les 4–8 ans (js/babycyber.js). Les textes de chaque scène, en
   données, pour pouvoir en faire plus tard une appli à part (autres âges). PREMIER JET de Claude, à
   relire par l'auteure. Tout est lu par ZeMowg (les petits ne lisent pas encore) : phrases courtes.
   Les personnages des cartes sont tous gentils ; les méchants sont dessinés à part (le Loup Masqué).
   L'erreur n'est jamais une faute : conséquence comique, puis « On rembobine ⏪ ». */
window.BABYCYBER = {
  fr: {
    title: "BabyCyber",
    menu: { name: "BabyCyber", subtitle: "Pas si vite, petit malin !", description: "Avec ZeMowg, apprends à repérer les pièges : les faux amis, les cadeaux trop beaux… Pour les 4 à 8 ans.", action: "Jouer" },
    voiceOn: "🔊 ZeMowg parle", voiceOff: "🔇 ZeMowg se tait",
    ask: "🧑‍🧒 Je demande à un grand", sniff: "🐾 ZeMowg, renifle !", next: "Suivant ▶", again: "🔁 Rejouer", back: "← Retour", rewind: "⏪ On rembobine",
    scenes: {
      faux_ami: {
        name: "Le faux ami",
        intro: "Coucou ! Moi, c'est ZeMowg. Attention : le Loup Masqué adore se déguiser en gentil. Regarde bien avant de t'approcher !",
        call: "{name} t'appelle pour jouer ! Voici sa photo. Lequel est le vrai {name} ? Touche-le.",
        callMany: "Oh là là, il y a plusieurs {name} ! Un seul est le vrai. Regarde bien la photo !",
        good: ["Wouf ! C'est bien {name} ! Tu as bien regardé avant de t'approcher.", "Bravo ! Le vrai {name} est tout content de te voir !", "Wouf wouf ! Bien joué, détective !"],
        clueSaid: { tail: "L'autre avait une queue de loup !", ears: "L'autre avait des oreilles de loup !", moustache: "L'autre avait une fausse moustache !", colour: "L'autre n'avait pas la bonne couleur !", glasses: "L'autre cachait ses yeux derrière des lunettes noires !" },
        oops: {
          eat: "MIAM ! Le Loup Masqué t'a avalé tout rond ! … Burp !",
          net: "Hop ! Le Loup Masqué t'a attrapé dans son filet à papillons !",
          slime: "Splotch ! Le Loup Masqué t'a couvert de bave verte ! Beurk !",
          tickle: "Guili-guili ! Le Loup Masqué te chatouille jusqu'à ce que tu tombes !",
          bubble: "Pop ! Le Loup Masqué t'a enfermé dans une bulle qui s'envole !",
        },
        explain: "Oups ! C'était le Loup Masqué déguisé. {clue} On rembobine, et cette fois tu regardes bien !",
        askGood: "Très bonne idée ! Demander à un grand, c'est toujours malin. Regarde : les faux sont démasqués !",
        sniffed: "Sniff sniff… Grrr ! Celui-là sent le loup !",
        sniffNone: "Sniff sniff… Je ne sens plus de loup ! À toi de choisir.",
        end: "Bravo, détective ! Tu as démasqué le Loup Masqué !",
        lesson: "Sur une tablette ou un téléphone aussi, quelqu'un peut faire semblant d'être un ami. Si un message d'un ami te paraît bizarre, montre-le à un grand !",
        badge: "🕵️ Détective des faux amis",
      },
    },
  },
  en: {
    title: "BabyCyber",
    menu: { name: "BabyCyber", subtitle: "Not so fast, smarty!", description: "With ZeMowg, learn to spot the traps: fake friends, gifts that are too good to be true… For ages 4 to 8.", action: "Play" },
    voiceOn: "🔊 ZeMowg talks", voiceOff: "🔇 ZeMowg is quiet",
    ask: "🧑‍🧒 I ask a grown-up", sniff: "🐾 ZeMowg, sniff!", next: "Next ▶", again: "🔁 Play again", back: "← Back", rewind: "⏪ Rewind",
    scenes: {
      faux_ami: {
        name: "The fake friend",
        intro: "Hi! I'm ZeMowg. Watch out: the Masked Wolf loves dressing up as someone nice. Look carefully before you go near!",
        call: "{name} is calling you to play! Here's a photo. Which one is the real {name}? Touch them.",
        callMany: "Oh dear, there are several {name}s! Only one is real. Look carefully at the photo!",
        good: ["Woof! That's really {name}! You looked carefully before going near.", "Well done! The real {name} is so happy to see you!", "Woof woof! Nice work, detective!"],
        clueSaid: { tail: "The other one had a wolf's tail!", ears: "The other one had wolf ears!", moustache: "The other one had a fake moustache!", colour: "The other one wasn't the right colour!", glasses: "The other one was hiding their eyes behind dark glasses!" },
        oops: {
          eat: "GULP! The Masked Wolf swallowed you whole! … Burp!",
          net: "Whoosh! The Masked Wolf caught you in his butterfly net!",
          slime: "Splat! The Masked Wolf covered you in green slime! Yuck!",
          tickle: "Tickle tickle! The Masked Wolf tickles you until you fall over!",
          bubble: "Pop! The Masked Wolf trapped you in a bubble that floats away!",
        },
        explain: "Oops! It was the Masked Wolf in disguise. {clue} Let's rewind, and this time look carefully!",
        askGood: "Great idea! Asking a grown-up is always smart. Look: the fakes are unmasked!",
        sniffed: "Sniff sniff… Grrr! That one smells like a wolf!",
        sniffNone: "Sniff sniff… I can't smell any more wolves! Your turn to choose.",
        end: "Well done, detective! You unmasked the Masked Wolf!",
        lesson: "On a tablet or a phone too, someone can pretend to be a friend. If a message from a friend seems strange, show it to a grown-up!",
        badge: "🕵️ Fake friend detective",
      },
    },
  },
};
