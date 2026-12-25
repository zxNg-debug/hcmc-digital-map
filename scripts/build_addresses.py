"""Make data/addresses.json, the house numbers that search can find, from the addresses of Overture places.
Usage: build_addresses.py RAW_DIR [OUT_DIR]

No open house-number register exists for the city, so this uses the address and map pin of listed businesses.
A number is kept only if a street with that name runs near the pin and the number fits its neighbours on that street."""
import collections, json, pathlib, re, statistics, sys, unicodedata
import shapely
from shapely.geometry import shape, Point, box
from shapely.ops import unary_union
from pyproj import Transformer

raw = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path(__file__).resolve().parent.parent / "data"
to = Transformer.from_crs(4326, 32648, always_xy=True).transform
load = lambda n: json.load(open(raw / f"{n}.geojson"))["features"]
def fold(s):
    s = unicodedata.normalize("NFD", s.lower()).replace("đ", "d")
    return " ".join(re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if not unicodedata.combining(c))).split())
def key(s):  # "Đường số 12", "Đ. 12" and "Street 12" are the same street
    s = re.sub(r"^((duong|d|dg|pho|so|street|st) )+(?=.)", "", fold(s)); return re.sub(r"(?<=.) (street|st|road|rd)$", "", s)

area = box(106.6955, 10.7575, 106.7460, 10.8035); streets, names = collections.defaultdict(list), {}
for f in load("segment"):
    p = f["properties"]; n = (p.get("names") or {}).get("primary")
    if p["subtype"] == "road" and n:
        streets[key(n)].append(shapely.transform(shape(f["geometry"]), lambda c: shapely.get_coordinates(shapely.points(*to(c[:, 0], c[:, 1])))))
        names.setdefault(key(n), collections.Counter())[n] += 1
streets = {k: unary_union(v) for k, v in streets.items()}
NUM = r"\d+[a-z]{0,2}(?:\s?[/-]\s?\d+[a-z]{0,2})*"
rows, seen = [], collections.Counter()
for f in load("place"):
    x, y = f["geometry"]["coordinates"]; a = ((f["properties"].get("addresses") or [{}])[0].get("freeform") or "")
    if not area.contains(Point(x, y)): continue
    for part in [a.split(",")[0], *a.split(",")[1:3]]:
        m = re.match(rf"\s*(?:số\s*)?({NUM})[\s.]+(.+)", part, re.I)
        if not m and len(a.split(",")) > 1 and re.fullmatch(rf"\s*(?:số\s*)?({NUM})\s*", part, re.I): m = re.match(rf"\s*(?:số\s*)?({NUM})[\s,.]+([^,]+)", a, re.I)
        if m and key(m[2]) in streets: rows.append((key(m[2]), re.sub(r"\s", "", m[1]).upper().lstrip("0") or "0", x, y)); break
for r in set(rows): seen[r[2:]] += 1
groups = collections.defaultdict(list)
for k, n, x, y in rows:
    p = Point(*to(x, y))
    if seen[(x, y)] <= 3 and p.distance(streets[k]) < (250 if "/" in n else 120): groups[k, n].append((p.x, p.y, x, y))  # a pin shared by many addresses is a default position
found, dropped = collections.defaultdict(list), 0
for (k, n), ps in groups.items():
    best = max(ps, key=lambda a: sum((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 < 10000 for b in ps)); near = [b for b in ps if (best[0] - b[0]) ** 2 + (best[1] - b[1]) ** 2 < 10000]
    if len(near) * 2 <= len(ps) and len(ps) > 1: dropped += 1; continue  # the listings disagree
    med = [statistics.median(c) for c in zip(*near)]; found[k].append((int(re.match(r"\d+", n)[0]), n, *med, len(near)))
data = {}
for k, v in found.items():
    keep = []
    for h in v:
        others = sorted((o for o in v if o is not h), key=lambda o: abs(o[0] - h[0]))[:7]
        if len(others) >= 3 and h[6] < 3 and statistics.median(((o[2] - h[2]) ** 2 + (o[3] - h[3]) ** 2) ** .5 for o in others) > 250: dropped += 1; continue
        if len(others) < 3 and h[6] < 2: dropped += 1; continue  # nothing to check it against
        keep.append(h)
    if keep: data[names[k].most_common(1)[0][0]] = [[h[1], round(h[4], 5), round(h[5], 5)] for h in sorted(keep)]
(out / "addresses.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
print("parsed", len(rows), "numbers", sum(map(len, data.values())), "streets", len(data), "dropped", dropped, (out / "addresses.json").stat().st_size // 1024, "KB")
