"""Make data/schools.json: one point per school, from Overture Maps (mostly OpenStreetMap outlines).
Usage: build_schools.py RAW_DIR [OUT_DIR]     (RAW_DIR holds land_use, building and place.geojson from fetch_overture.py)

Outlined school grounds and school buildings are taken automatically. Business listings are noisy (tutoring centres,
moved schools, wrong pins), so only those named in sources/schools.json are added."""
import json, math, pathlib, re, sys, unicodedata
from shapely.geometry import shape

root = pathlib.Path(__file__).resolve().parent.parent; raw = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / "data"
S = json.load(open(root / "sources/schools.json")); W, E_, S_, N = 106.6952, 106.7466, 10.7569, 10.8043  # where the map has buildings
def fold(s):
    s = unicodedata.normalize("NFD", s.lower()).replace("đ", "d")
    return " ".join(re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if not unicodedata.combining(c))).split())
LEVEL = [("pre", r"Mầm non", "Mầm non", "Preschool"), ("pri", r"Tiểu học", "Tiểu học", "Primary School"), ("sec", r"Trung học cơ sở|THCS", "THCS", "Secondary School"), ("high", r"Trung học phổ thông|THPT", "THPT", "High School")]
def title(name):  # (English, Vietnamese, level), or None for something that is not a school
    if name in S["rename"]: return S["rename"][name]
    for level, pat, vi, en in LEVEL:
        m = re.match(rf"Trường ({pat}) (.+)$", name, re.I)
        if m: rest = re.sub(r" (TP\.HCM|- Bình Thạnh)$", "", m[2]); rest_en = rest.replace("(điểm 2)", "(campus 2)"); return [f"{en} {rest_en}" if rest[0].isdigit() else f"{rest_en} {en}", f"{vi} {rest}", level]
dist = lambda a, b: math.hypot((a[0] - b[0]) * 109400, (a[1] - b[1]) * 110600)
feats = lambda n: json.load(open(raw / f"{n}.geojson"))["features"]
name = lambda f: (f["properties"].get("names") or {}).get("primary")
rows, skipped = [], []
def add(t, at, kind):
    if not (W < at[0] < E_ and S_ < at[1] < N): return
    if any(fold(r["name_vi"]) == fold(t[1]) and dist(r["at"], at) < 250 for r in rows): return
    rows.append({"name_en": t[0], "name_vi": t[1], "level": t[2], "src": kind, "at": at})
for layer in ("land_use", "building"):
    for f in feats(layer):
        n = name(f)
        if f["properties"].get("subtype") != "education" or not n or n in S["drop"]: continue
        c = shape(f["geometry"]).representative_point(); at = [round(c.x, 6), round(c.y, 6)]
        if any(n == d[0] and dist(at, d[1:]) < 100 for d in S["drop_near"]): continue
        t = title(n); add(t, at, "outline") if t else skipped.append(n)
places = {}
for f in feats("place"):
    n = name(f); c = f["properties"]["confidence"]
    if n and (n not in places or c > places[n]["properties"]["confidence"]): places[n] = f
for l in S["listings"]:
    key, t = (l, title(l)) if isinstance(l, str) else (l[0], l[1:])
    add(t, [round(v, 6) for v in places[key]["geometry"]["coordinates"]], "listing")
lots = {l["code"]: l for l in json.load(open(root / "sources/lots.json"))}
for p in S["planned"]: rows.append({"name_en": p["name_en"], "name_vi": p["name_vi"], "level": "plan", "src": "plan", "at": lots[p["lot"]]["at"]})
rows.sort(key=lambda r: (fold(r["name_vi"]), r["at"])); seen = {}
for r in rows:
    i = "s-" + fold(r["name_en"]).replace(" ", "-"); seen[i] = seen.get(i, 0) + 1; r["id"] = i + (f"-{seen[i]}" if seen[i] > 1 else "")
fc = {"type": "FeatureCollection", "features": [{"type": "Feature", "properties": {k: r[k] for k in ("id", "name_en", "name_vi", "level", "src")}, "geometry": {"type": "Point", "coordinates": r["at"]}} for r in rows]}
(out / "schools.json").write_text(json.dumps(fc, ensure_ascii=False, separators=(",", ":")))
print(len(rows), "schools; not used:", skipped)
for i, a in enumerate(rows):
    for b in rows[:i]:
        if dist(a["at"], b["at"]) < 60: print("close:", a["name_vi"], "/", b["name_vi"], round(dist(a["at"], b["at"])), "m")
