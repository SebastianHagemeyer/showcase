"""Data for glyphs/ (The Glyph Atlas): every shape searched for in the prime projections, how often it turns up
perfect (shape exact and a clean one-square border all round), and where.

Sources (the same searches the other pages use):
  pinwheel/shapes.js, vertebra/data.js                      (already on the site)
  glyph_search/results/lettersall_0-10M  s5.npy             56 letters, both colour ways, to ring 10,000,000
  glyph_search/results/words_0-10M       word.npy           ISIS and RA in several fonts
  glyph_search/results/bigwords_0-10M    word.npy           SISI and AI
  glyph_search/results/smallhearts_0-1M  hearts.npy         small hearts; big hearts: none within 3 to 10,000,000
  glyph_search/results/gpu_0-10M         chess.npy          chessboards (no border needed)
Every shape's first copy is rebuilt square by square with the divisor test before it is written.

  python tools/glyphatlas.py [glyph_search folder]
"""
import ast, json, math, os, sys
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "glyphs", "data.js")
CAP = 100                      # copies stored per shape (all of them when fewer), spread evenly by ring
ev = lambda v: ast.literal_eval(v) if isinstance(v, str) else v

def jsload(path):
    s = open(os.path.join(ROOT, path), encoding="utf-8").read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])

def divs(m):
    out, i = [], 1
    while i * i <= m:
        if m % i == 0: out += [i] if i * i == m else [i, m // i]
        i += 1
    return out
def green(n, k):
    if k >= n - 1 or k < 1: return False
    A = [a for a in divs(n) if 1 < a < n]; C = divs(k)
    return any(c < a and c * n > a * k for a in A for c in C)
def perfect(T, C, rows, ink):
    h, w = len(rows), len(rows[0])
    for i in range(-1, h + 1):
        for j in range(-1, w + 1):
            inside = 0 <= i < h and 0 <= j < w
            want_ink = inside and rows[i][j] == "1"
            if green(T + i, C + j) != (want_ink == bool(ink)): return False
    return True

E = []
def add(group, name, rows, ink, upto, tl, n=None, exact=None, page=None, note=None, wall=None, check=True, key=None):
    """tl: shape top-left corners [(ring, square)], sorted by ring."""
    tl = [(int(a), int(b)) for a, b in tl]
    n = len(tl) if n is None else n
    h, w = len(rows), len(rows[0])
    if tl and check and ink in (0, 1):
        assert perfect(tl[0][0], tl[0][1], rows, ink), (name, tl[0])
    sel = tl if len(tl) <= CAP else [tl[i] for i in np.linspace(0, len(tl) - 1, CAP).astype(int)]
    cen = [(t + (h - 1) // 2, c + (w - 1) // 2) for t, c in sel]
    ang = [math.degrees(math.atan(t / c)) for t, c in cen]
    allang = [math.degrees(math.atan((t + (h - 1) // 2) / (c + (w - 1) // 2))) for t, c in tl]
    e = dict(id=key or f"{group}:{name}:{ink}", g=group, name=name, rows=rows, ink=ink, upto=upto, n=int(n),
             pts=[v for p in cen for v in p])
    if allang: e["lo"], e["hi"] = round(min(allang), 3), round(max(allang), 3)
    if exact is not None: e["ex"] = int(exact)
    if page: e["page"] = page
    if note: e["note"] = note
    if wall: e["wall"] = wall
    E.append(e)

def bits(r): return r.replace("X", "1").replace(".", "0")
def srt(X): X = np.asarray(X, dtype=np.int64).reshape(-1, 2); return X[np.lexsort((X[:, 1], X[:, 0]))].tolist()

# ---- painted glyphs, 7 by 7 glyphs and the pinwheel (pinwheel/shapes.js, to ring 5,800,000) ----
SH = jsload("pinwheel/shapes.js")
for w in SH["shapes"]:
    off = w["off"]; pts = w["pts"] if isinstance(w["pts"], list) else json.loads(w["pts"])
    tl = srt([(t + off - (len(w["rows"]) - 1) // 2, c + off - (len(w["rows"][0]) - 1) // 2) for t, c in pts])
    grp = {"5x5": "Painted glyphs", "7x7": "Big glyphs", "pinwheel": "Pinwheel"}[w["kind"]]
    nm = (f"pinwheel, {w['glyph']}" if w["kind"] == "pinwheel" else f"glyph {w['glyph']}")
    add(grp, nm, w["rows"], w["ink"], SH["upto"], tl, n=w["n"], page="../pinwheel/", wall=w.get("wall"),
        note=None if w["n"] <= len(pts) else f"{len(pts)} of the {w['n']:,} copies are stored here, spread along the search.")

# ---- the vertebra (vertebra/data.js) ----
VB = jsload("vertebra/data.js")
vrows = ["".join("1" if green(264 + i, 140 + j) else "0" for j in range(9)) for i in range(5)]
add("Vertebra", "vertebra", vrows, 1, VB["pupto"], srt([(t + 1, x + 1) for t, x in VB["exact"]]), n=len(VB["exact"]),
    page="../vertebra/", note=f"{VB['nexact']} perfect copies to ring {VB['upto']:,}; the {len(VB['exact'])} to ring {VB['pupto']:,} are shown. Framed by two prime rings and two prime squares.")

# ---- letters: 56 shapes, both colour ways, to ring 10,000,000 ----
LJ = json.load(open(os.path.join(SRC, "scripts", "lettersall.json")))
LM = json.load(open(os.path.join(SRC, "results", "lettersall_0-10M", "meta.json")))
S5 = np.load(os.path.join(SRC, "results", "lettersall_0-10M", "s5.npy"))
meta5 = ev(LM["meta5"])
P = S5[(S5[:, 3] == 0) & (S5[:, 4] == 24)]
def lname(ch):
    base = ch.rstrip("2")
    kind = "capital" if base.isupper() else "small"
    return f"{base} ({kind}, second style)" if ch.endswith("2") else f"{base} ({kind})"
for i, (_, ch, way) in enumerate(meta5):
    ink = 1 if way.startswith("green") else 0
    X = P[P[:, 0] == i][:, 1:3]
    add("Letters", lname(ch), LJ[ch]["rows"], ink, int(LM["upto"]), srt(X), page="../alphabet/", key=f"L:{ch}:{ink}")

# ---- words (ISIS, RA) and SISI / AI ----
WL = {"IsIs": "ISIS, straight I, wide square S", "ISIS": "ISIS, straight I, wide round S", "Is3Is3": "ISIS, straight I, narrow S",
      "isis": "ISIS, dotted i, wide square S", "iSiS": "ISIS, dotted i, wide round S", "is3is3": "ISIS, dotted i, narrow S",
      "I4SrI4Sr": "ISIS, 4 tall, straight I, round S", "I4SbI4Sb": "ISIS, 4 tall, straight I, square S",
      "i4Sri4Sr": "ISIS, 4 tall, dotted i, round S", "i4Sbi4Sb": "ISIS, 4 tall, dotted i, square S",
      "RA": "RA, pointed A", "RA sq": "RA, flat-topped A", "Ra": "Ra, small a", "Ra b": "Ra, small a, second style",
      "RA4": "RA, 4 tall, pointed A", "RA4 sq": "RA, 4 tall, flat-topped A"}
def wname(k):
    if k in WL: return WL[k]
    parts = k.replace("(drawing)", "").split()
    word, h = parts[0], parts[1][1:]
    rest = " ".join(parts[2:])
    letter = rest[0] if rest else ""
    width = rest[1:].split()[0] if rest else ""
    extra = []
    if "round" in rest: extra.append("round S")
    if "pointed" in rest: extra.append("pointed A")
    s = f"{word}, {h} tall, {width}-wide {letter}" + ("".join(", " + x for x in extra))
    return s + (", your drawing" if "drawing" in k else "")
for folder, grp in (("words_0-10M", "Words"), ("bigwords_0-10M", "Words")):
    M = json.load(open(os.path.join(SRC, "results", folder, "meta.json")))
    W = np.load(os.path.join(SRC, "results", folder, "word.npy"))
    shapes = ev(M["shapes"]); names = ev(M["names"]); tht = ev(M["tht"])
    for t, nm in enumerate(names):
        key = nm.rsplit(" green on orange", 1)[0].rsplit(" orange on green", 1)[0]
        ink = 1 if nm.endswith("green on orange") else 0
        R = W[W[:, 0] == t]
        ex = R[R[:, 3] == 0]; pf = ex[ex[:, 4] == ex[:, 5]]
        add(grp, wname(key), shapes[key], ink, int(M["upto"]), srt(pf[:, 1:3]), exact=len(ex) if tht[key] >= 99 else None, page="../letters/",
            key=f"W:{key}:{ink}")

# ---- hearts ----
HS = {"H5": [".X.X.", "XXXXX", "XXXXX", ".XXX.", "..X.."], "H54": [".X.X.", "XXXXX", ".XXX.", "..X.."],
      "H7": [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."]}
HN = {"H5": "small heart, 5 by 5", "H54": "small heart, 5 wide, 4 tall", "H7": "heart, 7 wide, 6 tall"}
M = json.load(open(os.path.join(SRC, "results", "smallhearts_0-1M", "meta.json")))
Hr = np.load(os.path.join(SRC, "results", "smallhearts_0-1M", "hearts.npy"))
for t, nm in enumerate(ev(M["names"])):
    key = nm.split()[0]; ink = 1 if "green on orange" in nm else 0
    R = Hr[Hr[:, 0] == t]; ex = R[R[:, 3] == 0]; pf = ex[ex[:, 4] == ex[:, 5]]
    add("Hearts", HN[key], [bits(r) for r in HS[key]], ink, int(M["upto"]), srt(pf[:, 1:3]), exact=len(ex), key=f"H:{key}:{ink}")
A9 = [".X.....X.", "XXX...XXX", "XXXX.XXXX", "XXXXXXXXX", "XXXXXXXXX", ".XXXXXXX.", "..XXXXX..", "...XXX...", "....X...."]
for key, rows, nm in (("A", A9, "big heart, 9 by 9"), ("B", A9[:4] + A9[5:], "big heart, 9 wide, 8 tall")):
    for ink in (1, 0):
        add("Hearts", nm, [bits(r) for r in rows], ink, 10000000, [], exact=0, key=f"H:{key}:{ink}",
            note="Nothing came within 3 squares of this heart, with or without a border.")

# ---- chessboards (largest perfect checkerboard, no border needed; to ring 5,800,000) ----
CH = np.load(os.path.join(SRC, "results", "gpu_0-10M", "chess.npy"))
def board(side, block, phase):
    return ["".join("1" if ((i // block + j // block + phase) % 2 == 0) else "0" for j in range(side)) for i in range(side)]
for side in (5, 6, 7):                      # single squares: any start makes a real board
    R = CH[(CH[:, 0] == 0) & (CH[:, 4] >= side)]
    add("Chessboards", f"chessboard of single squares, {side} across", board(side, 1, 0), 2, 5800000,
        srt(R[:, 2:4]), check=False, key=f"C:1:{side}",
        note="A chessboard needs no border: this counts every place a perfect board at least this size starts.")
# 2 by 2 blocks: only whole blocks make a real board, so the board must start on a block corner and be an even
# number of squares across (the search measured boards in single squares, from any start, up to 16 across)
oi, oj = (CH[:, 0] - 1) >> 1, (CH[:, 0] - 1) & 1
corner = (CH[:, 0] > 0) & ((CH[:, 2] + oi) % 2 == 0) & ((CH[:, 3] + oj) % 2 == 0)
for blocks in (3, 4):
    R = CH[corner & (CH[:, 4] >= 2 * blocks)]
    add("Chessboards", f"chessboard of 2 by 2 blocks, {blocks} blocks across", board(2 * blocks, 2, 0), 2, 5800000,
        srt(R[:, 2:4]), check=False, key=f"C:2:{2 * blocks}",
        note=f"Whole 2 by 2 blocks only, {2 * blocks} squares across, starting on a block corner. A chessboard needs no border.")

E.sort(key=lambda e: (e["g"], e["name"], -e["ink"]))
groups = ["Letters", "Words", "Painted glyphs", "Big glyphs", "Pinwheel", "Vertebra", "Hearts", "Chessboards"]
out = dict(groups=groups, cap=CAP, entries=E)
with open(OUT, "w", encoding="utf-8") as f:
    f.write("// Made by tools/glyphatlas.py from the GPU searches. Do not edit.\nconst GA=")
    json.dump(out, f, separators=(",", ":"))
    f.write(";\n")
found = sum(1 for e in E if e["n"])
print(f"{len(E)} shapes, {found} found perfect, {len(E) - found} never; {os.path.getsize(OUT) / 1e3:.0f} kB")
for g in groups:
    L = [e for e in E if e["g"] == g]; print(f"  {g}: {len(L)} shapes, {sum(1 for e in L if e['n'])} found, {sum(e['n'] for e in L):,} copies")
