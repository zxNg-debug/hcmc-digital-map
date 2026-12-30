"""Make data/walk.json: how far people can walk from each metro station in 5, 10 and 15 minutes, and which landmarks, schools and hospitals they reach.
Usage: build_walk.py SEGMENTS.geojson [OUT_DIR]     (run build_data.py and build_schools.py first)

Distances follow today's streets and paths, so the river counts as a barrier except at bridges. Motorways, road tunnels
and roads under construction are left out. Line 2 opens after the Saigon River footbridge, so its stations may use it."""
import heapq, json, math, pathlib, sys
import numpy as np, shapely
from shapely.geometry import shape, mapping, LineString, Point, Polygon, MultiPolygon
from shapely.ops import unary_union, substring
from pyproj import Transformer
import areas

root = pathlib.Path(__file__).resolve().parent.parent; out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / "data"
SPEED, MINUTES, EDGE = 80, (5, 10, 15), 45  # metres a minute (4.8 km/h); ranges; how far a range spreads from the street
_f = Transformer.from_crs(4326, 32648, always_xy=True); _i = Transformer.from_crs(32648, 4326, always_xy=True)
tr = lambda t: lambda g: shapely.transform(g, lambda c: np.column_stack(t.transform(c[:, 0], c[:, 1])))
utm, ll = tr(_f), tr(_i)
load = lambda p: json.load(open(p))
def walkable(p):
    flags = str(p.get("road_flags")); name = (p.get("names") or {}).get("primary") or ""
    return p["subtype"] == "road" and p["class"] != "motorway" and "is_under_construction" not in flags and not name.startswith("Hầm")
lines = [utm(shape(f["geometry"])) for f in load(sys.argv[1])["features"] if walkable(f["properties"])]
footbridge = utm(LineString(next(p for q in areas.plans.values() for p in q["projects"] if p["id"] == "footbridge")["line"]))
def network(extra):
    ids, xy, edges = {}, [], []
    def node(c):
        k = (round(c[0], 1), round(c[1], 1))
        if k not in ids: ids[k] = len(xy); xy.append(c)
        return ids[k]
    for l in lines:
        c = list(l.coords); edges += [(node(a), node(b), math.dist(a, b)) for a, b in zip(c, c[1:])]
    tree = shapely.STRtree([Point(c) for c in xy])
    for l in extra:  # join both ends of a new link to the nearest street
        c = list(l.coords); near = [int(tree.nearest(Point(e))) for e in (c[0], c[-1])]
        print("new link joins", [round(math.dist(xy[n], e)) for n, e in zip(near, (c[0], c[-1]))], "m from streets")
        c = [xy[near[0]], *c, xy[near[1]]]; edges += [(node(a), node(b), math.dist(a, b)) for a, b in zip(c, c[1:])]
    adj = [[] for _ in xy]
    for a, b, d in edges: adj[a].append((b, d)); adj[b].append((a, d))
    return xy, edges, adj, shapely.STRtree([LineString([xy[a], xy[b]]) for a, b, _ in edges])
today = network([]); nets = {"m1": today, "m2": network([footbridge]), "m2w": today}
def reach(key, p, limit):
    """Walking distance to every node. A station has several exits, so every street within 80 m of it is a start."""
    xy, edges, adj, tree = nets[key]; dist, heap = {}, []
    near = tree.query(p.buffer(80), "intersects")
    if not len(near): near = [tree.nearest(p)]
    for e in near:
        for n in edges[e][:2]: heapq.heappush(heap, (math.dist(xy[n], (p.x, p.y)), n))
    while heap:
        d, n = heapq.heappop(heap)
        if n in dist or d > limit: continue
        dist[n] = d
        for m, w in adj[n]:
            if m not in dist: heapq.heappush(heap, (d + w, m))
    return dist
def shape_of(key, dist, limit, p):
    xy, edges, _, _ = nets[key]; parts = [p]
    for a, b, d in edges:
        for u, v in ((a, b), (b, a)):
            if dist.get(u, 1e9) < limit and d > 0: parts.append(substring(LineString([xy[u], xy[v]]), 0, min(d, limit - dist[u])))
    g = unary_union([s.buffer(EDGE, 4) for s in parts]).buffer(70).buffer(-70)  # close the small gaps between neighbouring streets
    polys = [Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > 20000]) for q in getattr(g, "geoms", [g])]
    return MultiPolygon(polys)
landmarks = [(m["id"], utm(Point(m["at"]))) for m in load(root / "sources/landmarks.json")]
landmarks += [(f["properties"]["id"], utm(shape(f["geometry"]))) for n in ("schools", "hospitals") for f in load(out / f"{n}.json")["features"] if f["properties"]["level"] != "plan"]
feats, near = [], {}
for f in load(out / "stations.json")["features"]:
    q = f["properties"]; p = utm(shape(f["geometry"])); limit = max(MINUTES) * SPEED; dist = reach(q["l"], p, limit); xy, edges, _, tree = nets[q["l"]]
    prev, size = Polygon(), []
    for m in MINUTES:
        g = shape_of(q["l"], dist, m * SPEED, p).simplify(8).buffer(0).union(prev); ring = shapely.make_valid(g).difference(shapely.make_valid(prev)); prev = g; size.append(round(g.area / 1e4))
        for kind, s in (("ring", ring), ("edge", g.boundary)):  # rings are filled; edges carry the outline and its label
            feats.append({"type": "Feature", "properties": {"l": q["l"], "n": q["n"], "t": m, "k": kind}, "geometry": json.loads(json.dumps(mapping(shapely.transform(ll(s), lambda c: np.round(c, 5)))))})
    hits = []
    for i, at in landmarks:  # to the closest point of the closest streets, then straight to the landmark
        best = 1e9
        for e in tree.query(at.buffer(150), "intersects"):
            a, b, d = edges[e]; l = LineString([xy[a], xy[b]]); s = l.project(at)
            best = min(best, min(dist.get(a, 1e9) + s, dist.get(b, 1e9) + d - s) + l.distance(at))
        if best <= limit: hits.append([i, round(best)])
    near[f'{q["l"]}|{q["n"]}'] = sorted(hits, key=lambda h: h[1])
    print(q["l"], q["n"], size, "ha", near[f'{q["l"]}|{q["n"]}'])
(out / "walk.json").write_text(json.dumps({"type": "FeatureCollection", "features": feats, "near": near}, ensure_ascii=False, separators=(",", ":")))
print((out / "walk.json").stat().st_size // 1024, "KB")
