"""Turn the raw downloads and sources/plan.json into the files the map loads.
Usage: build_data.py RAW_DIR HEIGHTS.npz [OUT_DIR]

Every height carries its origin: osm (mapped), est (satellite estimate, 2023), none (no value, drawn at 4 m).
Every planned volume carries its kind: project (announced) or sample (drawn from the zone limits)."""
import json, math, sys, pathlib
import numpy as np, shapely
from shapely.geometry import shape, mapping, Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import affinity
from pyproj import Transformer

root = pathlib.Path(__file__).resolve().parent.parent
raw, npz = pathlib.Path(sys.argv[1]), np.load(sys.argv[2])
out = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else root / "data"
plan = json.load(open(root / "sources/plan.json"))
FLOOR = 3.6  # metres per storey where only a floor count is known
_f = Transformer.from_crs(4326, 32648, always_xy=True); _i = Transformer.from_crs(32648, 4326, always_xy=True)
def tr(t):
    def f(c): x, y = t.transform(c[:, 0], c[:, 1]); return np.column_stack([x, y])
    return lambda g: shapely.transform(g, f)
utm, ll = tr(_f), tr(_i)
load = lambda n: json.load(open(raw / f"{n}.geojson"))["features"]
name = lambda p: (p.get("names") or {}).get("primary")
polys = lambda g: [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon"]
AREA = utm(box(106.6955, 10.7575, 106.7460, 10.8035))
WIDE = utm(box(106.690, 10.745, 106.760, 10.810))  # metro lines run past the building area
def feat(g, simp=.4, **p):
    return {"type": "Feature", "properties": {k: v for k, v in p.items() if v is not None},
            "geometry": json.loads(json.dumps(mapping(shapely.set_precision(ll(g.simplify(simp)), 1e-6))))}
def save(n, fs):
    (out / f"{n}.json").write_text(json.dumps({"type": "FeatureCollection", "features": fs}, ensure_ascii=False, separators=(",", ":")))
    print(n, len(fs), (out / f"{n}.json").stat().st_size // 1024, "KB")

# ---------- water, parks, roads, rail
water = [utm(shape(f["geometry"])).buffer(0) for f in load("water") if f["geometry"]["type"].endswith("Polygon") and f["properties"]["class"] != "swimming_pool"]
water = unary_union(water); river = max(polys(water), key=lambda g: g.area)
save("water", [feat(g, 1) for g in polys(water.intersection(AREA)) if g.area > 200])
save("parks", [feat(g, 1, n=name(f["properties"])) for f in load("land_use") if f["properties"]["class"] in ("park", "garden", "grass", "recreation_ground", "pitch")
               for g in polys(utm(shape(f["geometry"])).buffer(0).intersection(AREA)) if g.area > 400])
W = {"motorway": 8, "trunk": 8, "primary": 7, "secondary": 7, "tertiary": 6, "residential": 5, "unclassified": 5, "living_street": 4, "unknown": 4}
rf, carve, rail, named = [], [], [], {}
for f in load("segment"):
    p = f["properties"]; g = utm(shape(f["geometry"])); g = g.intersection(WIDE if p["subtype"] == "rail" else AREA)
    if g.is_empty: continue
    if p["subtype"] == "road" and p["class"] in W:
        rank = 1 if W[p["class"]] >= 7 else 2 if p["class"] == "tertiary" else 3
        if name(p): named.setdefault((name(p), rank), []).append(g)
        rf.append(feat(g, .8, r=rank)); carve.append(g.buffer(W[p["class"]]))
    elif p["subtype"] == "rail":
        n = name(p) or ""
        k = "m2" if "Bến Thành - Thủ Thiêm" in n else "m1" if p["class"] == "subway" else None
        if k: rail.append(feat(g, 1, k=k))
# join the short map segments of each street so that its name has room to follow the line
nf = [feat(l, 1.5, r=r, n=n) for (n, r), gs in named.items() for m in [shapely.line_merge(unary_union(gs))]
      for l in getattr(m, "geoms", [m]) if l.geom_type == "LineString" and l.length > 40]
save("names", nf); save("roads", rf); save("rail", rail)
track = {k: unary_union([utm(shape(f["geometry"])) for f in rail if f["properties"]["k"] == k]) for k in ("m1", "m2")}
stops = []
for k, ss in plan["stations"].items():
    for i, s in enumerate(ss):  # stations are placed on their line
        if s["at"]:
            q = utm(Point(s["at"])); q = track[k].interpolate(track[k].project(q)); s["at"] = [round(c, 6) for c in ll(q).coords[0]]
            stops.append(feat(q, .1, l=k, i=i, n=s["name"]))
save("stations", stops); roads = unary_union(carve)

# ---------- plan zones, cut to the river bank, no overlaps
zones, used = {}, Polygon()
for z in plan["zones"]:
    g = utm(Polygon(z["outline"])).buffer(0).difference(river if z["id"] != "lake" else Polygon()).difference(used)
    g = max(polys(g), key=lambda q: q.area); used = used.union(g); zones[z["id"]] = g
info = {z["id"]: z for z in plan["zones"]}
save("zones", [feat(g, 1, id=k, **{a: info[k][a] for a in ("name_en", "name_vi", "residents", "workers", "far", "max_floors")}) for k, g in zones.items()])
print("traced zones", round(used.area / 1e4), "ha of", plan["plan"]["area_ha"])

# ---------- today's buildings
a, x0, y1 = npz["a"], float(npz["x0"]), float(npz["y1"])
def estimate(g):
    bx = g.bounds; c0, c1 = int((bx[0] - x0) * 2), int((bx[2] - x0) * 2) + 1; r0, r1 = int((y1 - bx[3]) * 2), int((y1 - bx[1]) * 2) + 1
    if c0 < 0 or r0 < 0 or c1 > a.shape[2] or r1 > a.shape[1]: return None
    X, Y = np.meshgrid(x0 + (np.arange(c0, c1) + .5) / 2, y1 - (np.arange(r0, r1) + .5) / 2)
    m = shapely.contains_xy(g, X, Y) & (a[2, r0:r1, c0:c1] > .4)
    return float(np.percentile(a[1, r0:r1, c0:c1][m], 80)) if m.sum() >= 12 else None
today = []
for f in load("building"):
    p, g = f["properties"], utm(shape(f["geometry"])).buffer(0)
    if not AREA.contains(g.centroid) or p.get("is_underground"): continue
    inside = used.contains(g.centroid)
    if g.area < (20 if inside else 60): continue
    h, s, fl = p.get("height"), "osm", p.get("num_floors")
    if not h and fl: h = fl * FLOOR
    if not h: h, s = estimate(g), "est"
    if not h or h < 2: h, s = 4, "none"
    today.append(dict(g=g, h=round(min(h, 480), 1), s=s, n=name(p), f=fl, inside=inside))
marks = json.load(open(root / "sources/landmarks.json"))
alltree = shapely.STRtree([b["g"] for b in today])
for m in marks:  # tie each landmark to its building so that it stands out, and use published heights where the map has none
    if m.pop("building", None):
        b = today[alltree.nearest(utm(Point(m["at"])))]
        if b["g"].distance(utm(Point(m["at"]))) > 15: print("no building for", m["id"]); continue
        b["l"] = m["id"]
        if "height" in m: b["h"], b["s"], b["f"] = m["height"], "pub", m["floors"]
save("landmarks", [feat(utm(Point(m["at"])), .1, **{k: v for k, v in m.items() if k in ("id", "icon", "rank", "name_en", "name_vi")}) for m in marks])
(out / "hospitals.json").write_text(json.dumps({"type": "FeatureCollection", "features": [{"type": "Feature", "properties": {k: v for k, v in h.items() if k != "at"}, "geometry": {"type": "Point", "coordinates": h["at"]}} for h in json.load(open(root / "sources/hospitals.json"))]}, ensure_ascii=False, separators=(",", ":")))
ext = [b for b in today if b["inside"]]
tree = shapely.STRtree([b["g"] for b in ext])

# ---------- tomorrow: announced projects, then sample volumes on empty blocks
future, sites, open_space = [], [], []
P = {p["id"]: p for p in plan["projects"]}
at = lambda p: utm(Point(p["at"]))
lakearea = zones["lake"]
def block_at(blocks, pt): return next((b for b in blocks if b[1].contains(pt)), None)
blocks = []
for k, z in zones.items():
    if k in ("8", "lake"): continue
    for g in polys(z.difference(roads).difference(water).buffer(-3).buffer(3)):
        if g.area > 2500: blocks.append((k, g))
keep = [utm(Point(c)) for c in plan["keep_open"]]
def ybox(g, lo, hi):  # slice a block between two shares of its north-south extent
    b = g.bounds; h = b[3] - b[1]; return g.intersection(box(b[0], b[1] + h * lo, b[2], b[1] + h * hi))
b19 = block_at(blocks, at(P["lotte"]))[1]; b21 = block_at(blocks, utm(Point(106.71153, 10.77299)))[1]; b22 = block_at(blocks, utm(Point(106.70972, 10.77264)))[1]
sq = ybox(b19, .5, 1); y0s, y1s = sq.bounds[1], sq.bounds[3]
strip = box(b22.bounds[0], y0s + 50, b19.bounds[2], y1s - 25)
for g in (sq, b21.intersection(strip), b22.intersection(strip)):
    for q in polys(g): open_space.append(feat(q, 1, k="square", id="square"))
lotte = ybox(b19, 0, .48); sites.append(lotte)
lake = lakearea.buffer(-25); c = utm(Point(106.7203, 10.7748)); lo, hi = 0, 1
for _ in range(30):  # shrink the site outline around its centre to the published 12 ha
    m = (lo + hi) / 2; t = affinity.scale(lakearea, m, m, origin=c).intersection(lake); lo, hi = (m, hi) if t.area < 120000 else (lo, m)
lakeg = max(polys(t.buffer(-20).buffer(40).buffer(-20)), key=lambda q: q.area)
open_space += [feat(lakearea.difference(roads), 1, k="park", due=2027), feat(zones["8"], 1, k="wetland"), feat(lakeg, 2, k="lake", due=2027)]
for c in keep:
    b = block_at(blocks, c)
    if b and not b[1].equals(b21): open_space.append(feat(b[1], 1, k="park"))
def slab(pt, w, d, deg): return affinity.translate(affinity.rotate(box(-w / 2, -d / 2, w / 2, d / 2), deg), pt.x, pt.y)
def add(g, h, base=0, **p): future.append(feat(g, .2, h=round(h, 1), b=round(base, 1) or None, **p))
for p in plan["projects"]:
    if "box" in p:
        g = slab(at(p), *p["box"]); H = p.get("height") or p["floors"] * FLOOR
        if p["id"] == "ifc99":
            for i, s in enumerate((1, .88, .74, .56)): add(affinity.scale(g, s, s), H * (.35, .65, .88, 1)[i], H * (0, .35, .65, .88)[i], k="project", id=p["id"])
        else: add(g, H, k="project", id=p["id"])
        sites.append(g.buffer(12))
def cells(g):
    """Cut a very large empty block into roughly 110 m plots so that one sample base does not cover hectares."""
    if g.area < 22000: return [g]
    r = g.minimum_rotated_rectangle; cs = list(r.exterior.coords); ang = math.degrees(math.atan2(cs[1][1] - cs[0][1], cs[1][0] - cs[0][0]))
    q = affinity.rotate(g, -ang, origin=r.centroid); b = q.bounds; nx, ny = max(1, round((b[2] - b[0]) / 110)), max(1, round((b[3] - b[1]) / 110)); w, h = (b[2] - b[0]) / nx, (b[3] - b[1]) / ny
    cut = [q.intersection(box(b[0] + i * w + 5, b[1] + j * h + 5, b[0] + (i + 1) * w - 5, b[1] + (j + 1) * h - 5)) for i in range(nx) for j in range(ny)]
    return [affinity.rotate(o, ang, origin=r.centroid) for c in cut for o in polys(c) if o.area > 3500]
def volumes(g, far, cap, target=.72, **p):
    """A four-storey base plus as few towers as the zone cap allows, sized to the zone's average floor-area ratio."""
    base = g.buffer(-7); base = max(polys(base), key=lambda q: q.area, default=None)
    if base is None or base.area < 700: return
    gfa = far * g.area; low = min(4, gfa / (base.area * .8)); base = affinity.scale(base, .9, .9)
    add(base, low * FLOOR, **p); rest = gfa - low * base.area
    if rest < 1500 or cap <= 6: return
    fp = 1150; n = max(1, math.ceil(rest / (fp * cap * target))); floors = min(cap, 4 + rest / (n * fp))
    r = g.minimum_rotated_rectangle; cs = list(r.exterior.coords); e = [(math.dist(cs[i], cs[i + 1]), i) for i in (0, 1)]; L, i = max(e); S = min(e)[0]
    ang = math.degrees(math.atan2(cs[i + 1][1] - cs[i][1], cs[i + 1][0] - cs[i][0])); cx, cy = r.centroid.x, r.centroid.y
    rows = 1 if S < 95 or n < 3 else max(1, min(round(S / 75), round(math.sqrt(n * S / L)))); cols = math.ceil(n / rows); put = 0; ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    for a_ in range(rows):
        for b_ in range(cols):
            if put == n: break
            u, v = ((b_ + .5) / cols - .5) * L * .86, ((a_ + .5) / rows - .5) * S * .86
            t = slab(Point(cx + u * ux - v * uy, cy + u * uy + v * ux), 36, 32, ang).intersection(base)
            if t.area > 600: add(t, floors * FLOOR, low * FLOOR, **p)
            put += 1
for c in cells(lotte): volumes(c, info["2a"]["far"], info["2a"]["max_floors"], k="sample", z="2a", id="lotte")
blk12 = block_at(blocks, at(P["lot112"]))[1]; volumes(blk12, 3.5, 20, 1, k="project", id="lot112"); sites.append(blk12)
filled = 0
for k, g in blocks:
    if any(g.contains(c) for c in keep) or g is b19 or g is blk12: continue
    if k in ("2b",) and g.contains(at(P["empire88"])): continue
    if g.contains(at(P["ifc99"])): sites.append(g); continue
    if g.area < 4000 or g.area > 80000 or 4 * math.pi * g.area / g.length ** 2 < .32: continue
    cover = sum(ext[i]["g"].intersection(g).area for i in tree.query(g, "intersects")) / g.area
    if cover > .08: continue  # already built or lived in: leave as it is today
    for c in cells(g): volumes(c, info[k]["far"], 50 if k == "2b" else info[k]["max_floors"], k="sample", z=k)  # 86 floors is for the tower only
    sites.append(g); filled += 1
print("sample blocks", filled)
gone = unary_union(sites + [shapely.union_all([utm(shape(f["geometry"])) for f in open_space if f["properties"]["k"] in ("square", "lake")])])
shapely.prepare(gone)
save("buildings", [feat(b["g"], .3, h=b["h"], s=b["s"], l=b.get("l"), n=b["n"], f=b["f"], t=1 if b["inside"] else None, x=1 if b["inside"] and gone.contains(b["g"].centroid) else None) for b in today])
save("future", future); save("open", open_space)

# ---------- numbers for the today-versus-planned panel, inside the traced zones only
def tally(items):  # items are (height or None, floor area in m2)
    hs = [h for h, _ in items if h]; return {"n": len(items), "nh": len(hs), "hsum": round(sum(hs), 1), "floor": round(sum(a for _, a in items))}
def today_item(b): return (None if b["s"] == "none" else b["h"], b["g"].area * (b["f"] or (1 if b["s"] == "none" else max(1, round(b["h"] / FLOOR)))))
def planned_items(fs):
    """One item per building: each tower counts once, and a base without towers counts as one building."""
    groups, res = [], []
    for f in fs:
        p, g = f["properties"], utm(shape(f["geometry"]))
        if not p.get("b"): groups.append([])
        groups[-1].append((p["h"], p.get("b", 0), g))
    for gr in groups:
        area = sum(g.area * (h - b) / FLOOR for h, b, g in gr); tops = [h for h, b, _ in gr if b]
        if len(tops) > 1 and all(gr[i][1] == gr[i - 1][0] for i in range(1, len(gr))): tops = [max(tops)]  # a stepped single tower
        tops = tops or [gr[0][0]]; res += [(h, area / len(tops)) for h in tops]
    return res
ground = lambda n, ok: unary_union([shapely.make_valid(utm(shape(f["geometry"]))) for f in load(n) if f["geometry"]["type"].endswith("Polygon") and f["properties"][ok[0]] in ok[1]])
built = unary_union([b["g"] for b in ext])
green = unary_union([ground("land", ("subtype", ("forest", "shrub", "wetland"))), ground("land_use", ("class", ("park", "garden", "grass", "recreation_ground", "pitch")))]).intersection(used)
kind = lambda *ks: [(f["properties"].get("due") or (int(P["square"]["date"][:4]) if f["properties"]["k"] == "square" else 9999), f["properties"]["k"], utm(shape(f["geometry"]))) for f in open_space if f["properties"]["k"] in ks]
def land(year):  # hectares of green and water once everything due by that year is done
    due = lambda *ks: unary_union([g for y, _, g in kind(*ks) if y <= year]); lake_ = due("lake"); wet = water.intersection(used).union(lake_)
    g = green if year < 9999 else green.difference(unary_union(sites))
    g = g.union(due("park", "wetland")).difference(unary_union([wet, due("square"), roads, built if year < 9999 else unary_union([b["g"] for b in ext if not gone.contains(b["g"].centroid)])]))
    if year: g = g.difference(unary_union([utm(shape(f["geometry"])) for f in future if f["properties"].get("id") in ("admin", "theatre")]))
    return {"from": year, "green": round(g.intersection(used).area / 1e4, 1), "water": round(wet.intersection(used).area / 1e4, 1)}
proj = {i: planned_items([f for f in future if f["properties"].get("id") == i]) for i in {f["properties"].get("id") for f in future} - {None}}
stats = {"today": tally([today_item(b) for b in ext]), "gone": tally([today_item(b) for b in ext if gone.contains(b["g"].centroid)]), "projects": {i: tally(v) for i, v in sorted(proj.items())},
         "sample": tally(planned_items([f for f in future if not f["properties"].get("id")])), "land": [land(y) for y in sorted({0, *(y for y, _, _ in kind("park", "wetland", "square", "lake"))})]}
(out / "stats.json").write_text(json.dumps(stats, separators=(",", ":"))); print("stats", stats)
lines = [feat(utm(LineString(p["line"])), .1, k="bridge", id=p["id"], s=p["status"]) for p in plan["projects"] if "line" in p]
lines += [feat(LineString(utm(Point(p["at"])).buffer(p["circle"], 48).exterior.coords), .5, k="limit", id=p["id"]) for p in plan["projects"] if "circle" in p]
save("lines", lines)
(out / "plan.json").write_text(json.dumps({"checked": plan["checked"], "plan": plan["plan"], "stations": plan["stations"], "lots": json.load(open(root / "sources/lots.json")), "landmarks": [{k: v for k, v in m.items() if k not in ("icon", "rank", "height", "floors")} for m in marks],
    "projects": [{k: v for k, v in p.items() if k not in ("line", "box", "circle", "kind")} for p in plan["projects"]]}, ensure_ascii=False, separators=(",", ":")))
import collections; c = collections.Counter(b["s"] for b in ext); print("heights inside:", dict(c), "all:", dict(collections.Counter(b["s"] for b in today)))
