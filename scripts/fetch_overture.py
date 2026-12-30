"""Fetch Overture Maps features inside a bbox straight from the public S3 bucket.
Usage: fetch_overture.py OUTDIR [RELEASE] [TYPES]
The bbox is "fetch" of the area in sources/areas.json with the same name as OUTDIR. Set BBOX=x0,y0,x1,y1 for another one."""
import sys, json, os, pathlib
from concurrent.futures import ThreadPoolExecutor
import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import mapping
out = sys.argv[1]; rel = sys.argv[2] if len(sys.argv) > 2 else "2026-12-16.0"
areas = {a["id"]: a["fetch"] for a in json.load(open(pathlib.Path(__file__).resolve().parent.parent / "sources/areas.json"))}
X0, Y0, X1, Y1 = [float(v) for v in os.environ["BBOX"].split(",")] if "BBOX" in os.environ else areas[pathlib.Path(out).resolve().name]
os.makedirs(out, exist_ok=True)
px = os.environ.get("HTTPS_PROXY")
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", proxy_options=px, request_timeout=60, connect_timeout=30)
T = {"building": "buildings", "segment": "transportation", "infrastructure": "base", "land": "base",
     "land_use": "base", "water": "base", "place": "places", "division_area": "divisions"}
flt = (pc.field("bbox", "xmin") < X1) & (pc.field("bbox", "xmax") > X0) & (pc.field("bbox", "ymin") < Y1) & (pc.field("bbox", "ymax") > Y0)
def hits(path):
    for _ in range(4):
        try:
            f = pq.ParquetFile(s3.open_input_file(path)); break
        except Exception as e: err = e
    else: raise err
    md = f.metadata; names = {md.row_group(0).column(i).path_in_schema: i for i in range(md.num_columns)}
    rgs = []
    for r in range(md.num_row_groups):
        g = md.row_group(r); st = lambda n: g.column(names["bbox." + n]).statistics
        if st("xmin").min < X1 and st("xmax").max > X0 and st("ymin").min < Y1 and st("ymax").max > Y0: rgs.append(r)
    return path, rgs
for t in (sys.argv[3].split(",") if len(sys.argv) > 3 else T):
    base = f"overturemaps-us-west-2/release/{rel}/theme={T[t]}/type={t}"
    files = [i.path for i in s3.get_file_info(fs.FileSelector(base)) if i.path.endswith(".parquet")]
    with ThreadPoolExecutor(24) as ex: found = [h for h in ex.map(hits, files) if h[1]]
    feats = []
    for path, rgs in found:
        tb = pq.ParquetFile(s3.open_input_file(path)).read_row_groups(rgs).filter(flt)
        for row in tb.to_pylist():
            g = wkb.loads(row.pop("geometry")); row.pop("bbox")
            feats.append({"type": "Feature", "geometry": mapping(g), "properties": row})
    json.dump({"type": "FeatureCollection", "features": feats}, open(f"{out}/{t}.geojson", "w"), default=str, ensure_ascii=False)
    print(t, len(files), "files", len(found), "matched", len(feats), "features", flush=True)
