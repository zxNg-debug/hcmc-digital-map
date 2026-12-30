"""Turn the raw downloads and the plans in sources/areas into the files the map loads.
Usage: build_data.py RAW_DIR [OUT_DIR]     (RAW_DIR holds one folder per area of sources/areas.json, see README)

Buildings, streets, water and parks of all areas become vector tiles. Plans, projects and numbers are made area by area.
Every height carries its origin: osm (mapped), est (satellite estimate, 2023), none (no value, drawn at 4 m).
Every planned volume carries its kind: project (announced) or sample (drawn from the zone limits)."""
import collections, json, math, sys, pathlib
import numpy as np, shapely
from shapely.geometry import shape, mapping, Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import affinity
from pyproj import Transformer

root = pathlib.Path(__file__).resolve().parent.parent
import tiles, areas as A
raw = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / "data"; out.mkdir(exist_ok=True)
areas, plans, load = A.areas, A.plans, lambda n: A.load(raw, n)
FLOOR = 3.6  # metres per storey where only a floor count is known
_f = Transformer.from_crs(4326, 32648, always_xy=True); _i = Transformer.from_crs(32648, 4326, always_xy=True)
def tr(t):
    def f(c): x, y = t.transform(c[:, 0], c[:, 1]); return np.column_stack([x, y])
    return lambda g: shapely.transform(g, f)
utm, ll = tr(_f), tr(_i)
name = lambda p: (p.get("names") or {}).get("primary")
polys = lambda g: [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon"]
AREA = unary_union([utm(box(*a["box"])) for a in areas])
WIDE = AREA.buffer(700, join_style="mitre").envelope  # metro lines run past the building area
tiled, find = {}, {}  # layers that go into tiles; streets and named buildings for the search
def tile(layer, g, **p): tiled.setdefault(layer, []).append((ll(g), g.area, {k: v for k, v in p.items() if v is not None}))
def feat(g, simp=.4, **p):
    return {"type": "Feature", "properties": {k: v for k, v in p.items() if v is not None},
            "geometry": json.loads(json.dumps(mapping(shapely.set_precision(ll(g.simplify(simp)), 1e-6))))}
def save(n, fs):
    (out / f"{n}.json").write_text(json.dumps({"type": "FeatureCollection", "features": fs}, ensure_ascii=False, separators=(",", ":")))
    print(n, len(fs), (out / f"{n}.json").stat().st_size // 1024, "KB")

# ---------- water, parks, roads, rail
water = [utm(shape(f["geometry"])).buffer(0) for f in load("water") if f["geometry"]["type"].endswith("Polygon") and f["properties"]["class"] != "swimming_pool"]
water = unary_union(water); river = max(polys(water), key=lambda g: g.area)
for g in polys(water.intersection(AREA)):
    if g.area > 200: tile("water", g.simplify(1))
for f in load("land_use"):
    if f["properties"]["class"] in ("park", "garden", "grass", "recreation_ground", "pitch"):
        for g in polys(utm(shape(f["geometry"])).buffer(0).intersection(AREA)):
            if g.area > 400: tile("parks", g.simplify(1), n=name(f["properties"]))
W = {"motorway": 8, "trunk": 8, "primary": 7, "secondary": 7, "tertiary": 6, "residential": 5, "unclassified": 5, "living_street": 4, "unknown": 4}
carve, rail, named = [], [], {}
for f in load("segment"):
    p = f["properties"]; g = utm(shape(f["geometry"])); g = g.intersection(WIDE if p["subtype"] == "rail" else AREA)
    if g.is_empty: continue
    if p["subtype"] == "road" and p["class"] in W:
        rank = 1 if W[p["class"]] >= 7 else 2 if p["class"] == "tertiary" else 3
        if name(p): named.setdefault((name(p), rank), []).append(g)
        tile("roads", g.simplify(.8), r=rank); carve.append(g.buffer(W[p["class"]]))
    elif p["subtype"] == "rail":
        n = name(p) or ""
        k = "m2" if "Bến Thành - Thủ Thiêm" in n else "m2w" if "Ben Thanh - Tham Lương" in n else "m1" if p["class"] == "subway" else None
        if k: rail.append(feat(g, 1, k=k))
# join the short map segments of each street so that its name has room to follow the line
long = [(l.simplify(1.5), r, n) for (n, r), gs in named.items() for m in [shapely.line_merge(unary_union(gs))]
        for l in getattr(m, "geoms", [m]) if l.geom_type == "LineString" and l.length > 40]
for l, r, n in long: tile("names", l, r=r, n=n)
find["streets"] = [feat(l, 0, r=r, n=n) for l, r, n in long]; save("rail", rail)
track = {k: unary_union([utm(shape(f["geometry"])) for f in rail if f["properties"]["k"] == k]) for k in ("m1", "m2", "m2w")}
stops, stations = [], {k: s for p in plans.values() for k, s in p["stations"].items()}
for k, ss in stations.items():
    for i, s in enumerate(ss):  # stations are placed on their line
        if s["at"]:
            q = utm(Point(s["at"])); q = track[k].interpolate(track[k].project(q)); s["at"] = [round(c, 6) for c in ll(q).coords[0]]
            stops.append(feat(q, .1, l=k, i=i, n=s["name"]))
save("stations", stops); roads = unary_union(carve)

# ---------- plan zones, cut to the river bank, no overlaps. "region" is where an area's numbers are counted
wards = {}
for a in areas:
    if a.get("wards"):
        ps = [utm(shape(f["geometry"])) for f in load("division_area") if name(f["properties"]) in a["wards"] and f["properties"]["subtype"] == "locality"]
        assert len(ps) == len(a["wards"]), "ward outlines missing"; wards[a["id"]] = unary_union(ps)
all_zones, region, zone_feats = {}, {}, []
for i, plan in plans.items():
    zones, used = {}, Polygon()
    for z in plan["zones"]:
        g = unary_union([utm(Polygon(r)).buffer(0) for r in z.get("outlines", [z.get("outline")])])
        g = g.difference(river if z["id"] != "lake" else Polygon()).difference(used)
        if "outlines" not in z: g = max(polys(g), key=lambda q: q.area)
        used = used.union(g); zones[z["id"]] = g
    all_zones[i] = zones; region[i] = wards[i].difference(river) if i in wards else used
    info = {z["id"]: z for z in plan["zones"]}; at = lambda k: info[k].get("label") or [None, None]
    zone_feats += [feat(g, 1, id=k, a=i, x=at(k)[0], y=at(k)[1], **{f: info[k].get(f) for f in ("no", "name_en", "name_vi", "residents", "workers", "far", "max_floors", "area_ha", "text_en", "text_vi")}) for k, g in zones.items()]
    print(i, "traced zones", round(used.area / 1e4), "ha of", plan["plan"]["area_ha"])
save("zones", zone_feats)
save("edges", [feat(g, 3, id=i) for i, g in wards.items()])

# ---------- today's buildings
grids = [(z["a"], float(z["x0"]), float(z["y1"])) for d in areas for z in [np.load(raw / d["id"] / "heights.npz")]]
def estimate(g):
    for grid in grids:
        h = estimate_in(g, *grid)
        if h is not False: return h
def estimate_in(g, a, x0, y1):  # False if the building is outside this grid
    bx = g.bounds; c0, c1 = int((bx[0] - x0) * 2), int((bx[2] - x0) * 2) + 1; r0, r1 = int((y1 - bx[3]) * 2), int((y1 - bx[1]) * 2) + 1
    if c0 < 0 or r0 < 0 or c1 > a.shape[2] or r1 > a.shape[1]: return False
    X, Y = np.meshgrid(x0 + (np.arange(c0, c1) + .5) / 2, y1 - (np.arange(r0, r1) + .5) / 2)
    m = shapely.contains_xy(g, X, Y) & (a[2, r0:r1, c0:c1] > .4)
    return float(np.percentile(a[1, r0:r1, c0:c1][m], 80)) if m.sum() >= 12 else None
today = []
for r in region.values(): shapely.prepare(r)
for f in load("building"):
    p, g = f["properties"], utm(shape(f["geometry"])).buffer(0)
    if not AREA.contains(g.centroid) or p.get("is_underground"): continue
    inside = next((i for i, r in region.items() if r.contains(g.centroid)), None)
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

# ---------- tomorrow, area by area: announced projects, then sample volumes on empty blocks where the plan file asks for them
def slab(pt, w, d, deg): return affinity.translate(affinity.rotate(box(-w / 2, -d / 2, w / 2, d / 2), deg), pt.x, pt.y)
def cells(g):
    """Cut a very large empty block into roughly 110 m plots so that one sample base does not cover hectares."""
    if g.area < 22000: return [g]
    r = g.minimum_rotated_rectangle; cs = list(r.exterior.coords); ang = math.degrees(math.atan2(cs[1][1] - cs[0][1], cs[1][0] - cs[0][0]))
    q = affinity.rotate(g, -ang, origin=r.centroid); b = q.bounds; nx, ny = max(1, round((b[2] - b[0]) / 110)), max(1, round((b[3] - b[1]) / 110)); w, h = (b[2] - b[0]) / nx, (b[3] - b[1]) / ny
    cut = [q.intersection(box(b[0] + i * w + 5, b[1] + j * h + 5, b[0] + (i + 1) * w - 5, b[1] + (j + 1) * h - 5)) for i in range(nx) for j in range(ny)]
    return [affinity.rotate(o, ang, origin=r.centroid) for c in cut for o in polys(c) if o.area > 3500]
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
wild = unary_union([ground("land", ("subtype", ("forest", "shrub", "wetland"))), ground("land_use", ("class", ("park", "garden", "grass", "recreation_ground", "pitch")))])
at = lambda p: utm(Point(p["at"]))
def block_at(blocks, pt): return next((b for b in blocks if b[1].contains(pt)), None)
all_future, all_open, projects, stats = [], [], [], {}
for aid, plan in plans.items():
    zones, used, info = all_zones[aid], region[aid], {z["id"]: z for z in plan["zones"]}
    ext = [b for b in today if b["inside"] == aid]; tree = shapely.STRtree([b["g"] for b in ext])
    future, sites, open_space, P = [], [], [], {p["id"]: p for p in plan["projects"]}
    def add(g, h, base=0, **p): future.append(feat(g, .2, h=round(h, 1), b=round(base, 1) or None, **p))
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
    if plan.get("samples"):  # Thủ Thiêm: square, lake and empty blocks
        lakearea = zones["lake"]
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
    for p in plan["projects"]:
        if "box" in p:
            g = slab(at(p), *p["box"]); H = p.get("height") or p["floors"] * FLOOR
            if p["id"] == "ifc99":
                for i, s in enumerate((1, .88, .74, .56)): add(affinity.scale(g, s, s), H * (.35, .65, .88, 1)[i], H * (0, .35, .65, .88)[i], k="project", id=p["id"])
            else: add(g, H, k="project", id=p["id"])
            sites.append(g.buffer(12))
    for p in plan["projects"]:  # a base and towers given in the plan file, or a park redrawn from today's outline
        for v in p.get("volumes", []):
            g = utm(Polygon(v["outline"])) if "outline" in v else slab(at(v), *v["size"]); add(g, v["to"], v.get("from", 0), k="project", id=p["id"])
            if not v.get("from"): sites.append(g)
        for f in load("land_use") if "parks" in p else []:
            if name(f["properties"]) in p["parks"]: open_space.append(feat(utm(shape(f["geometry"])), 1, k="park", id=p["id"], due=int(p["date"][:4])))
    if plan.get("samples"):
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
    for b in ext:
        if gone.contains(b["g"].centroid): b["x"] = 1
    built = unary_union([b["g"] for b in ext])
    green = wild.intersection(used)
    kind = lambda *ks: [(f["properties"].get("due") or (int(P["square"]["date"][:4]) if f["properties"]["k"] == "square" else 9999), f["properties"]["k"], utm(shape(f["geometry"]))) for f in open_space if f["properties"]["k"] in ks]
    def land(year):  # hectares of green and water once everything due by that year is done
        due = lambda *ks: unary_union([g for y, _, g in kind(*ks) if y <= year]); lake_ = due("lake"); wet = water.intersection(used).union(lake_)
        g = green if year < 9999 else green.difference(unary_union(sites))
        g = g.union(due("park", "wetland")).difference(unary_union([wet, due("square"), roads, built if year < 9999 else unary_union([b["g"] for b in ext if not gone.contains(b["g"].centroid)])]))
        if year: g = g.difference(unary_union([utm(shape(f["geometry"])) for f in future if f["properties"].get("id") in ("admin", "theatre")]))
        return {"from": year, "green": round(g.intersection(used).area / 1e4, 1), "water": round(wet.intersection(used).area / 1e4, 1)}
    proj = {i: planned_items([f for f in future if f["properties"].get("id") == i]) for i in {f["properties"].get("id") for f in future} - {None}}
    stats[aid] = {"today": tally([today_item(b) for b in ext]), "gone": tally([today_item(b) for b in ext if gone.contains(b["g"].centroid)]), "projects": {i: tally(v) for i, v in sorted(proj.items())},
             "sample": tally(planned_items([f for f in future if not f["properties"].get("id")])), "land": [land(y) for y in sorted({0, *(y for y, _, _ in kind("park", "wetland", "square", "lake"))})]}
    print("stats", aid, stats[aid])
    all_future += future; all_open += open_space
    projects += [{**p, "areas": p.get("areas", [aid])} for p in plan["projects"]]
lines = [feat(utm(LineString(l)), .1, k="bridge", id=p["id"], s=p["status"]) for p in projects for l in p.get("lines", [p["line"]] if "line" in p else [])]
lines += [feat(LineString(utm(Point(p["at"])).buffer(p["circle"], 48).exterior.coords), .5, k="limit", id=p["id"]) for p in projects if "circle" in p]
save("lines", lines); save("future", all_future); save("open", all_open)
for b in today:
    tile("buildings", b["g"].simplify(.3), h=b["h"], s=b["s"], l=b.get("l"), n=b["n"], f=b["f"], t=1 if b["inside"] else None, x=b.get("x"))
    if b["n"]: find.setdefault("buildings", []).append(feat(b["g"], .3, h=b["h"], s=b["s"], l=b.get("l"), n=b["n"], f=b["f"], x=b.get("x")))
(out / "find.json").write_text(json.dumps(find, ensure_ascii=False, separators=(",", ":"))); (out / "stats.json").write_text(json.dumps(stats, separators=(",", ":")))
tiles.build(str(out / "tiles"), tiled)
box_all = shapely.box(*unary_union([box(*a["box"]) for a in areas]).bounds)
(out / "plan.json").write_text(json.dumps({"checked": max(p["checked"] for p in plans.values()), "bounds": [round(v, 4) for v in box_all.bounds],
    "areas": [{**{k: v for k, v in a.items() if k not in ("fetch", "wards")}, "plan": plans[a["id"]]["plan"]} for a in areas], "stations": stations, "lots": json.load(open(root / "sources/lots.json")),
    "landmarks": [{k: v for k, v in m.items() if k not in ("icon", "rank", "height", "floors")} for m in marks],
    "projects": [{k: v for k, v in p.items() if k not in ("line", "lines", "box", "volumes", "parks", "circle", "kind")} for p in projects]}, ensure_ascii=False, separators=(",", ":")))
for i in plans: print("heights", i, dict(collections.Counter(b["s"] for b in today if b["inside"] == i)))
print("buildings", len(today))
