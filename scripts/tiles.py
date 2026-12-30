"""Cut the heavy layers into vector tiles, so that a browser only loads what is on the screen.
Each tile is a gzipped .pbf in OUT/z/x/y.pbf, and OUT/index.json lists the tiles that exist."""
import gzip, json, math, os, shutil
from concurrent.futures import ProcessPoolExecutor
import numpy as np, shapely, mapbox_vector_tile as mvt
from shapely.geometry import box

ZOOMS, EXTENT, BUFFER = range(10, 16), 4096, 80
def keep(layer, p, area, z):
    """What each zoom shows: small things only join as the reader zooms in, and level 15 has everything."""
    if z == 15 or p.get("l"): return True
    if layer == "water": return area > {10: 5e4, 11: 2e4, 12: 5e3}.get(z, 0)
    if layer == "parks": return area > {10: 1e5, 11: 3e4, 12: 5e3}.get(z, 0)
    if layer == "roads": return p["r"] <= {10: 1, 11: 1, 12: 2}.get(z, 3)
    if layer == "names": return p["r"] <= {13: 1, 14: 2}.get(z, 0)
    return z == 14 and area >= 40 or z == 13 and (area >= 150 or p["h"] >= 25) or z == 12 and p["h"] >= 60
def unit(c):  # longitude and latitude to 0..1 on the web map
    return np.column_stack([c[:, 0] / 360 + .5, .5 - np.arcsinh(np.tan(np.radians(c[:, 1]))) / (2 * math.pi)])
def write(job):
    path, z, x, y, layers = job; n = 2 ** z; edge = box(-BUFFER, -BUFFER, EXTENT + BUFFER, EXTENT + BUFFER); out = []
    for name, fs in layers.items():
        rows = []
        for w, p in fs:
            g = shapely.transform(shapely.from_wkb(w), lambda c: (c * n - (x, y)) * EXTENT)
            if z < 15: g = g.simplify(2)
            if not edge.contains(g): g = shapely.make_valid(g).intersection(edge)
            for q in getattr(g, "geoms", [g]):
                if not q.is_empty and q.geom_type in ("Polygon", "LineString"): rows.append({"geometry": q, "properties": p})
        if rows: out.append({"name": name, "features": rows})
    if not out: return None
    data = mvt.encode(out, default_options={"extents": EXTENT, "y_coord_down": True})
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f: f.write(gzip.compress(data, 9, mtime=0))
    return z, x, y, os.path.getsize(path)
def build(out, layers):
    """layers: name -> list of (geometry in degrees, area in m2, properties)."""
    shutil.rmtree(out, ignore_errors=True); jobs = {}
    for name, fs in layers.items():
        for g, area, p in fs:
            u = shapely.transform(g, unit); w = shapely.to_wkb(u); b = u.bounds
            for z in ZOOMS:
                if not keep(name, p, area, z): continue
                n, e = 2 ** z, BUFFER / EXTENT
                for x in range(math.floor(b[0] * n - e), math.floor(b[2] * n + e) + 1):
                    for y in range(math.floor(b[1] * n - e), math.floor(b[3] * n + e) + 1): jobs.setdefault((z, x, y), {}).setdefault(name, []).append((w, p))
    with ProcessPoolExecutor(3) as ex: done = [d for d in ex.map(write, [(f"{out}/{z}/{x}/{y}.pbf", z, x, y, l) for (z, x, y), l in sorted(jobs.items())]) if d]
    index = {}
    for z, x, y, _ in done: index.setdefault(z, []).append(f"{x}/{y}")
    with open(f"{out}/index.json", "w") as f: json.dump(index, f, separators=(",", ":"))
    for z in index: s = [d[3] for d in done if d[0] == z]; print("tiles z", z, len(s), "total", sum(s) // 1024, "KB, largest", max(s) // 1024, "KB")
