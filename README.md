# HCMC digital map

A 2D/3D map for comparing Ho Chi Minh City today with its planned future. It covers two areas so far: Thủ Thiêm and the former District 1.

**This is not an official planning document.** Zone outlines are hand-traced, and some project positions are approximate.

## Run it

The site is static and has no build step:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What is on the map

| Shown as | Meaning |
|---|---|
| Gold | Landmark |
| Dark green | School |
| Blue | Hospital |
| Beige and grey | Standing today |
| Red | Announced project with a cited source |
| Dashed blue line | Border of the former District 1, from its four new wards |
| Translucent zone colour | Sample volume drawn from the zone's average floor-area ratio and floor limit. It is not a real design |

The year slider sets the planned side to now, 2027, 2028, 2029, 2030 or the full plan. A project turns red at the end of its target year (`date` in `sources/areas/<id>.json`), and until then a project under construction is pale red. Projects without a date and sample volumes appear only in the full plan. The side panel names the projects finished by that year and the ones still being built. No project has a target date after 2030, so there are no later stops. The central lake and its park are shown from 2027, an assumption based on the May 2027 infrastructure target.

Clicking a metro station shows how far people can walk from it in 5, 10 and 15 minutes, and lists the landmarks, schools and hospitals they reach (`data/walk.json`). The ranges follow today's streets and paths at 4.8 km/h instead of a circle, so the river is a barrier except at bridges. Motorways, road tunnels and roads under construction are left out. Line 2 stations also use the Saigon River footbridge, which is due before the line opens.

The numbers panel (`data/stats.json`) compares today with the year on the slider, inside the traced zones: buildings, floor area, average height, green space and water. Floor area is footprint times floors, at 3.6 m a floor where floors are unknown. Dated projects count from the end of their target year; undated projects and sample volumes count only in the full plan. As a check, the full plan adds up to about 7.8 million m² of floor area, against 7.56 million m² in Decision 3165. Green space and water come out lower than the decision (281.6 ha and 63.8 ha), because many planned canals and small parks are not drawn.

The side panel has one tab per section: projects, numbers, plan totals, locations and guide. The locations tab has one group per kind of place, each with its own checkbox and list. To add a kind, add an entry to `PLACES` in `app.js`, and to `SITES` if it has its own data file and icon.

Hospitals (`sources/hospitals.json`) are kept by hand and checked against published lists. Clinics and cosmetic hospitals are left out. The planned hospital in zone 6 only shows in the full plan, and its position is approximate.

On phones the map fills the screen and the side panel becomes a sheet to pull up. The page opens on the planned map instead of the comparison, and leaves out the buildings of a map that is not showing, to save memory. If the browser takes away the drawing memory (`webglcontextlost`), both maps are made again at the same place.

Schools (`data/schools.json`) are grouped by level, from preschool to university. Most positions come from school outlines in OpenStreetMap. Others come from business listings and can be tens of metres off, or out of date. Some small schools are missing. Lot 3-4, a school site in the zoning plan, only shows in the full plan.

Search covers house numbers, lot codes, streets, landmarks, schools, hospitals, projects, metro stations, zones and named buildings, with or without Vietnamese accents.

- **House numbers** (`data/addresses.json`) come from the addresses and map pins of businesses in Overture Maps, because no open house-number register was found. Positions can be tens of metres off and many homes are missing. When a number is missing, search offers the nearest known numbers on that street.
- **Lot codes** (`sources/lots.json`) are the Thủ Thiêm lots named in press reports and on project sites. Points come from known buildings or were matched by eye from published zone drawings to street blocks, so they are approximate. Lots without a position highlight their zone. No lot outlines are drawn, and cadastral sheet and plot numbers are not included.

Blocks that are already built on or lived in (over 8% covered) get no sample volume.

## Areas

The menu on top of the map switches area, and the panel, lists and numbers follow the area in the middle of the map. `#district-1` at the end of the address opens the map there.

| | Thủ Thiêm | District 1 |
|---|---|---|
| Plan used | Decision 3165/QĐ-UBND (2012) | Decision 6708/QĐ-UBND (2012), the 930 ha city centre |
| Zones | 11, with floor and density limits | 5 sub-areas, District 1 part only, without limits |
| Sample volumes | Yes | No, because the area is already built up |
| Numbers cover | The traced zones | The whole former district, without the Saigon River |

## How the map stays light

Buildings, streets, street names, water and parks are vector tiles (`data/tiles`, made by `scripts/tiles.py`). The browser only loads the tiles on the screen, and small buildings and streets only from closer in. Walking ranges load with the first station, and streets, house numbers and named buildings with the first search. The rest is small and loads at the start.

## Files

- `index.html`, `style.css`, `app.js`: the map page, using MapLibre GL JS
- `data/`: the files the page loads, generated by the scripts
- `sources/areas.json`: the areas, with their box, download box, first view and wards
- `sources/areas/<id>.json`: zones, limits, projects, dates, stations and source links of one area, edited by hand
- `sources/lots.json`: lot codes, limits, owners' projects and source links, edited by hand
- `sources/hospitals.json`: hospitals, their addresses, positions and sources, edited by hand
- `sources/schools.json`: corrections to school names, wrong entries to leave out, and the business listings that were accepted
- `sources/landmarks.json`: landmarks, their positions and descriptions, edited by hand
- `scripts/`: download and processing

## Update the plan

Edit the file in `sources/areas`, then rebuild. Each area has its own folder in `raw`, named after its id.

```sh
pip install overturemaps pyarrow shapely pyproj numpy rasterio mapbox-vector-tile
mkdir -p raw/wide
curl -o raw/manifest.json https://storage.googleapis.com/open-buildings-temporal-data/v1/manifests/31_EPSG_32648_2023_06_30.json
for area in thu-thiem district-1; do
  python3 scripts/fetch_overture.py raw/$area 2026-12-16.0
  python3 scripts/fetch_heights.py raw/manifest.json raw/$area
done
BBOX=106.672,10.740,106.765,10.822 python3 scripts/fetch_overture.py raw/wide 2026-12-16.0 segment
python3 scripts/build_data.py raw
python3 scripts/build_addresses.py raw
python3 scripts/build_schools.py raw
python3 scripts/build_walk.py raw/wide/segment.geojson
```

## Add an area

1. Add it to `sources/areas.json`: an `id`, names, `box`, a slightly larger `fetch` box and the first `view`. With `wards`, the area gets those wards' border and its numbers cover all of it. Without, its numbers cover its zones.
2. Write `sources/areas/<id>.json`. `zones` and `projects` can start empty, but `plan` needs its texts and source. Zone ids must be unique across areas, and each needs a colour in `ZC` in `app.js`. A project's `volumes` draw simple blocks, with sizes in metres.
3. Add landmarks and hospitals to their files in `sources`, and widen the `BBOX` above if a metro station is near the edge.
4. Run the commands above with the new id in the loop. `build_schools.py` prints the schools it could not name; add those to `sources/schools.json`.

Overture keeps only recent releases, so use a current release name if that one is gone.

## Known limits

- Zone limits in Thủ Thiêm are the 2012 figures from Decision 3165/QĐ-UBND. Many lots have been adjusted since.
- District 1 limits are set block by block and are not drawn. The newer citywide plan (Decision 7308/QĐ-UBND, October 2026) is not used yet.
- Business listings of schools were only checked by hand around Thủ Thiêm and eastern District 1, so small schools in western District 1 may be missing.
- `x` marks buildings that stand where a planned block is drawn. In Mả Lạng the homes to be cleared still show, because the site outline was not found.
- The traced zones cover about 621 ha of the official 657 ha.
- Of about 1,200 buildings inside the Thủ Thiêm zones, 72 have a mapped height, 781 have a 2023 satellite estimate and 348 have none and are drawn at 4 m. In District 1, about 12,400 of 13,500 heights are satellite estimates.
- No official GIS files were used. The Department of Planning and Architecture would need to supply exact lot outlines.

## Data licences

- Buildings, roads and water: [Overture Maps](https://docs.overturemaps.org/attribution/), including OpenStreetMap contributors, Microsoft and Google Open Buildings, under ODbL
- Height estimates: [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), CC BY 4.0
