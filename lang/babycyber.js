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
        call: "{name} t'appelle pour jouer ! Voici sa photo. Écoute bien, regarde bien, puis touche le vrai {name}.",
        callMany: "Oh là là, il y a plusieurs {name} ! Un seul est le vrai. Regarde la photo, et écoute ce qu'ils disent !",
        good: ["Wouf ! C'est bien {name} ! Tu as bien regardé avant de t'approcher.", "Bravo ! Le vrai {name} est tout content de te voir !", "Wouf wouf ! Bien joué, détective !"],
        // Ce que disent les personnages (bulles lues à voix haute). Les faux noms inventés : à compléter !
        speech: {
          hello: ["Coucou, c'est moi, {name} !", "Salut ! Je suis {name} !", "C'est moi, {name} ! On joue ?", "Youhou ! {name}, c'est moi !"],
          ask: ["C'est moi, {name} ! Donne-moi ton mot de passe !", "C'est moi, {name} ! Dis-moi où tu habites !", "C'est moi, {name} ! Viens vite, sans le dire à tes parents !", "C'est moi, {name} ! Envoie-moi une photo de toi !", "C'est moi, {name} ! C'est quoi, le code de ta maison ?"],
          boast: ["C'est moi le VRAI {name}, promis juré craché !", "Je suis {name}, le vrai de vrai, pas un faux, hein !", "Moi, moi, moi ! C'est moi {name}, crois-moi !"],
          sillyNames: ["Skiki", "Bidulo", "Pfouik", "Gloubi", "Flonflon", "Patapouf", "Brouzouf", "Kroutchi", "Zigzagou", "Tralali", "Moumoute", "Gribouille"],
        },
        clueSaid: {
          moustache: "L'autre avait une fausse moustache !", ears: "L'autre avait des oreilles de loup !", smallears: "L'autre avait de toutes petites oreilles de loup !",
          tail: "L'autre avait une queue de loup !", smalltail: "L'autre avait une toute petite queue de loup qui dépassait !",
          mask: "L'autre portait un masque !", glasses: "L'autre cachait ses yeux derrière des lunettes noires !", paws: "L'autre avait des pattes de loup !",
          nose: "L'autre avait une grosse truffe de loup !", fangs: "L'autre avait des crocs pointus !", claws: "L'autre avait des griffes !",
          zipper: "L'autre avait une fermeture éclair : c'était un costume !", shadow: "Regarde l'ombre de l'autre : c'était une ombre de loup !",
          grey: "L'autre était tout gris, sans couleurs !", colour: "L'autre n'avait pas la bonne couleur !",
          colourTop: "La tête de l'autre n'avait pas la bonne couleur !", colourBottom: "Le bas de l'autre n'avait pas la bonne couleur !",
          mirror: "L'autre était à l'envers, comme dans un miroir ! Regarde bien la photo.",
          fakename: "L'autre a dit qu'il s'appelait « {fake} » : ce n'est pas le bon nom !", nearname: "L'autre a dit « {fake} » : c'est presque le bon nom, mais pas tout à fait !",
          ask: "L'autre te demandait un secret : un vrai ami ne fait jamais ça !", boast: "L'autre insistait beaucoup trop pour dire qu'il était le vrai : c'est louche !",
        },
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
        call: "{name} is calling you to play! Here's a photo. Listen carefully, look carefully, then touch the real {name}.",
        callMany: "Oh dear, there are several {name}s! Only one is real. Look at the photo, and listen to what they say!",
        good: ["Woof! That's really {name}! You looked carefully before going near.", "Well done! The real {name} is so happy to see you!", "Woof woof! Nice work, detective!"],
        speech: {
          hello: ["Hi, it's me, {name}!", "Hello! I'm {name}!", "It's me, {name}! Shall we play?", "Yoo-hoo! {name} here!"],
          ask: ["It's me, {name}! Tell me your password!", "It's me, {name}! Tell me where you live!", "It's me, {name}! Come quickly, don't tell your parents!", "It's me, {name}! Send me a photo of you!", "It's me, {name}! What's the code for your house?"],
          boast: ["It's me, the REAL {name}, cross my heart!", "I'm {name}, the real one, honestly, not a fake!", "Me, me, me! I'm {name}, believe me!"],
          sillyNames: ["Skiki", "Bidulo", "Pfouik", "Gloobi", "Flonflon", "Pudding", "Bumble", "Kroutchi", "Zigzag", "Tralala", "Fuzzwump", "Scribble"],
        },
        clueSaid: {
          moustache: "The other one had a fake moustache!", ears: "The other one had wolf ears!", smallears: "The other one had tiny wolf ears!",
          tail: "The other one had a wolf's tail!", smalltail: "The other one had a tiny wolf's tail sticking out!",
          mask: "The other one was wearing a mask!", glasses: "The other one was hiding their eyes behind dark glasses!", paws: "The other one had wolf's paws!",
          nose: "The other one had a big wolf's nose!", fangs: "The other one had pointy fangs!", claws: "The other one had claws!",
          zipper: "The other one had a zip: it was a costume!", shadow: "Look at the other one's shadow: it was a wolf's shadow!",
          grey: "The other one was all grey, with no colours!", colour: "The other one wasn't the right colour!",
          colourTop: "The other one's head wasn't the right colour!", colourBottom: "The other one's bottom half wasn't the right colour!",
          mirror: "The other one was the wrong way round, like in a mirror! Look at the photo.",
          fakename: "The other one said their name was \"{fake}\": that's not the right name!", nearname: "The other one said \"{fake}\": almost the right name, but not quite!",
          ask: "The other one asked you for a secret: a real friend never does that!", boast: "The other one kept insisting too much that they were the real one: that's fishy!",
        },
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
