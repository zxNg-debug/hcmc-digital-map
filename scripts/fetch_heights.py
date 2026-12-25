"""Cut Google Open Buildings 2.5D Temporal (2023) to the study bbox. Usage: fetch_heights.py MANIFEST OUT.npz"""
import sys, json, numpy as np, rasterio
from rasterio.windows import from_bounds
from pyproj import Transformer
m = json.load(open(sys.argv[1])); t = Transformer.from_crs(4326, 32648, always_xy=True)
x0, y0 = t.transform(106.695, 10.757); x1, y1 = t.transform(106.7465, 10.804)
W, H = int((x1 - x0) * 2), int((y1 - y0) * 2); acc = None
base = m["uriPrefix"].replace("gs://", "/vsicurl/https://storage.googleapis.com/")
for ts in m["tilesets"]:
    for s in ts["sources"]:
        a, d = s["affineTransform"], s["dimensions"]
        X0, Y1 = a["translateX"], a["translateY"]; X1 = X0 + d["width"] * .5; Y0 = Y1 - d["height"] * .5
        if X1 < x0 or X0 > x1 or Y1 < y0 or Y0 > y1: continue
        with rasterio.open(base + s["uris"][0]) as r:
            print(s["uris"], r.count, r.descriptions, r.dtypes, r.nodata, r.tags())
            w = from_bounds(max(x0, X0), max(y0, Y0), min(x1, X1), min(y1, Y1), r.transform).round_offsets().round_lengths()
            a_ = r.read(window=w); T = r.window_transform(w)
            if acc is None: acc = np.zeros((r.count, H, W), a_.dtype)
            c, rr = int(round((T.c - x0) * 2)), int(round((y1 - T.f) * 2)); c=max(c,0); rr=max(rr,0)
            h, ww = min(a_.shape[1], H - rr), min(a_.shape[2], W - c); acc[:, rr:rr+h, c:c+ww] = a_[:, :h, :ww]
np.savez_compressed(sys.argv[2], a=acc, x0=x0, y1=y1)
for b in acc: print(b.min(), b.max(), b.mean())
