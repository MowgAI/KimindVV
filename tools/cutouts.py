"""Détoure les personnages des cartes pour BabyCyber : on garde le dessin (sans le cadre de la carte)
et on rend le fond blanc transparent, par remplissage depuis les bords (le blanc à l'intérieur du
personnage, comme les yeux, reste blanc). Résultat : assets/cutouts/<couleur>-<valeur>.webp.
Usage : python3 tools/cutouts.py   (depuis la racine du dépôt) ;
        python3 tools/cutouts.py assets/cards-nouveau assets/cutouts-nouveau   (le jeu de cartes « Nouveau »)."""
import sys
from collections import deque
from pathlib import Path
from PIL import Image

SRC, OUT = Path("assets/cards"), Path("assets/cutouts")
CROP = (0.14, 0.17, 0.86, 0.685)   # même recadrage que les ateliers (gauche, haut, droite, bas)
SCALE = 3                           # agrandi (les cartes font 145 × 220 ; une image plus grande est agrandie moins)
WHITE = 225                         # au-dessus : considéré comme du fond blanc


def cutout(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    box = tuple(round(v) for v in (CROP[0] * w, CROP[1] * h, CROP[2] * w, CROP[3] * h))
    im = im.crop(box)
    # On efface une fine bande au bord (des morceaux du cadre de la carte peuvent dépasser).
    px = im.load()
    W, H = im.size
    for x in range(W):
        for y in range(H):
            if x < 2 or y < 2 or x >= W - 2 or y >= H - 2:
                px[x, y] = (255, 255, 255)
    k = SCALE * 145 / w                 # même taille finale, quelle que soit la taille de l'image d'origine
    im = im.resize((round(W * k), round(H * k)), Image.LANCZOS).convert("RGBA")
    px = im.load()
    W, H = im.size
    light = lambda p: p[0] >= WHITE and p[1] >= WHITE and p[2] >= WHITE
    seen = bytearray(W * H)
    q = deque((x, y) for x in range(W) for y in (0, H - 1)) + deque((x, y) for y in range(H) for x in (0, W - 1))
    while q:
        x, y = q.popleft()
        i = y * W + x
        if seen[i] or not light(px[x, y]):
            continue
        seen[i] = 1
        px[x, y] = (255, 255, 255, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx]:
                q.append((nx, ny))
    # Bord doux : les pixels presque blancs qui touchent le fond deviennent à moitié transparents.
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            r, g, b, a = px[x, y]
            if a and min(r, g, b) > 200 and any(px[nx, ny][3] == 0 for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                px[x, y] = (r, g, b, 120)
    bbox = im.getchannel("A").getbbox()
    return im.crop(bbox) if bbox else im


if __name__ == "__main__":
    if len(sys.argv) == 3:
        SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
    OUT.mkdir(parents=True, exist_ok=True)
    for f in sorted(SRC.glob("*.webp")):
        cutout(f).save(OUT / f.name, "WEBP", quality=88, method=6)
        print(f.name)
