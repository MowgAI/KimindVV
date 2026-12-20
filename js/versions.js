/* Versions de Kimind proposées dans le menu. Pour ajouter une variante : une entrée ici,
   son nom et sa description dans lang/fr.js et lang/en.js (versions), et ses règles
   dans js/kimind.js ou un fichier à elle. */
const VERSIONS = [
  {
    id: "initiale",
    newGame: level => Kimind.newGame(level),
  },
  {
    id: "kiminus",
    signs: "shown",
    newGame: level => Kimind.newSignedGame(level),
  },
  {
    id: "kimminmaxus",
    signs: "hidden",
    newGame: level => Kimind.newHiddenSignsGame(level),
  },
  {
    id: "kimind5",
    newGame: level => Kimind.newFiveGame(level),
  },
];

/* Les autres jeux de cartes (inspirés des modules de KartOOn) : chacun a son écran à lui.
   Leur nom et leur description sont dans lang/fr.js et lang/en.js (games). */
// Le personnage de chaque KiJeu sur ordinateur (personnage d'une carte, sans la carte ; choix de l'auteure).
const GAME_ART = { kimba: "green-9", kiplus: "blue-1", kijun: "yellow-6", kipharaon: "red-7", kidory: "blue-6",
  kibal: "yellow-5", kipotter: "green-7", kicompuzzle: "blue-2", kiduel: "red-10" };
// Kipuzzle a été retiré des KiJeux (l'auteure ne l'aimait pas) : BabyCyber prend sa place. Son code reste
// dans js/kipuzzle.js (non chargé) et ses parties passées restent dans les données et l'export.
const GAMES = [
  { id: "kimba", image: "assets/characters/archi.webp", screen: "kimba-screen", game: () => Kimba },
  { id: "kiplus", image: "assets/characters/lili.webp", screen: "kiplus-screen", game: () => Kiplus },
  { id: "kijun", image: "assets/characters/mary.webp", screen: "kijun-screen", game: () => KiJun },
  { id: "kipharaon", image: "assets/characters/fonzy.webp", screen: "kipharaon-screen", game: () => Kipharaon },
  { id: "kidory", image: "assets/characters/johnny.webp", screen: "kidory-screen", game: () => KiDory },
  { id: "kibal", image: "assets/characters/nath.webp", screen: "kibal-screen", game: () => Kibal },
  { id: "kipotter", image: "assets/characters/galadriel.webp", screen: "kipotter-screen", game: () => KiPotter },
  { id: "kicompuzzle", image: "assets/characters/ray.webp", screen: "kicompuzzle-screen", game: () => Kicompuzzle },
  { id: "kiduel", image: "assets/characters/poupetta.webp", screen: "kiduel-screen", game: () => Kiduel },
  // KiChevalier (jeu inventé par Malik) : rangé dans Amusement, pas dans les KiJeux (fun).
  { id: "kichevalier", image: "assets/kichevalier/chevalier.svg", screen: "kichevalier-screen", game: () => KiChevalier, fun: true },
];
