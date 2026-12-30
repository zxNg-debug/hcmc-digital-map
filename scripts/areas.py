"""The areas on the map (sources/areas.json) and their downloads (RAW_DIR/<area id>/<type>.geojson)."""
import functools, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
areas = json.load(open(root / "sources/areas.json"))
plans = {a["id"]: json.load(open(root / f"sources/areas/{a['id']}.json")) for a in areas}
@functools.cache
def load(raw, kind):
    """The features of every area, each one once."""
    seen = {}
    for path in (pathlib.Path(raw) / a["id"] / f"{kind}.geojson" for a in areas):
        for f in json.load(open(path))["features"] if path.exists() else []: seen.setdefault(f["properties"]["id"], f)
    return list(seen.values())
def covered(x, y, edge=0):
    """Is this point on the map? edge widens the areas, in degrees."""
    return any(b[0] - edge < x < b[2] + edge and b[1] - edge < y < b[3] + edge for b in (a["box"] for a in areas))
