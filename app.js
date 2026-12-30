"use strict";
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const T = {
 en: { title: "Ho Chi Minh City today and planned", areaL: "Area on the map", areaIn: "In", now: "Today", both: "Compare", plan: "Planned", loading: "Loading the map", redraw: "Drawing the map again", stopped: "The map stopped drawing.", retry: "Draw it again", failed: "The map could not load. Reload the page to try again.",
  intro: "Drag the divider to compare, and move the year slider to see what is due by then. Tap a zone, building or project for its details.", residents: "planned residents", workers: "planned workers", area: "hectares",
  year: "Year shown on the planned side", full: "Full plan", fullS: "Full", y0: "Now", by: "End of", sites: "Under way now", count: (d, u) => `${d} finished, ${u} being built (target dates)`, countFull: "All projects, with or without a date", fin: y => `Finished by the end of ${y}`, bld: "Being built", bldNow: "Being built now", dated: "With a target date", undated: "No date yet", none0: "None yet", dueBy: d => `due ${d}`, k4: "Under construction in the year shown",
  find: "Address, lot, street or project", results: "Search results", nohit: "Nothing found on this map. Try a shorter name.", street: "Street", near: "near", landmark: "Landmark", project: "Project", station: "Station",
  walkT: "Places on foot", w5: "Within 5 minutes", w10: "5 to 10 minutes", w15: "10 to 15 minutes", min: "min", noLm: "No places on this map", sum: (l, h, s) => `Within 15 minutes: ${l} ${l === 1 ? "landmark" : "landmarks"}, ${h} ${h === 1 ? "hospital" : "hospitals"} and ${s} ${s === 1 ? "school" : "schools"}.`, walkNote: "Ranges follow today's streets at 4.8 km/h, so the river counts as a barrier except at bridges. Station points are approximate.", walkM2: "Line 2 ranges also use the footbridge due in 2027.", otherStops: "Other stations",
  hospitals: "Hospitals", showHos: "Show hospitals", address: "Address", hosNote: "Check the address and opening hours with the hospital before you go. Clinics and cosmetic hospitals are not shown.", hosPlan: "The 2012 zoning plan sets zone 6 aside for a hospital, offices and homes. The exact site, builder and opening date were not confirmed, so this position is approximate.",
  hv: { gen: "General hospital", kids: "Children's hospital", ent: "Ear, nose and throat hospital", plan: "Planned hospital" },
  tabs: { projects: "Projects", nums: "Numbers", totals: "Totals", places: "Locations", guide: "Guide" }, tabsL: "Sections",
  schools: "Schools", showSch: "Show schools", school: "School", hospital: "Hospital", seeAll: n => `See all ${n}`, planSch: "Planned school", schOutline: "Position from the school's outline in OpenStreetMap.", schListing: "Position from a business listing. It can be tens of metres off, and the school may have moved or closed.", schPlan: "This lot is set aside for a school in the zoning plan. The position is approximate, and no opening date or school name was found.",
  lv: { pre: "Preschool", pri: "Primary school", sec: "Lower secondary school", high: "High school", all: "Several levels", uni: "University or college", plan: "Planned school" }, lvs: { pre: "Preschools", pri: "Primary schools", sec: "Lower secondary schools", high: "High schools", all: "Several levels", uni: "Universities and colleges", plan: "Planned" },
  grab: "Make the panel larger or smaller",
  nums: "In numbers", numB: "Buildings", numF: "Floor area", numH: "Average height", numG: "Green space", numW: "Water", mil: "million m²", same: "no change", numPlan: (f, g, w) => `For comparison, the approved 2012 plan sets ${f} million m² of floor area, ${g} ha of public green space and ${w} ha of water. This map draws less of both, because it leaves out many of the plan's canals and small parks.`, numFull: "Most of the added floor area is sample volumes, not real designs.", numHow: "How these are worked out",
  numHowP: "Floor area is each building's footprint times its floors. Where floors are unknown, one floor is taken as 3.6 m. Buildings with unknown height count as one floor and are left out of the average height. Each planned tower counts as one building. Green space is mapped parks, grass, woodland and wetland today, including land that is waiting to be built on. Dated projects count from the end of their target year. Undated projects and sample volumes count only in the full plan.",
  house: "House number", nearTo: n => `Nearest known number to ${n}`, noNum: "Number not found, showing the street", houseNote: "This position comes from the map pins of businesses listed at the address. It can be tens of metres off, and many homes are not listed.", lot: "Lot", newCode: "New code", lotArea: "Area", lotZone: "Only the zone of this lot is known, so the map shows the zone. Its exact position was not found in public sources.", lotApprox: "The position of this lot is approximate, and its outline is not drawn.",
  key: "What is certain", k1: "Standing today", k2: "Announced project. Its position can be approximate.", k3: "Sample volume. Drawn from the zone's average density and height limit, not a real design.", showSample: "Show sample volumes",
  projects: "Projects by date", nodate: "No date", all: "Back to the list", lms: "Landmarks", showLm: "Show landmarks", k0: "Landmark", source: "Sources", status: "Status", finish: "Target", opened: "Opened", floors: "Floors", height: "Height", maxf: "Maximum floors", res: "Planned residents", wrk: "Planned workers", far: "Average floor-area ratio", zone: "Zone", building: "Building", none: "None planned", stops: "Stations", stopNote: "Tap a station to see how far people can walk from it in 5, 10 and 15 minutes.", off: "Outside this map",
  s: { open: "Open", building: "Under construction", approved: "Allowed by plan, not started", planned: "Planned, not started", proposed: "Proposed, not approved", draft: "Draft in consultation", stalled: "Stalled, no plan confirmed" }, zoneHa: "Whole sub-area",
  approx: "The position on this map is approximate. No public drawing with exact coordinates was found.", hnote: "Height is estimated from the floor count.",
 
  z2: "These totals cover zones 2a, 2b and 2c together.", lakeNote: "This 33 ha site holds the administrative centre, theatre and central lake. Its detailed plan was approved in April 2026. The lake outline is a sketch at the published 12 ha.",
  h: { pub: "Published height", osm: "Height from OpenStreetMap", est: "Height estimated from 2023 satellite data", none: "Height unknown, drawn at 4 m" }, sampleT: "Sample volume", sampleP: "This shows how much building the zone's average limits would allow here. No design for this block is shown.",
  about: "About the data", aboutP: "Buildings, roads and water come from Overture Maps and OpenStreetMap (Dec 2026). Hospitals were checked by hand against published lists. Schools come from the same maps, with some added from business listings, so check with the school before relying on them. Missing heights are estimated from Google Open Buildings 2.5D (2023). Zones were traced by hand. This is not an official planning document.", checked: "Plan sources checked", central: "Central lake" },
 vi: { title: "Thành phố Hồ Chí Minh hôm nay và quy hoạch", areaL: "Khu vực trên bản đồ", areaIn: "Tại", now: "Hiện trạng", both: "So sánh", plan: "Quy hoạch", loading: "Đang tải bản đồ", redraw: "Đang vẽ lại bản đồ", stopped: "Bản đồ đã ngừng vẽ.", retry: "Vẽ lại", failed: "Không tải được bản đồ. Hãy tải lại trang.",
  intro: "Kéo thanh chia để so sánh, và kéo thanh năm để xem dự án nào xong khi đó. Chạm vào khu, tòa nhà hoặc dự án để xem chi tiết.", residents: "dân cư dự kiến", workers: "người làm việc dự kiến", area: "hecta",
  year: "Năm hiển thị ở phía quy hoạch", full: "Toàn bộ", fullS: "Tất cả", y0: "Nay", by: "Cuối năm", sites: "Đang thi công", count: (d, u) => `${d} xong, ${u} đang xây (mốc dự kiến)`, countFull: "Mọi dự án, kể cả chưa rõ thời gian", fin: y => `Xong trước cuối năm ${y}`, bld: "Đang xây dựng", bldNow: "Hiện đang xây dựng", dated: "Đã có mốc thời gian", undated: "Chưa rõ thời gian", none0: "Chưa có", dueBy: d => `dự kiến ${d}`, k4: "Đang xây dựng ở năm được chọn",
  find: "Số nhà, lô đất, đường, dự án", results: "Kết quả tìm kiếm", nohit: "Không tìm thấy trên bản đồ này. Hãy thử tên ngắn hơn.", street: "Đường", near: "gần", landmark: "Địa danh", project: "Dự án", station: "Ga",
  walkT: "Địa điểm trong tầm đi bộ", w5: "Trong 5 phút", w10: "Từ 5 đến 10 phút", w15: "Từ 10 đến 15 phút", min: "phút", noLm: "Không có địa điểm nào trên bản đồ", sum: (l, h, s) => `Trong vòng 15 phút: ${l} địa danh, ${h} bệnh viện và ${s} trường học.`, walkNote: "Phạm vi tính theo đường hiện có với tốc độ 4,8 km/h, nên sông là vật cản trừ khi có cầu. Vị trí ga chỉ gần đúng.", walkM2: "Phạm vi của tuyến số 2 tính cả cầu đi bộ dự kiến xong năm 2027.", otherStops: "Các ga khác",
  hospitals: "Bệnh viện", showHos: "Hiện bệnh viện", address: "Địa chỉ", hosNote: "Hãy kiểm tra địa chỉ và giờ làm việc với bệnh viện trước khi đến. Bản đồ không hiện phòng khám và bệnh viện thẩm mỹ.", hosPlan: "Quy hoạch phân khu năm 2012 dành khu 6 cho bệnh viện, văn phòng và nhà ở. Chưa xác nhận được lô đất, chủ đầu tư và thời gian mở cửa, nên vị trí này chỉ gần đúng.",
  hv: { gen: "Bệnh viện đa khoa", kids: "Bệnh viện nhi", ent: "Bệnh viện tai mũi họng", plan: "Bệnh viện quy hoạch" },
  tabs: { projects: "Dự án", nums: "Số liệu", totals: "Quy mô", places: "Địa điểm", guide: "Chú giải" }, tabsL: "Các mục",
  schools: "Trường học", showSch: "Hiện trường học", school: "Trường học", hospital: "Bệnh viện", seeAll: n => `Xem tất cả ${n}`, planSch: "Trường học quy hoạch", schOutline: "Vị trí lấy theo ranh trường trên OpenStreetMap.", schListing: "Vị trí lấy từ điểm ghim doanh nghiệp. Có thể lệch vài chục mét, và trường có thể đã chuyển hoặc đóng cửa.", schPlan: "Lô đất này dành cho trường học theo quy hoạch phân khu. Vị trí chỉ gần đúng, chưa tìm thấy thời gian mở hay tên trường.",
  lv: { pre: "Mầm non", pri: "Tiểu học", sec: "Trung học cơ sở", high: "Trung học phổ thông", all: "Nhiều cấp học", uni: "Đại học, cao đẳng, trung cấp", plan: "Trường học quy hoạch" }, lvs: { pre: "Mầm non", pri: "Tiểu học", sec: "Trung học cơ sở", high: "Trung học phổ thông", all: "Nhiều cấp học", uni: "Đại học, cao đẳng, trung cấp", plan: "Quy hoạch" },
  grab: "Phóng to hoặc thu nhỏ bảng thông tin",
  nums: "Số liệu", numB: "Công trình", numF: "Diện tích sàn", numH: "Chiều cao trung bình", numG: "Cây xanh", numW: "Mặt nước", mil: "triệu m²", same: "không đổi", numPlan: (f, g, w) => `Để so sánh, quy hoạch được duyệt năm 2012 có ${f} triệu m² sàn, ${g} ha cây xanh công cộng và ${w} ha mặt nước. Bản đồ này vẽ ít hơn vì chưa có nhiều kênh và công viên nhỏ trong quy hoạch.`, numFull: "Phần lớn diện tích sàn tăng thêm là khối minh họa, không phải thiết kế thật.", numHow: "Cách tính",
  numHowP: "Diện tích sàn bằng diện tích chân công trình nhân số tầng. Nếu chưa rõ số tầng, mỗi tầng tính 3,6 m. Công trình chưa rõ chiều cao tính một tầng và không đưa vào chiều cao trung bình. Mỗi tháp quy hoạch tính là một công trình. Cây xanh hôm nay gồm công viên, bãi cỏ, rừng và đất ngập nước có trên bản đồ, kể cả đất đang chờ xây dựng. Dự án có thời hạn được tính từ cuối năm dự kiến. Dự án chưa rõ thời gian và khối minh họa chỉ tính trong quy hoạch toàn bộ.",
  house: "Số nhà", nearTo: n => `Số gần nhất với số ${n}`, noNum: "Không tìm thấy số nhà, chỉ hiện đường", houseNote: "Vị trí lấy từ điểm ghim của các cơ sở kinh doanh tại địa chỉ này. Có thể lệch vài chục mét, và nhiều nhà ở chưa có trong dữ liệu.", lot: "Lô đất", newCode: "Mã mới", lotArea: "Diện tích", lotZone: "Chỉ biết lô này thuộc khu nào, nên bản đồ hiện cả khu. Chưa tìm thấy vị trí chính xác trong nguồn công khai.", lotApprox: "Vị trí lô chỉ gần đúng và chưa vẽ ranh lô.",
  key: "Mức độ chắc chắn", k1: "Đang có hôm nay", k2: "Dự án đã công bố. Vị trí có thể chỉ gần đúng.", k3: "Khối minh họa. Vẽ theo mật độ trung bình và giới hạn tầng của khu, không phải thiết kế thật.", showSample: "Hiện khối minh họa",
  projects: "Dự án theo thời gian", nodate: "Chưa rõ", all: "Về danh sách", lms: "Địa danh", showLm: "Hiện địa danh", k0: "Địa danh", source: "Nguồn", status: "Tình trạng", finish: "Dự kiến", opened: "Khai trương", floors: "Số tầng", height: "Chiều cao", maxf: "Số tầng tối đa", res: "Dân cư dự kiến", wrk: "Người làm việc dự kiến", far: "Hệ số sử dụng đất trung bình", zone: "Khu", building: "Công trình", none: "Không bố trí", stops: "Các ga", stopNote: "Chạm vào ga để xem phạm vi đi bộ trong 5, 10 và 15 phút.", off: "Ngoài phạm vi bản đồ",
  s: { open: "Đang khai thác", building: "Đang xây dựng", approved: "Có trong quy hoạch, chưa khởi công", planned: "Dự kiến, chưa khởi công", proposed: "Đề xuất, chưa được duyệt", draft: "Dự thảo đang lấy ý kiến", stalled: "Đình trệ, chưa rõ phương án" }, zoneHa: "Toàn phân khu",
  approx: "Vị trí trên bản đồ chỉ gần đúng. Chưa tìm thấy bản vẽ công khai có tọa độ chính xác.", hnote: "Chiều cao ước tính theo số tầng.",
 
  z2: "Số liệu tính chung cho các khu 2a, 2b và 2c.", lakeNote: "Khu đất 33 ha gồm trung tâm hành chính, nhà hát và hồ trung tâm. Quy hoạch chi tiết được duyệt tháng 4/2026. Hình hồ là phác họa theo diện tích công bố 12 ha.",
  h: { pub: "Chiều cao đã công bố", osm: "Chiều cao theo OpenStreetMap", est: "Chiều cao ước tính từ ảnh vệ tinh năm 2023", none: "Chưa rõ chiều cao, vẽ tạm 4 m" }, sampleT: "Khối minh họa", sampleP: "Khối này cho thấy lượng xây dựng mà chỉ tiêu trung bình của khu cho phép tại đây. Đây không phải thiết kế của lô đất.",
  about: "Về dữ liệu", aboutP: "Nhà, đường và mặt nước lấy từ Overture Maps và OpenStreetMap (12/2026). Bệnh viện được đối chiếu thủ công với danh sách đã công bố. Trường học lấy từ cùng nguồn, một số bổ sung từ danh bạ doanh nghiệp, nên cần kiểm tra lại với trường. Chiều cao còn thiếu được ước tính từ Google Open Buildings 2.5D (2023). Ranh giới khu được vẽ tay. Đây không phải tài liệu quy hoạch chính thức.", checked: "Ngày kiểm tra nguồn quy hoạch", central: "Hồ trung tâm" } };
const ZC = { 1: "#f08a7b", "2a": "#d96fa8", "2b": "#c58ad0", "2c": "#eeb0c8", 3: "#8f7fd1", 4: "#8ea4e0", 5: "#f2a65a", 6: "#f5cf7a", 7: "#a9b0b5", 8: "#8fc58a", lake: "#bfe0c0", "d1-1": "#f08a7b", "d1-2": "#f5cf7a", "d1-3": "#8ea4e0", "d1-4": "#8fc58a", "d1-5": "#c58ad0" };
let lang = "en", mode = "both", dim = 3, split = .34, sel = null, D = {}, A, B, sample = true, show = { lms: true, schools: true, hospitals: true }, unfolded = new Set(), step = 5, tab = "projects", kept = 0, area;
// On small touch screens names and icons are drawn larger and less crowded.
const phone = matchMedia("(max-width:500px),(max-width:820px) and (min-height:501px)"), SMALL = phone.matches || matchMedia("(max-height:500px)").matches, BIG = SMALL ? 1.15 : 1;
if (SMALL) mode = "plan"; // one full map is easier to see than two halves, and lighter for the phone
// Stops on the year slider. No project has a target date after 2030, so the last stop is the whole plan.
const YEARS = [2026, 2027, 2028, 2029, 2030, 9999], FULL = 9999;
try { lang = localStorage.getItem("lang") || (/^vi/.test(navigator.language) ? "vi" : "en"); } catch { }
const t = k => T[lang][k], nf = n => n.toLocaleString(lang === "vi" ? "vi-VN" : "en-US");
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Files loaded at the start. Buildings, streets, water and parks come as tiles, only for what is on the screen. LATER files load when they are first needed.
const FILES = ["plan", "stats", "rail", "stations", "landmarks", "zones", "edges", "future", "open", "lines", "schools", "hospitals"], LATER = ["walk", "find", "addresses"];
const need = n => D[n] || (D["_" + n] ||= fetch(`data/${n}.json`).then(r => r.ok ? r.json() : Promise.reject(Error(n))).then(d => D[n] = d).catch(e => { D["_" + n] = null; throw e; }));
// ---- tiles. Both maps ask for the same ones, so each is downloaded once.
const TILES = new Map();
async function tile(key) {
  const [z, x, y] = key.split("/"); if (!D.tiles[z] || !D.tiles[z].has(`${x}/${y}`)) return new ArrayBuffer(0); // nothing is mapped there
  const r = await fetch(`data/tiles/${key}.pbf`); if (!r.ok) throw Error("tile " + key);
  const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); // packed with gzip, unless the server already unpacked it
  return h[0] === 31 && h[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : b;
}
maplibregl.addProtocol("city", async q => {
  const key = q.url.slice(7); let p = TILES.get(key); TILES.delete(key);
  if (!p) { p = tile(key); p.catch(() => TILES.get(key) === p && TILES.delete(key)); }
  TILES.set(key, p); if (TILES.size > (SMALL ? 16 : 60)) TILES.delete(TILES.keys().next().value);
  return { data: (await p).slice(0) };
});
// ---- areas. The panel, the lists and the numbers follow the area in the middle of the map.
const inside = (at, rings) => rings.reduce((on, r) => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > at[1]) !== (r[j][1] > at[1]) && at[0] < (r[j][0] - r[i][0]) * (at[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; }, false);
const within = (at, g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some(p => inside(at, p));
function areaAt(at) { // an area with a drawn border comes first, then the first area whose box holds the point
  const e = D.edges.features.find(f => within(at, f.geometry)); if (e) return D.plan.areas.find(a => a.id === e.properties.id);
  return D.plan.areas.find(a => at[0] > a.box[0] && at[0] < a.box[2] && at[1] > a.box[1] && at[1] < a.box[3]);
}
const local = f => areaAt(f.geometry.coordinates) === area, mine = p => p.areas.includes(area.id);


// ---- map styles
const fc = n => ({ type: "geojson", data: D[n] });
const TILED = ["water", "parks", "roads", "names", "buildings"], from = n => TILED.includes(n) ? { source: "city", "source-layer": n } : { source: n };
const poly = (id, source, color, o = {}) => ({ id, type: "fill", ...from(source), paint: { "fill-color": color, "fill-opacity": o.op ?? 1 }, ...(o.f && { filter: o.f }) });
const road = (id, r, color, a, b) => ({ id, type: "line", ...from("roads"), filter: ["==", ["get", "r"], r], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 12, a, 18, b] } });
const block = (id, source, color, f, o = 1) => [
  { id: id + "2", type: "fill", ...from(source), filter: f, paint: { "fill-color": color, "fill-opacity": o, "fill-outline-color": "#0004" } },
  { id: id + "3", type: "fill-extrusion", ...from(source), filter: f, paint: { "fill-extrusion-color": color, "fill-extrusion-height": ["get", "h"], "fill-extrusion-base": ["coalesce", ["get", "b"], 0], "fill-extrusion-opacity": o, "fill-extrusion-vertical-gradient": true } }];
const zcol = ["match", ["get", "id"], ...Object.entries(ZC).flat(), "#ccc"];
const base = () => [{ id: "bg", type: "background", paint: { "background-color": "#f3f1ec" } }, poly("parks", "parks", "#cfe3c4")];
const roads = () => [road("r3", 3, "#fff", .6, 12), road("r2", 2, "#fff", 1.2, 18), road("r1", 1, "#fff", 2, 26)];
// Main roads are named first, then local streets, then alleys as the reader zooms in. No glyph server: the browser's own font draws the text.
const names = () => [[1, 13.8, 14, 17], [2, 14.8, 13, 16], [3, 15.8, 13, 15]].map(([r, z, a, b]) => ({ id: "name" + r, type: "symbol", ...from("names"), minzoom: z, filter: ["==", ["get", "r"], r],
  layout: { "symbol-placement": "line", "symbol-spacing": 320, "text-field": ["get", "n"], "text-font": ["Be Vietnam Pro", "sans-serif"], "text-size": ["interpolate", ["linear"], ["zoom"], z, a, 18, b], "text-max-angle": 40, "text-pitch-alignment": "viewport", "text-rotation-alignment": "map", "text-padding": 6 },
  paint: { "text-color": "#22343c", "text-halo-color": "#fff", "text-halo-width": 2 } })).reverse();
// The selected project is redrawn on top of everything, on both maps. Its filters are set in light().
const NONE = ["==", ["literal", 1], 2], RED = "#d7263d", BLUE = "#0b4f6c", GLOW = "#ffd23f", SITE = "#eda3ac", WALK = "#5b3cc4";
const line = (id, source, color, width) => ({ id, type: "line", source, filter: NONE, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width } });
const lcol = ["match", ["get", "l"], "m1", BLUE, RED];
// Walking ranges of the selected station: the closest one is darkest.
const WALKS = ["match", ["get", "t"], 5, "#4316b0", 10, "#8257e6", "#b9a2f5"];
const walk = () => ({ id: "walk", type: "fill", source: "walk", filter: NONE, paint: { "fill-color": WALKS, "fill-opacity": .5 } });
const walkEdge = () => [{ id: "walkline", type: "line", source: "walk", filter: NONE, layout: { "line-join": "round" }, paint: { "line-color": WALK, "line-width": ["match", ["get", "t"], 5, 3.5, 10, 2.5, 2] } },
  { id: "walkname", type: "symbol", source: "walk", filter: NONE, layout: { "symbol-placement": "line", "symbol-spacing": 420, "text-field": "", "text-font": ["Be Vietnam Pro", "sans-serif"], "text-size": 14, "text-pitch-alignment": "viewport", "text-max-angle": 60 }, paint: { "text-color": WALK, "text-halo-color": "#fff", "text-halo-width": 3 } }];
const top = all => [...walkEdge(), line("g-rail", "rail", GLOW, 14), line("g-line", "lines", GLOW, 14), line("g-open", "open", GLOW, 9),
  line("g-hit", "hit", GLOW, 12), line("h-hit", "hit", BLUE, 4),
  line("h-rail", "rail", ["match", ["get", "k"], "m1", BLUE, RED], 6), line("h-line", "lines", RED, 6), line("h-open", "open", RED, 3), ...names(), siteLayer("schools"), siteLayer("hospitals"), lmLayer(3), lmLayer(2), lmLayer(1),
  { id: "stop", type: "circle", source: "stations", minzoom: 13.6, filter: all ? ["has", "l"] : ["==", ["get", "l"], "m1"], paint: { "circle-radius": 5, "circle-color": "#fff", "circle-stroke-color": lcol, "circle-stroke-width": 3 } },
  { id: "stopname", type: "symbol", source: "stations", minzoom: 14.9, filter: all ? ["has", "l"] : ["==", ["get", "l"], "m1"], layout: { "text-field": ["get", "n"], "text-font": ["Be Vietnam Pro", "sans-serif"], "text-size": 14, "text-variable-anchor": ["top", "bottom", "left", "right"], "text-radial-offset": .8, "text-justify": "auto" }, paint: { "text-color": lcol, "text-halo-color": "#fff", "text-halo-width": 2.5 } }];
const border = () => ({ id: "border", type: "line", source: "edges", layout: { "line-join": "round" }, paint: { "line-color": "#0b4f6c", "line-width": 2, "line-opacity": .55, "line-dasharray": [4, 2] } });
const rail = f => ({ id: "rail" + (f ? "p" : ""), type: "line", source: "rail", filter: [f ? "!=" : "==", ["get", "k"], "m1"], paint: { "line-color": f ? "#d7263d" : "#0b4f6c", "line-width": 3, "line-dasharray": f ? [2, 1.4] : [1] } });
// Landmark icons: one white drawing per kind on a gold disc
const GOLD = "#8a5200", TEAL = "#00695c", CROSS = "#1a56c4", ICON = {
  hospital: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  school: "M1 9l11-5 11 5-11 5zM6 12v5c3 3 9 3 12 0v-5M21 10v6",
  tower: "M12 3v3M9 21V9l3-3 3 3v12zM6 21V13h3M18 21V13h-3M4 21h16", church: "M12 2v6M10 4h4M12 8l-4 5v8h8v-8zM8 15H4v6h16v-6h-4M12 21v-4", temple: "M3 9c4 0 7-2 9-5 2 3 5 5 9 5M5 9v4M19 9v4M2 15c3 0 4-1 5-2h10c1 1 2 2 5 2M6 15v6M18 15v6M4 21h16M12 15v6",
  civic: "M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18M3 18h18", museum: "M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18M3 18h18", shop: "M4 9l2-5h12l2 5zM5 9v12h14V9M10 21v-6h4v6", park: "M12 21v-8M12 15c-5 0-7-3-6-6 0-3 3-6 6-6s6 3 6 6c1 3-1 6-6 6M7 21h10",
  bridge: "M2 17h20M12 4v17M12 5L3 17M12 5l9 12M12 10l-5 7M12 10l5 7", flag: "M7 21V3M7 4h11l-3 4 3 4H7M4 21h7", walk: "M3 7c3-3 6 3 9 0s6 3 9 0M3 12c3-3 6 3 9 0s6 3 9 0M3 17c3-3 6 3 9 0s6 3 9 0" };
const svg = (k, bg = GOLD, px = 60) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-7 -7 38 38"><circle cx="12" cy="12" r="18" fill="${bg}" stroke="#fff" stroke-width="2"/><path d="${ICON[k]}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const icons = () => Promise.all(Object.keys(ICON).flatMap(k => [[k, k === "school" ? TEAL : k === "hospital" ? CROSS : GOLD], [k + "-on", RED]].map(async ([n, bg]) => { const i = new Image(60, 60); i.src = "data:image/svg+xml," + encodeURIComponent(svg(k, bg)); await i.decode(); for (const m of [A, B]) m.addImage(n, i, { pixelRatio: 2 }); })));
const LMZ = SMALL ? [0, 11, 14.8, 15.8] : [0, 11, 14.3, 15.3];
const lmLayer = r => ({ id: "lm" + r, type: "symbol", source: "landmarks", minzoom: LMZ[r], filter: ["==", ["get", "rank"], r],
  layout: { "visibility": "none", "icon-image": ["get", "icon"], "icon-allow-overlap": r === 1 && !SMALL, "text-field": ["get", "name_" + lang], "text-font": ["Be Vietnam Pro", "sans-serif"], "text-size": 13, "text-variable-anchor": ["left", "right", "top", "bottom"], "text-radial-offset": 1.35, "text-justify": "auto", "text-optional": true, "text-max-width": 9 },
  paint: { "text-color": GOLD, "text-halo-color": "#fff", "text-halo-width": 2.5 } });
// Schools and hospitals: one icon per kind. Planned ones only show on the planned side, in the full plan.
// id: the start of every id in the data file. size: icon size zoomed out and in. from, names: zoom where icons and names start.
const SITES = {
  schools: { id: "s-", icon: "school", color: TEAL, layer: "sch", size: [.6 * BIG, .9 * BIG], from: SMALL ? 14.4 : 13, names: 15, level: "lv", show: "showSch", note: c => t({ outline: "schOutline", listing: "schListing", plan: "schPlan" }[c.src]) },
  hospitals: { id: "h-", icon: "hospital", color: CROSS, layer: "hos", size: [.8 * BIG, BIG], from: 11, names: 14.3, level: "hv", show: "showHos", note: c => t(c.level === "plan" ? "hosPlan" : "hosNote") } };
const siteOf = id => Object.keys(SITES).find(k => id.startsWith(SITES[k].id)), SITEL = Object.values(SITES).map(g => g.layer);
const siteLayer = k => { const g = SITES[k]; return { id: g.layer, type: "symbol", source: k, minzoom: g.from, filter: ["!=", ["get", "level"], "plan"],
  layout: { "visibility": "none", "icon-image": g.icon, "icon-padding": 0, "icon-allow-overlap": k === "hospitals", "text-font": ["Be Vietnam Pro", "sans-serif"], "text-size": 12, "text-variable-anchor": ["left", "right", "top", "bottom"], "text-radial-offset": 1.2, "text-justify": "auto", "text-optional": true, "text-max-width": 9 },
  paint: { "text-color": g.color, "text-halo-color": "#fff", "text-halo-width": 2.5 } }; };
const EMPTY = { type: "FeatureCollection", features: [] };
const bigger = l => { if (SMALL && /^(bld|smp|prj|site)[23]$/.test(l.id)) l.layout = { visibility: "none" }; // turned on by layers(), once the rest is drawn
  const s = l.layout && l.layout["text-size"]; if (SMALL && s) l.layout["text-size"] = Array.isArray(s) ? s.map((v, i) => i > 3 && i % 2 === 0 ? v * BIG : v) : s * BIG; return l; };
const src = l => ({ version: 8, sources: Object.fromEntries(FILES.filter(f => f !== "plan" && f !== "stats").map(f => [f, fc(f)]).concat([["hit", { type: "geojson", data: EMPTY }], ["walk", { type: "geojson", data: D.walk || EMPTY }],
  ["city", { type: "vector", tiles: ["city://{z}/{x}/{y}"], minzoom: 10, maxzoom: 15, bounds: D.plan.bounds }]])), light: { anchor: "map", position: [1.3, 210, 40], intensity: .35 }, layers: l.map(bigger) });
const nowStyle = () => src([...base(), poly("water", "water", "#9cc9dc"), ...roads(), rail(0),
  { id: "area", type: "line", source: "zones", filter: ["!", ["has", "no"]], paint: { "line-color": "#0b4f6c", "line-width": 1, "line-opacity": .35 } }, border(),
  walk(), ...block("bld", "buildings", ["case", ["has", "l"], "#e0a030", ["has", "t"], "#c9b8a3", "#dcd8d0"], ["has", "h"], .95), ...top(false)]);
const planStyle = () => src([...base(), poly("zones", "zones", zcol, { op: .5 }), poly("water", "water", "#9cc9dc"),
  poly("open", "open", ["match", ["get", "k"], "park", "#a9d3a0", "wetland", "#8fc58a", "square", "#f7efe0", "#a9d3a0"], { f: ["!=", ["get", "k"], "lake"] }), poly("creek", "water", "#9cc9dc"), poly("lake", "open", "#7fb9d3", { f: ["==", ["get", "k"], "lake"] }),
  ...roads(), border(), { id: "zline", type: "line", source: "zones", paint: { "line-color": "#fff", "line-width": 2 } }, rail(0), rail(1),
  { id: "limit", type: "line", source: "lines", filter: ["==", ["get", "k"], "limit"], paint: { "line-color": "#d7263d", "line-width": 2, "line-dasharray": [3, 2] } },
  { id: "bridge", type: "line", source: "lines", filter: ["==", ["get", "k"], "bridge"], paint: { "line-color": "#d7263d", "line-width": 6 } },
  walk(), ...block("bld", "buildings", ["case", ["has", "l"], "#e0a030", ["has", "t"], "#c9b8a3", "#dcd8d0"], ["!", ["has", "x"]], .95),
  ...block("smp", "future", ["match", ["get", "z"], ...Object.entries(ZC).flat(), "#ccc"], ["==", ["get", "k"], "sample"], .5),
  ...block("site", "future", SITE, NONE, .9), ...block("prj", "future", "#d7263d", ["==", ["get", "k"], "project"], .95), ...top(true)]);

// ---- panel
const when = d => { if (!d) return t("nodate"); const [y, m] = d.split("-"); return m ? `${m}/${y}` : y; };
const row = (k, v) => v == null ? "" : `<dt>${t(k)}</dt><dd>${esc(v)}</dd>`;
const pname = p => p["name_" + lang];
const law = q => lang === "vi" ? q.source_vi : q.source, planOf = z => D.plan.areas.find(a => a.id === z.a).plan;
const stops = p => `<h3>${t(sel.stop ? "otherStops" : "stops")}</h3><p class="mute">${t("stopNote")}</p><ol class="stops ${p.line_key}">${D.plan.stations[p.line_key].map(s => `<li><button data-s="${esc(s.name)}" ${s.at ? "" : "disabled"} aria-current="${sel.stop === s.name}"><b>${esc(s.name)}</b><small>${esc(s["note_" + lang])}${s.at ? "" : ". " + t("off")}</small></button></li>`).join("")}</ol>`;
// Groups in the Locations tab. To add a kind of place, add it here with its texts. For one with its own data file and icon, also add it to SITES.
const PLACES = [
  { k: "lms", show: "showLm", n: () => D.landmarks.features.filter(local).length, list: sorted => `<ul class="lms">${sorted(D.landmarks.features.filter(local)).map(l => `<li><button data-l="${l.id}">${svg(l.icon, GOLD, 28)}<span>${esc(l["name_" + lang])}</span></button></li>`).join("")}</ul>` },
  { k: "hospitals", show: "showHos", n: () => built("hospitals"), list: sorted => `<ul class="lms">${sorted(D.hospitals.features.filter(local)).map(c => site(c)).join("")}</ul>` },
  { k: "schools", show: "showSch", n: () => built("schools"), list: sorted => Object.entries(t("lvs")).map(([k, n]) => [n, sorted(D.schools.features.filter(local)).filter(c => c.level === k)]).filter(([, l]) => l.length).map(([n, l]) => `<h4>${n}</h4><ul class="lms">${l.map(c => site(c)).join("")}</ul>`).join("") }];
const built = k => D[k].features.filter(f => local(f) && f.properties.level !== "plan").length;
$("#side").addEventListener("toggle", e => { const k = e.target.dataset.k; if (k) unfolded[e.target.open ? "add" : "delete"](k); }, true);
const TABS = { projects: "M4 21h16M6 21V10h5v11M11 21V4h7v17M14 8h1M14 12h1M14 16h1", nums: "M4 21V12h4v9M10 21V4h4v17M16 21V9h4v12", totals: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a3.5 3.5 0 010 6M18 14.5c3 .5 4 2.5 4 5.5", places: "M12 21c-5-6-7-8-7-11a7 7 0 0114 0c0 3-2 5-7 11M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5", guide: "M12 21a9 9 0 100-18 9 9 0 000 18M12 11v5M12 7.5v.5" };
const site = (c, min, g = SITES[siteOf(c.id)]) => `<li><button data-c="${c.id}">${svg(g.icon, g.color, 28)}<span>${esc(c["name_" + lang])}</span>${min ? `<small>${min} ${t("min")}</small>` : ""}</button></li>`;
function panel() {
  const s = $("#side"), back = `<button class="back" id="back">← ${t("all")}</button>`; let h;
  if (!sel) {
    const P = D.plan.projects.filter(mine).sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : 1), q = area.plan;
    const sorted = f => f.map(x => x.properties).sort((a, b) => a["name_" + lang].localeCompare(b["name_" + lang], "vi", { numeric: true })), chk = (id, on, k) => `<label class="chk"><input type="checkbox" id="${id}" ${on ? "checked" : ""}>${t(k)}</label>`;
    h = { // one section per tab
      projects: () => `<div id="works"></div><h3>${t("projects")}</h3><ul class="pr">${P.map(p => `<li><button data-p="${p.id}"><time>${when(p.date)}</time><span><b>${esc(pname(p))}</b><small>${t("s")[p.status]}</small></span></button></li>`).join("")}</ul>`,
      nums: () => `<section id="nums"></section>`,
      totals: () => `<h3>${esc(q["title_" + lang])}</h3><dl class="tot"><dt>${t("area")}</dt><dd>${nf(q.area_ha)}</dd><dt>${t("residents")}</dt><dd>${nf(q.residents)}</dd>${q.workers ? `<dt>${t("workers")}</dt><dd>${nf(q.workers)}</dd>` : ""}</dl><p>${esc(q["text_" + lang])}</p><h3>${t("source")}</h3><p><a href="${esc(q.url)}">${esc(law(q))}</a></p>`,
      places: () => `<p class="mute">${t("areaIn")} ${esc(area["places_" + lang])}</p>` + PLACES.map(g => `<section class="place"><h3>${t(g.k)}</h3><label class="chk"><input type="checkbox" data-show="${g.k}" ${show[g.k] ? "checked" : ""}>${t(g.show)}</label><details data-k="${g.k}" ${unfolded.has(g.k) ? "open" : ""}><summary>${t("seeAll")(g.n())}</summary>${g.list(sorted)}</details></section>`).join(""),
      guide: () => `<p>${t("intro")}</p><h3>${t("key")}</h3><ul class="key"><li><i style="background:#e0a030"></i>${t("k0")}</li><li><i style="background:${CROSS}"></i>${t("hospital")}</li><li><i style="background:${TEAL}"></i>${t("school")}</li><li><i style="background:#c9b8a3"></i>${t("k1")}</li><li><i style="background:#d7263d"></i>${t("k2")}</li><li><i style="background:${SITE}"></i>${t("k4")}</li><li><i style="background:#8f7fd188;outline:1px solid #8f7fd1"></i>${t("k3")}</li></ul>${chk("smp", sample, "showSample")}
        <h3>${t("about")}</h3><p class="mute">${t("aboutP")}</p><p class="mute">${t("checked")}: ${new Date(D.plan.checked + "T12:00").toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>` }[tab]();
  } else if (sel.p && sel.stop) {
    const p = sel.p, near = nearStop(), sites = ["hospitals", "schools"].map(nearSites), info = D.plan.stations[p.line_key].find(x => x.name === sel.stop), group = [[5, 0], [10, 5], [15, 10]].map(([to, from]) => [to, [near, ...sites].flat().filter(x => x.min <= to && x.min > from)]); // landmarks, then hospitals, then schools
    h = `<button class="back" data-p="${p.id}">← ${esc(pname(p).split(",")[0])}</button><h2>${esc(sel.stop)}</h2><p>${esc(info["note_" + lang])}</p><h3>${t("walkT")}</h3><p>${t("sum")(near.length, ...sites.map(l => l.length))}</p>
    <div class="walks">${group.map(([to, l]) => `<h4><i class="w${to}"></i>${t("w" + to)}</h4>${l.length ? `<ul class="lms">${l.map(x => x.c ? site(x.c, x.min) : `<li><button data-l="${x.l.id}">${svg(x.icon, GOLD, 28)}<span>${esc(x.l["name_" + lang])}</span><small>${x.min} ${t("min")}</small></button></li>`).join("")}</ul>` : `<p class="mute">${t("noLm")}</p>`}`).join("")}</div>
    <p class="note">${t("walkNote")}${p.line_key === "m2" ? " " + t("walkM2") : ""}</p>${stops(p)}`;
  } else if (sel.p) {
    const p = sel.p; h = back + `<h2>${esc(pname(p))}</h2><p>${esc(p["text_" + lang])}</p><dl>${row("status", t("s")[p.status])}${row(p.status === "open" ? "opened" : "finish", when(p.date))}${row("floors", p.floors)}${row("height", p.height && nf(p.height) + " m")}</dl>
    ${p.approx || p.height_note ? `<p class="note">${p.approx ? t("approx") : ""} ${p.height_note ? t("hnote") : ""}</p>` : ""}${p.line_key ? stops(p) : ""}<h3>${t("source")}</h3>${p.sources.map(x => `<p><a href="${esc(x.url)}">${esc(x.label)}</a></p>`).join("")}`;
  } else if (sel.l) {
    const l = sel.l; h = (sel.from ? `<button class="back" data-p="${sel.from.p}" data-s="${esc(sel.from.s)}">← ${esc(sel.from.s)}</button>` : back) + `<h2>${esc(l["name_" + lang])}</h2><p>${esc(l["text_" + lang])}</p>` + (l.sources.length ? `<h3>${t("source")}</h3>${l.sources.map(x => `<p><a href="${esc(x.url)}">${esc(x.label)}</a></p>`).join("")}` : "");
  } else if (sel.c) {
    const c = sel.c, g = SITES[siteOf(c.id)]; h = (sel.from ? `<button class="back" data-p="${sel.from.p}" data-s="${esc(sel.from.s)}">← ${esc(sel.from.s)}</button>` : back) + `<h2>${esc(c["name_" + lang])}</h2><p>${t(g.level)[c.level]}${c.level === "plan" ? "" : `, ${t("near")} ${esc(nearest([c.at]))}`}</p>${c["note_" + lang] ? `<p>${esc(c["note_" + lang])}</p>` : ""}${c.address ? `<dl>${row("address", c.address)}</dl>` : ""}<p class="note">${g.note(c)}</p>${c.sources ? `<h3>${t("source")}</h3>${c.sources.map(x => `<p><a href="${esc(x.url)}">${esc(x.label)}</a></p>`).join("")}` : ""}`;
  } else if (sel.z) {
    const z = sel.z; h = back + `<h2>${z.id === "lake" ? "" : t("zone") + " " + (z.no || z.id) + ": "}${esc(z["name_" + lang])}</h2>` + (z.no ? `<p>${esc(z["text_" + lang])}</p><dl>${row("zoneHa", nf(z.area_ha) + " ha")}${row("res", z.residents && nf(z.residents))}</dl><p class="note">${esc(planOf(z)["zone_note_" + lang])}</p><h3>${t("source")}</h3><p><a href="${esc(planOf(z).url)}">${esc(law(planOf(z)))}</a></p>` : z.max_floors ? `<dl>${row("maxf", z.max_floors)}${row("far", nf(z.far))}${row("res", z.residents ? nf(z.residents) : t("none"))}${row("wrk", nf(z.workers))}</dl>${/^2/.test(z.id) ? `<p>${t("z2")}</p>` : ""}<p class="note">${esc(planOf(z)["zone_note_" + lang])}</p><h3>${t("source")}</h3><p><a href="${esc(planOf(z).url)}">${esc(law(planOf(z)))}</a></p>` : `<p>${t("lakeNote")}</p>`);
  } else if (sel.s) h = back + `<h2>${t("sampleT")}</h2><p>${t("sampleP")}</p><dl>${row("zone", sel.s.z)}${row("height", "~" + Math.round(sel.s.h) + " m")}</dl><p class="note">${t("k3")}</p>`;
  else if (sel.r) h = back + `<h2>${esc(sel.r.n)}</h2><p>${t("street")}, ${t("near")} ${esc(nearest(sel.r.at))}</p>`;
  else if (sel.h) h = back + `<h2>${esc(sel.h.n)}</h2><p>${t("house")}, ${t("near")} ${esc(nearest([sel.at]))}</p><p class="note">${t("houseNote")}</p>`;
  else if (sel.o) {
    const o = sel.o; h = back + `<h2>${t("lot")} ${esc(o.code)}</h2><p>${esc(o["text_" + lang])}</p><dl>${row("newCode", o.new)}${row("lotArea", o.area && nf(o.area) + " m²")}${row("zone", o.zone)}</dl><p class="note">${t(o.at ? "lotApprox" : "lotZone")}</p><h3>${t("source")}</h3>${o.sources.map(x => `<p><a href="${esc(x.url)}">${esc(x.label)}</a></p>`).join("")}`;
  } else { const b = sel.b; h = back + `<h2>${esc(b.n || t("building"))}</h2><dl>${row("height", (b.s === "osm" ? "" : "~") + Math.round(b.h) + " m")}${row("floors", b.f)}</dl><p class="note">${t("h")[b.s]}</p>`; }
  s.innerHTML = h; s.scrollTop = 0; numbers(); works();
  $("#tabs").setAttribute("aria-label", t("tabsL")); $("#tabs").innerHTML = Object.entries(t("tabs")).map(([k, n]) => `<button data-tab="${k}" aria-pressed="${!sel && tab === k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TABS[k]}"/></svg>${n}</button>`).join("");
}
function numbers() { // today against the year on the slider, added up from data/stats.json
  const box = $("#nums"); if (!box) return;
  const Y = YEARS[step], S = D.stats[area.id], sum = (l, k) => l.reduce((a, x) => a + x[k], 0), done = D.plan.projects.filter(p => due(p) <= Y && S.projects[p.id]).map(p => S.projects[p.id]);
  const plus = [S.today, ...done, ...(Y === FULL ? [S.sample] : [])], tot = k => sum(plus, k) - (Y === FULL ? S.gone[k] : 0), land = S.land.filter(l => l.from <= Y).pop(), now = S.land[0];
  const dec = (v, d) => v.toLocaleString(lang === "vi" ? "vi-VN" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const rows = [["numB", S.today.n, tot("n"), 0, ""], ["numF", S.today.floor / 1e6, tot("floor") / 1e6, 2, t("mil")], ["numH", S.today.hsum / S.today.nh, tot("hsum") / tot("nh"), 1, "m"], ["numG", now.green, land.green, 0, "ha"], ["numW", now.water, land.water, 1, "ha"]];
  const diff = (a, b, d) => { const c = +b.toFixed(d) - +a.toFixed(d), x = dec(Math.abs(c), d); return +c.toFixed(d) === 0 ? t("same") : (b > a ? "+" : "−") + x; }, open = box.querySelector("details")?.open, q = area.plan;
  box.innerHTML = `<h3>${t("nums")}</h3><table><thead><tr><td></td><th scope="col">${t("now")}</th><th scope="col">${Y === FULL ? t("full") : step ? `${t("by")} ${Y}` : t("y0")}</th></tr></thead><tbody>${rows.map(([k, a, b, d, u]) => `<tr><th scope="row">${t(k)}${u ? `<small>${u}</small>` : ""}</th><td>${dec(a, d)}</td><td><b>${dec(b, d)}</b><small>${diff(a, b, d)}</small></td></tr>`).join("")}</tbody></table>
  <p class="mute">${esc(q["num_note_" + lang])} ${Y === FULL && q.floor_area_m2 ? t("numFull") + " " + t("numPlan")(dec(q.floor_area_m2 / 1e6, 2), dec(q.green_ha, 1), dec(q.water_ha, 1)) : ""}</p><details ${open ? "open" : ""}><summary>${t("numHow")}</summary><p class="mute">${t("numHowP")}</p></details>`;
}
// ---- highlight
const onFoot = k => (D.walk.near[sel.p.line_key + "|" + sel.stop] || []).filter(([id]) => siteOf(id) === k); // no kind: landmarks
const nearSites = k => onFoot(k).map(([id, m]) => ({ min: Math.max(1, Math.ceil(m / 80)), c: D[k].features.find(f => f.properties.id === id).properties }));
const nearStop = () => onFoot().map(([id, m]) => ({ min: Math.max(1, Math.ceil(m / 80)), l: D.plan.landmarks.find(x => x.id === id), icon: D.landmarks.features.find(f => f.properties.id === id).properties.icon }));
let here = []; // a pin on the house or lot that was searched
function light() {
  const p = sel && sel.p, id = p ? p.id : "", key = p && p.line_key, stop = sel && sel.stop;
  for (const m of [A, B]) {
    for (const h of ["g", "h"]) { m.setFilter(h + "-rail", key ? ["==", ["get", "k"], key] : NONE); m.setFilter(h + "-line", p ? ["==", ["get", "id"], id] : NONE); m.setFilter(h + "-open", p ? ["==", ["get", "id"], id] : NONE); }
    const f = key ? ["==", ["get", "l"], key] : m === B ? ["has", "l"] : ["==", ["get", "l"], "m1"];
    for (const l of ["stop", "stopname"]) { m.setFilter(l, f); m.setLayerZoomRange(l, key ? 0 : l === "stop" ? 13.6 : 14.9, 24); }
    m.setPaintProperty("stop", "circle-radius", key ? ["case", ["==", ["get", "n"], stop || ""], 11, 7] : 5);
    m.setPaintProperty("stop", "circle-color", ["case", ["==", ["get", "n"], stop || ""], GLOW, "#fff"]);
  }
  const reach = key && stop ? nearStop().map(x => x.l.id) : null, area = reach ? ["all", ["==", ["get", "l"], key], ["==", ["get", "n"], stop]] : NONE;
  for (const m of [A, B]) { for (const [l, k] of [["walk", "ring"], ["walkline", "edge"], ["walkname", "edge"]]) m.setFilter(l, reach ? [...area, ["==", ["get", "k"], k]] : NONE); m.setLayoutProperty("walkname", "text-field", ["concat", ["to-string", ["get", "t"]], " " + t("min")]); }
  const L = sel && sel.l ? sel.l.id : "";
  for (const m of [A, B]) for (const r of [1, 2, 3]) {
    m.setLayoutProperty("lm" + r, "visibility", reach || show.lms && !key ? "visible" : "none");
    m.setFilter("lm" + r, ["all", ["==", ["get", "rank"], r], ...(reach ? [["in", ["get", "id"], ["literal", reach]]] : [])]); m.setLayerZoomRange("lm" + r, reach ? 0 : LMZ[r], 24); m.setLayoutProperty("lm" + r, "icon-allow-overlap", !!reach || r === 1 && !SMALL); m.setLayoutProperty("lm" + r, "text-field", ["get", "name_" + lang]);
    m.setLayoutProperty("lm" + r, "icon-image", ["case", ["==", ["get", "id"], L], ["concat", ["get", "icon"], "-on"], ["get", "icon"]]); m.setLayoutProperty("lm" + r, "icon-size", ["case", ["==", ["get", "id"], L], 1.4, BIG]);
  }
  const C = ["==", ["get", "id"], sel && sel.c ? sel.c.id : ""];
  for (const [k, g] of Object.entries(SITES)) {
    const only = reach && nearSites(k).map(x => x.c.id);
    for (const m of [A, B]) {
      const put = (n, v) => m.setLayoutProperty(g.layer, n, v);
      put("visibility", show[k] && (reach || !key) ? "visible" : "none"); m.setLayerZoomRange(g.layer, reach ? 0 : g.from, 24);
      m.setFilter(g.layer, only ? ["in", ["get", "id"], ["literal", only]] : m === B && YEARS[step] === FULL ? null : ["!=", ["get", "level"], "plan"]);
      put("icon-image", ["case", C, g.icon + "-on", g.icon]); put("symbol-sort-key", ["case", C, 0, 1]); put("icon-size", ["interpolate", ["linear"], ["zoom"], 14, ["case", C, 1.2, g.size[0]], 16, ["case", C, 1.4, g.size[1]]]);
      put("text-field", ["step", ["zoom"], "", g.names, ["get", "name_" + lang]]);
    }
  }
  for (const m of [A, B]) { m.getSource("hit").setData(sel && sel.hit || EMPTY); for (const l of ["g-hit", "h-hit"]) m.setFilter(l, sel && sel.hit ? null : NONE); }
  here.forEach(m => m.remove()); here = sel && sel.at ? [A, B].map(m => { const e = document.createElement("div"); e.className = "here"; return new maplibregl.Marker({ element: e, anchor: "bottom" }).setLngLat(sel.at).addTo(m); }) : [];
  B.setPaintProperty("zones", "fill-opacity", p ? .22 : YEARS[step] < FULL ? .28 : .5);
  for (const d of [2, 3]) { const t = d === 2 ? "fill" : "fill-extrusion"; B.setPaintProperty("smp" + d, t + "-opacity", !p ? .5 : id === "lotte" ? .4 : .12); B.setPaintProperty("prj" + d, t + "-color", p ? ["case", ["==", ["get", "id"], id], RED, "#e3b3b8"] : RED); }
  $("#stage").classList.toggle("metro", !!key);
  $$(".pin").forEach(e => { e.classList.toggle("on", e.dataset.id === id); e.classList.toggle("dim", !!p && e.dataset.id !== id); });
}
const lineOf = k => (D.plan.projects.find(p => p.line_key && p.line_key === k) || {}).id;
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function frame(p) { // bring a line or outline fully into view
  const src = p.line_key ? D.rail.features.filter(f => f.properties.k === p.line_key) : [...D.lines.features, ...D.open.features].filter(f => f.properties.id === p.id);
  return src.length > 0 && fit(src);
}
function fit(src) {
  const q = Math.min(70, $("#stage").clientWidth / 8), b = new maplibregl.LngLatBounds(); src.forEach(f => f.geometry.coordinates.flat(9).forEach((v, i, a) => i % 2 || b.extend([v, a[i + 1]])));
  A.fitBounds(b, { padding: { top: q, left: q, right: q, bottom: Math.min(q + $("#foot").offsetHeight, $("#stage").clientHeight * .5) }, pitch: A.getPitch(), bearing: A.getBearing(), maxZoom: 16, duration: calm() ? 0 : 1200 }); return true;
}
async function goStop(n) {
  const s = D.plan.stations[sel.p.line_key].find(x => x.name === n); if (!s || !s.at) return;
  if (!D.walk) { const p = sel.p; try { await need("walk"); } catch (e) { return console.error(e); } if (!sel || sel.p !== p || !A) return; }
  for (const m of [A, B]) if (!m.walks) { m.walks = true; m.getSource("walk").setData(D.walk); } // walking ranges load with the first station
  sel.stop = n; if (level !== 1) sheet(1); panel(); light();
  // 15 minutes is at most 1.2 km, so fit a circle of that size into the free part of the map
  const st = $("#stage"), foot = mode === "now" ? 0 : $("#foot").offsetHeight, room = Math.min(st.clientWidth, (st.clientHeight - foot) * (dim === 3 ? 1.5 : 1));
  A.easeTo({ center: s.at, zoom: Math.log2(room * 78271.5 * Math.cos(s.at[1] * Math.PI / 180) / 2300), offset: [0, -foot / 2], duration: calm() ? 0 : 1200 });
}
function pickL(id, fly) {
  const l = D.plan.landmarks.find(x => x.id === id); if (!l) return; const from = sel && sel.stop ? { p: sel.p.id, s: sel.stop } : null; show.lms = true; pick({ l, from });
  if (fly) A.flyTo({ center: l.at, zoom: Math.max(A.getZoom(), 15.6), duration: calm() ? 0 : 1200 });
}
function pickC(id, fly) {
  const k = siteOf(id), f = D[k].features.find(x => x.properties.id === id); if (!f) return; const at = f.geometry.coordinates, from = sel && sel.stop ? { p: sel.p.id, s: sel.stop } : null; show[k] = true;
  if (f.properties.level === "plan") { if (mode === "now") set("mode", "plan"); if (YEARS[step] < FULL) year(YEARS.length - 1); }
  pick({ c: { ...f.properties, at }, from });
  if (fly) A.flyTo({ center: at, zoom: Math.max(A.getZoom(), 16), duration: calm() ? 0 : 1200 });
}
// ---- phones: the panel is a sheet with three heights. 0 shows search and tabs, 1 about half, 2 nearly all of the screen.
let level = 0;
const heights = () => { const H = $("main").clientHeight, low = $("#grab").offsetHeight + $("#find").offsetHeight + ($("#tabs").offsetHeight || 49); return [low, Math.max(low, Math.round(H * .46)), Math.max(low, H - 48)]; };
function sheet(n) {
  if (!phone.matches) return; level = n; const h = heights(), css = $("main").style, was = $("#stage").clientHeight;
  css.setProperty("--sheet", h[n] + "px"); if (n < 2) css.setProperty("--map", h[n] + "px"); // the tallest sheet only covers the map, which keeps its size
  $("#grab").setAttribute("aria-expanded", n === 2); if (A && B && $("#stage").clientHeight !== was) { A.resize(); B.resize(); }
}
{ const g = $("#grab"), box = $("#panel"); let from = null, moved = 0;
  g.addEventListener("pointerdown", e => { g.setPointerCapture(e.pointerId); from = { y: e.clientY, h: box.offsetHeight }; moved = 0; });
  g.addEventListener("pointermove", e => { if (!from) return; moved = from.y - e.clientY; if (Math.abs(moved) < 6) return; box.classList.add("drag"); const h = heights(); $("main").style.setProperty("--sheet", Math.min(h[2], Math.max(h[0], from.h + moved)) + "px"); });
  const drop = e => { if (!from) return; const end = from.h + moved, h = heights(); from = null; box.classList.remove("drag"); if (Math.abs(moved) < 6) { moved = 0; return; }
    const near = h.reduce((b, v, i) => Math.abs(v - end) < Math.abs(h[b] - end) ? i : b, 0); sheet(near === level && Math.abs(moved) > 40 ? Math.min(2, Math.max(0, level + Math.sign(moved))) : near); };
  g.addEventListener("pointerup", drop); g.addEventListener("pointercancel", drop);
  g.addEventListener("click", () => { if (Math.abs(moved) < 6) sheet(level === 1 ? 2 : 1); moved = 0; }); }
addEventListener("resize", () => sheet(level)); phone.addEventListener("change", () => { if (!phone.matches && A) { A.resize(); B.resize(); } });
// Typing needs room for the results above the keyboard.
$("#q").addEventListener("focus", () => { if (phone.matches) { sheet(2); setTimeout(() => scrollTo(0, 0), 300); } });
$("#q").addEventListener("blur", () => { if (phone.matches && !$("#q").value) sheet(sel ? 1 : 0); });
const pick = v => { if (v && level !== 1) sheet(1); const side = $("#side"); if (!sel) kept = side.scrollTop; sel = v; panel(); light(); if (!v) side.scrollTop = kept; }; // going back returns to the same place in the list
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; tab = b.dataset.tab; kept = 0; const had = sel; sel = null; panel(); if (!level) sheet(1); if (had) light(); $(`#tabs [data-tab=${tab}]`).focus(); });
function pickP(id, stop) {
  const p = D.plan.projects.find(x => x.id === id); if (!p) return;
  if (mode === "now" && p.status !== "open") set("mode", "plan");
  if (!shown(p)) year(YEARS.findIndex(y => due(p) <= y));
  pick({ p });
  if (stop) goStop(stop); else if (!frame(p)) A.flyTo({ center: p.at, zoom: Math.max(A.getZoom(), 15.4), duration: calm() ? 0 : 1200 });
}
$("#side").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; b.id === "back" ? pick(null) : b.dataset.p && b.dataset.s ? pickP(b.dataset.p, b.dataset.s) : b.dataset.l ? pickL(b.dataset.l, true) : b.dataset.c ? pickC(b.dataset.c, true) : b.dataset.s ? goStop(b.dataset.s) : pickP(b.dataset.p); });
$("#side").addEventListener("change", e => { if (e.target.dataset.show) { show[e.target.dataset.show] = e.target.checked; light(); } if (e.target.id === "smp") { sample = e.target.checked; layers(); } });

// ---- year slider
const due = p => p.status === "open" ? 0 : p.date ? +p.date.slice(0, 4) : FULL;
const shown = p => due(p) <= YEARS[step] || p.status === "building";
function time() {
  const Y = YEARS[step], P = D.plan.projects, ids = f => ["in", ["get", "id"], ["literal", P.filter(f).map(p => p.id)]];
  const done = ids(p => due(p) <= Y), going = ids(p => due(p) > Y && p.status === "building"), project = ["==", ["get", "k"], "project"];
  for (const d of [2, 3]) {
    B.setFilter("bld" + d, Y === FULL ? ["!", ["has", "x"]] : null); // buildings in the way only go with undated blocks
    B.setFilter("prj" + d, ["all", project, done]);
    B.setFilter("site" + d, ["all", going, ["!", ["has", "b"]]]); // the ground floor of an unfinished project, drawn low and pale
  }
  B.setPaintProperty("site3", "fill-extrusion-height", 5);
  B.setFilter("bridge", ["all", ["==", ["get", "k"], "bridge"], ["any", done, going]]); B.setPaintProperty("bridge", "line-color", ["case", done, RED, SITE]);
  B.setFilter("limit", Y === FULL ? ["==", ["get", "k"], "limit"] : NONE);
  const open = [">=", Y, ["coalesce", ["get", "due"], ["case", ["==", ["get", "k"], "square"], 2027, FULL]]];
  B.setFilter("open", ["all", ["!=", ["get", "k"], "lake"], open]); B.setFilter("lake", ["all", ["==", ["get", "k"], "lake"], open]);
  B.setPaintProperty("railp", "line-dasharray", Y >= 2030 ? [1] : [2, 1.4]);
  $$(".pin").forEach(e => { const p = P.find(x => x.id === e.dataset.id); e.classList.toggle("later", !shown(p)); e.classList.toggle("going", Y < FULL && due(p) > Y); e.classList.toggle("done", Y < FULL && due(p) <= Y); });
  const name = i => i === 0 ? t("y0") : YEARS[i] === FULL ? t("full") : String(YEARS[i]), N = P.filter(p => mine(p) && p.status !== "open");
  $("#ticks").innerHTML = YEARS.map((y, i) => `<button data-i="${i}" tabindex="-1" ${i === step ? 'class="on"' : ""}>${SMALL && y === FULL ? t("fullS") : name(i)}</button>`).join("");
  $("#year").value = step; $("#year").setAttribute("aria-valuetext", name(step));
  $("#count").textContent = Y === FULL ? t("countFull") : t("count")(N.filter(p => due(p) <= Y).length, N.filter(p => due(p) > Y && p.status === "building").length);
  $(".tag.r").textContent = Y === FULL ? t("plan") : step ? `${t("by")} ${Y}` : t("sites");
  numbers(); works(); layers();
}
const brief = p => p["brief_" + lang] || SHORT[lang][p.id] || BRIEF[lang][p.id] || pname(p);
function works() { // names the projects behind the count on the slider, at the top of the side panel
  const box = $("#works"); if (!box) return;
  const Y = YEARS[step], P = D.plan.projects.filter(p => mine(p) && p.status !== "open").sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : 1), done = P.filter(p => due(p) <= Y && p.date), going = P.filter(p => due(p) > Y && p.status === "building");
  const list = (head, l, note) => `<div><h4>${head}</h4>${l.length ? `<ul>${l.map(p => `<li><button data-p="${p.id}"><span>${esc(brief(p))}</span><small>${note(p)}</small></button></li>`).join("")}</ul>` : `<p>${t("none0")}</p>`}</div>`;
  const date = p => when(p.date), soon = p => p.date ? t("dueBy")(when(p.date)) : t("nodate");
  const html = Y === FULL ? list(t("dated"), done, date) + list(t("undated"), P.filter(p => !p.date), p => t("s")[p.status].split(",")[0]) : (step ? list(t("fin")(Y), done, date) + list(t("bld"), going, soon) : list(t("bldNow"), going, soon));
  box.innerHTML = html;
}
function year(i) { step = i; time(); if (sel && (sel.p && !shown(sel.p) || (sel.s || sel.c && sel.c.level === "plan") && YEARS[step] < FULL)) pick(null); else light(); }
function slide(i) { // moving the slider by hand brings the project list back into view
  if ($("#q").value) { $("#q").value = ""; search(); }
  const move = !/projects|nums/.test(tab); if (move) tab = "projects"; // these two tabs follow the year
  year(i); if (sel) { kept = 0; sel = null; panel(); light(); } else if (move) panel();
  const side = $("#side"), list = $("#works"); if (list && side.scrollTop > list.offsetHeight) side.scrollTop = 0;
}
$("#year").addEventListener("input", e => slide(+e.target.value));
$("#ticks").addEventListener("click", e => e.target.dataset.i && slide(+e.target.dataset.i));

// ---- search
const fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
const metres = (a, b) => Math.hypot((a[0] - b[0]) * 109400, (a[1] - b[1]) * 110600);
const nearest = at => D.plan.landmarks.reduce((m, l) => { const d = Math.min(...at.map(p => metres(p, l.at))); return d < m.d ? { d, l } : m; }, { d: 1e9 }).l["name_" + lang];
const ring = g => g.type === "Polygon" ? g.coordinates[0] : g.coordinates.flat(2);
let index, found = [], cur = 0, houses;
// The same street name can exist in several places, so pieces more than 500 m apart become separate results.
function streets() {
  const by = new Map(), out = [];
  for (const f of D.find.streets) { const c = f.geometry.coordinates, at = [c[0]]; for (let i = 1; i < c.length; i++) { const n = Math.ceil(metres(c[i - 1], c[i]) / 100); for (let j = 1; j <= n; j++) at.push([0, 1].map(k => c[i - 1][k] + (c[i][k] - c[i - 1][k]) * j / n)); } const n = f.properties.n; by.has(n) || by.set(n, []); by.get(n).push({ fs: [f], at }); }
  for (const [n, parts] of by) {
    let groups = [];
    for (const p of parts) { const touch = groups.filter(g => g.at.some(a => p.at.some(b => metres(a, b) < 500))); groups = groups.filter(g => !touch.includes(g)); groups.push({ fs: [p, ...touch].flatMap(g => g.fs), at: [p, ...touch].flatMap(g => g.at) }); }
    groups.forEach(g => out.push({ n, ...g }));
  }
  return out;
}
// House numbers, streets and named buildings are only needed for searching, so they load the first time the search box is used.
const street = s => fold(s).replace(/^((duong|d|dg|pho|so|street|st) )+(?=.)/, "").replace(/(.) (street|st|road|rd)$/, "$1");
const load = () => { houses ||= Promise.all([need("addresses"), need("find")]).then(([d]) => { index = null; houses = Object.entries(d).map(([n, v]) => ({ n, k: street(n), v })); search(); }).catch(e => { console.error(e); houses = null; }); };
const goto = at => A.flyTo({ center: at, zoom: Math.max(A.getZoom(), 17), duration: calm() ? 0 : 1200 });
function address(text) { // "72 Nguyễn Cơ Thạch, Quận 2" gives the house, or the closest numbers known on that street
  const m = /^\s*(?:số\s+|so\s+)?(\d+[a-z]{0,2}(?:\s?[\/-]\s?\d+[a-z]{0,2})*)[\s,]+([^,]+)/i.exec(text); if (!m) return null;
  const num = m[1].replace(/\s/g, "").toUpperCase().replace(/^0+(?=\d)/, ""), rest = street(m[2].replace(/\s(quận|quan|phường|phuong|q\.|p\.|district|ward)\s.*$/i, "")); if (!rest) return null;
  const hits = [], S = Array.isArray(houses) ? houses.filter(s => s.k === rest) : [], T = S.length || rest.length < 3 || !Array.isArray(houses) ? S : houses.filter(s => s.k.startsWith(rest)).slice(0, 4);
  for (const s of T) {
    const at = v => ({ label: () => `${v[0]} ${s.n}`, go: () => { pick({ h: { n: `${v[0]} ${s.n}` }, at: [v[1], v[2]] }); goto([v[1], v[2]]); } });
    const same = s.v.filter(v => v[0] === num), range = same.length ? same : s.v.filter(v => v[0].includes("-") && v[0].split("-").includes(num));
    if (range.length) range.slice(0, 2).forEach(v => hits.push({ ...at(v), sub: () => t("house") }));
    else [...s.v].sort((a, b) => Math.abs(parseInt(a[0]) - parseInt(num)) - Math.abs(parseInt(b[0]) - parseInt(num))).slice(0, 2).forEach(v => hits.push({ ...at(v), sub: () => t("nearTo")(num) }));
  }
  return { hits, rest };
}
function build() {
  const add = (k, names, label, sub, go) => index.push({ k, keys: names.filter(Boolean).map(fold), label, sub, go }); index = [];
  const both = o => [o.name_en, o.name_vi];
  for (const l of D.plan.landmarks) add(0, both(l), () => l["name_" + lang], () => t("landmark"), () => pickL(l.id, true));
  for (const p of D.plan.projects) add(1, [...both(p), SHORT.en[p.id], SHORT.vi[p.id], p.brief_en, p.brief_vi], () => pname(p), () => `${t("project")}, ${t("s")[p.status].toLowerCase()}`, () => pickP(p.id));
  for (const p of D.plan.projects) if (p.line_key) for (const s of D.plan.stations[p.line_key]) add(2, [s.name], () => s.name, () => `${t("station")}, ${pname(p)}${s.at ? "" : ". " + t("off")}`, () => pickP(p.id, s.at && s.name));
  for (const o of D.plan.lots) { const c = fold(o.code), f = D.zones.features.find(x => x.properties.id === o.zone); add(0, [o.code, "lot " + c, "lo " + c, "lo dat " + c, o.new], () => `${t("lot")} ${o.code}`, () => `${t("zone")} ${o.zone}. ${o["text_" + lang]}`, () => { if (mode === "now") set("mode", "plan"); pick(o.at ? { o, at: o.at } : { o, hit: f }); o.at ? goto(o.at) : fit([f]); }); }
  for (const f of D.zones.features) { const z = f.properties; add(3, [...both(z), "zone " + (z.no || z.id), "khu " + (z.no || z.id)], () => z["name_" + lang], () => `${t("zone")}${z.id === "lake" ? "" : " " + (z.no || z.id)}, ${D.plan.areas.find(a => a.id === z.a)["name_" + lang]}`, () => { if (mode === "now") set("mode", "plan"); pick({ z, hit: f }); fit([f]); }); }
  if (D.find) for (const s of streets()) add(4, [s.n], () => s.n, () => `${t("street")}, ${t("near")} ${nearest(s.at)}`, () => { pick({ r: s, hit: { type: "FeatureCollection", features: s.fs } }); fit(s.fs); });
  const taken = new Set();
  for (const f of D.schools.features) { const c = f.properties, vi = fold(c.name_vi), at = f.geometry.coordinates, long = vi.replace("thcs", "trung hoc co so").replace("thpt", "trung hoc pho thong"); for (const n of [vi, long, "truong " + long, fold(c.name_en)]) taken.add(n);
    add(3, [vi, long, "truong " + vi, "truong " + long, c.name_en], () => c["name_" + lang], () => c.level === "plan" ? t("lv").plan : `${t("lv")[c.level]}, ${t("near")} ${nearest([at])}`, () => pickC(c.id, true)); }
  for (const f of D.hospitals.features) { const c = f.properties; add(0, [...both(c), ...(c.alt || [])], () => c["name_" + lang], () => t("hv")[c.level] + (c.address ? ", " + c.address : ""), () => pickC(c.id, true)); }
  if (D.find) for (const f of D.find.buildings) { const b = f.properties; if (b.n && !b.l && !taken.has(fold(b.n)) && !(/^(truong|benh vien|phong kham da khoa quoc te|vinmec)\b/.test(fold(b.n)) && [...D.schools.features, ...D.hospitals.features].some(c => metres(c.geometry.coordinates, ring(f.geometry)[0]) < 120))) add(5, [b.n], () => b.n, () => `${t("building")}, ${t("near")} ${nearest(ring(f.geometry))}`, () => { if (mode === "plan" && b.x && YEARS[step] === FULL) set("mode", "now"); pick({ b, hit: f }); fit([f]); }); }
}
function search() {
  const q = fold($("#q").value), on = q.length > 0, box = $("#hits"); if (on && !index) build(); if (on) load(); const house = on && address($("#q").value);
  const alt = q.replace(/^(duong|pho|ga) (?=.)/, "").replace(/ (street|road|st|station)$/, ""), words = [q, alt, ...(house && !house.hits.length ? [house.rest] : [])], score = k => Math.min(...words.map(s => k.startsWith(s) ? 0 : k.includes(" " + s) ? 1 : s.length > 2 && s.split(" ").every(w => (" " + k).includes(" " + w)) ? 2 : 9));
  found = on ? index.map(e => ({ e, s: Math.min(...e.keys.map(score)) })).filter(x => x.s < 9).sort((a, b) => a.s - b.s || a.e.k - b.e.k || a.e.keys[0].length - b.e.keys[0].length).map(x => house && x.e.k === 4 && !house.hits.length && x.s < 9 && !x.e.keys[0].includes(q) ? { ...x.e, sub: () => t("noNum") } : x.e) : [];
  if (house) found.unshift(...house.hits); found = found.slice(0, 12);
  cur = 0; box.hidden = !on; $("#side").hidden = $("#tabs").hidden = on; $("#q").setAttribute("aria-expanded", on);
  box.innerHTML = found.length ? found.map((e, i) => `<li role="option" id="hit${i}" data-i="${i}"><b>${esc(e.label())}</b><small>${esc(e.sub())}</small></li>`).join("") : on ? `<li class="none" role="status">${t("nohit")}</li>` : ""; box.scrollTop = 0; mark();
}
function mark() { $$("#hits [role=option]").forEach((e, i) => { e.setAttribute("aria-selected", i === cur); if (i === cur) e.scrollIntoView({ block: "nearest" }); }); found.length ? $("#q").setAttribute("aria-activedescendant", "hit" + cur) : $("#q").removeAttribute("aria-activedescendant"); }
function take(i) { const e = found[i]; if (!e) return; $("#q").value = ""; $("#q").blur(); search(); e.go(); }
$("#q").addEventListener("focus", load);
$("#q").addEventListener("input", search);
$("#q").addEventListener("keydown", e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && found.length) { cur = (cur + d + found.length) % found.length; mark(); e.preventDefault(); } if (e.key === "Enter" && !e.isComposing) take(cur); if (e.key === "Escape") { $("#q").value = ""; search(); } });
$("#hits").addEventListener("click", e => { const l = e.target.closest("[data-i]"); if (l) take(+l.dataset.i); });

// ---- controls
function layers() {
  const idle = SMALL && (mode === "plan" ? A : mode === "now" ? B : null); // phones drop the buildings of a map that is not showing, to save memory
  for (const m of [A, B]) for (const l of m.getStyle().layers) { const k = /^(bld|smp|prj|site)([23])$/.exec(l.id); if (k) m.setLayoutProperty(l.id, "visibility", m !== idle && +k[2] === dim && (k[1] !== "smp" || sample && YEARS[step] === FULL) ? "visible" : "none"); }
}
function wipe() {
  const x = mode === "now" ? 1 : mode === "plan" ? 0 : split;
  $("#b").style.clipPath = `inset(0 0 0 ${x * 100}%)`; $("#a").style.clipPath = `inset(0 ${(1 - x) * 100}% 0 0)`;
  $("#bar").style.left = split * 100 + "%"; $("#bar").setAttribute("aria-valuenow", Math.round(split * 100)); $("#stage").dataset.mode = mode;
}
const press = (k, v) => $$(`#${k} button`).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === String(v)));
function set(k, v) {
  press(k, v);
  if (k === "mode") { mode = v; wipe(); if (SMALL) layers(); }
  if (k === "dim") { dim = +v; layers(); A.dragRotate[dim === 3 ? "enable" : "disable"](); B.dragRotate[dim === 3 ? "enable" : "disable"](); A.easeTo({ pitch: dim === 3 ? 55 : 0, bearing: dim === 3 ? -18 : 0, duration: 600 }); }
  if (k === "lang") { lang = v; try { localStorage.setItem("lang", v); } catch { } words(); }
}
function words() { document.documentElement.lang = lang; $$("[data-t]").forEach(e => e.textContent = t(e.dataset.t)); $$("[data-a]").forEach(e => e.setAttribute("aria-label", t(e.dataset.a))); $("#q").placeholder = t("find"); if (area) { choices(); panel(); marks(); time(); search(); } }
const SHORT = { en: { square: "Central square", admin: "Administrative centre", ifc99: "99-storey tower", bridge4: "Thủ Thiêm 4 bridge" }, vi: { square: "Quảng trường", admin: "Trung tâm hành chính", ifc99: "Tháp 99 tầng", bridge4: "Cầu Thủ Thiêm 4" } };
const BRIEF = { en: { footbridge: "Footbridge", theatre: "Performance centre", metro2: "Metro Line 2", empire88: "Empire 88 tower", lots3: "Four lots in zone 3", bridge3: "Thủ Thiêm 3 bridge", lotte: "Lotte Eco Smart City", lot112: "Lot 1-12" }, vi: { footbridge: "Cầu đi bộ", theatre: "Trung tâm biểu diễn", metro2: "Metro số 2", empire88: "Tháp Empire 88", lots3: "Bốn lô khu số 3", bridge3: "Cầu Thủ Thiêm 3", lotte: "Lotte Eco Smart City", lot112: "Lô 1-12" } };
let made = [];
function marks() {
  made.forEach(m => m.remove()); made = [];
  const put = (m, at, el, o) => made.push(new maplibregl.Marker({ element: el, ...o }).setLngLat(at).addTo(m));
  const lab = (s, c = "lab") => { const e = document.createElement("div"); e.className = c; e.textContent = s; return e; };
  for (const f of D.zones.features) { const z = f.properties; if (z.x) put(B, [z.x, z.y], lab(`${z.no || z.id}. ${z["name_" + lang]}`, "lab minor")); }
  const names = SHORT[lang];
  for (const p of D.plan.projects) { if (p.line_key) continue; const e = document.createElement("button"); e.className = `pin ${p.status}${names[p.id] || p.label ? " main" : ""}`; e.dataset.id = p.id; e.textContent = p["label_" + lang] || names[p.id] || (p["brief_" + lang] || pname(p)).split(",")[0]; e.addEventListener("click", v => { v.stopPropagation(); pickP(p.id); }); put(B, p.at, e, { anchor: p.anchor || { admin: "left", ifc99: "right", square: "top" }[p.id] || "bottom" }); }
  light();
}
for (const k of ["mode", "dim", "lang"]) $("#" + k).addEventListener("click", e => e.target.dataset.v && A && set(k, e.target.dataset.v));
const bar = $("#bar");
bar.addEventListener("pointerdown", e => { bar.setPointerCapture(e.pointerId); e.preventDefault(); bar.focus(); });
bar.addEventListener("pointermove", e => { if (!bar.hasPointerCapture(e.pointerId)) return; const r = $("#stage").getBoundingClientRect(); split = Math.min(.97, Math.max(.03, (e.clientX - r.left) / r.width)); wipe(); });
bar.addEventListener("keydown", e => { const d = { ArrowLeft: -.04, ArrowRight: .04 }[e.key]; if (d) { split = Math.min(.97, Math.max(.03, split + d)); wipe(); e.preventDefault(); } });

// ---- start
async function get(n, tick) {
  const r = await fetch(`data/${n}.json`); if (!r.ok) throw Error(n);
  const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); tick(value.length); }
  D[n] = JSON.parse(await new Blob(parts).text());
}
async function start() {
  words(); sheet(0); const tiles = fetch("data/tiles/index.json").then(r => r.ok ? r.json() : Promise.reject(Error("tiles"))); tiles.catch(() => 0); await document.fonts.load("400 16px 'Be Vietnam Pro'", "Đường Hữu").catch(() => 0); let got = 0; const tick = n => { got += n; $("#pct").textContent = (got / 1048576).toFixed(1) + " MB"; };
  await Promise.all(FILES.map(n => get(n, tick))); D.tiles = Object.fromEntries(Object.entries(await tiles).map(([z, l]) => [z, new Set(l)]));
  area = D.plan.areas.find(a => "#" + a.id === location.hash) || D.plan.areas[0]; choices();
  const wide = $("#stage").clientWidth > 640;
  await draw({ center: area.view, zoom: wide ? 14.35 : phone.matches ? 13.75 : 13.6, pitch: SMALL ? 45 : 55, bearing: -18 });
}
// ---- choosing an area
// Phones can take the drawing memory away from a page, which leaves the map blank. Browsers do not always give it back in
// a usable state, so both maps are made again. If that keeps happening, first go lighter, then stop and offer a button.
function choices() { const s = $("#area"); s.innerHTML = D.plan.areas.map(a => `<option value="${a.id}">${esc(a["name_" + lang])}</option>`).join(""); s.value = area.id; }
function enter(a) { // the panel turns to another area
  if (!a || a === area) return; area = a; kept = 0; $("#area").value = a.id; try { history.replaceState(null, "", "#" + a.id); } catch { }
  if (sel) return time(); panel(); time();
}
function follow() { if (!A || building || A.isMoving() || B.isMoving() || going) return; const c = A.getCenter(); enter(areaAt([c.lng, c.lat])); }
let going = false; // on the way to an area that was picked from the list
$("#area").addEventListener("change", e => { const a = D.plan.areas.find(x => x.id === e.target.value); if (!A) return; if (sel) pick(null); enter(a); going = true;
  const m = A; m.once("moveend", () => { going = false; }); m.flyTo({ center: a.view, zoom: Math.min(Math.max(m.getZoom(), 13.6), 14.6), duration: calm() ? 0 : 1600 }); });
let drops = [], building = false;
async function draw(view, again) {
  building = true; for (const e of ["header", "#panel", "#foot"]) $(e).inert = !!again;
  try { for (;;) { if (again) await recover(view); try { return await make(view); } catch (e) { if (!e.dropped) throw e; again = true; } } }
  finally { building = false; for (const e of ["header", "#panel", "#foot"]) $(e).inert = false; }
}
async function recover(view) {
  const old = [A, B], load = $("#load"); A = B = null; made = []; here = [];
  for (const m of old) try { m && m.remove(); } catch (e) { console.warn(e); }
  $("#a").replaceChildren(); $("#b").replaceChildren(); load.hidden = false; load.textContent = t("redraw");
  if (document.hidden) await new Promise(ok => document.addEventListener("visibilitychange", ok, { once: true }));
  drops = drops.filter(d => Date.now() - d < 60000).concat(Date.now());
  if (drops.length > 1) { dim = 2; view.pitch = view.bearing = 0; if (mode === "both") mode = "plan"; }
  if (drops.length > 2) {
    load.innerHTML = `${t("stopped")} <button>${t("retry")}</button>`;
    await new Promise(ok => load.querySelector("button").addEventListener("click", ok, { once: true })); drops = []; load.textContent = t("redraw");
  }
}
function dropped(m) { // a map lost its drawing memory while in use
  if (building || !A || m !== A && m !== B) return;
  const c = A.getCenter(); draw({ center: [c.lng, c.lat], zoom: A.getZoom(), pitch: A.getPitch(), bearing: A.getBearing() }, true).catch(e => { console.error(e); $("#load").textContent = t("failed"); });
}
const check = () => { if (!document.hidden && A && B) for (const m of [A, B]) if (m.painter && m.painter.context.gl.isContextLost()) return dropped(m); };
document.addEventListener("visibilitychange", check); addEventListener("pageshow", check);
async function make(view) {
  const o = { ...view, minZoom: 11, maxZoom: 18.5, maxPitch: 70, maxBounds: [[D.plan.bounds[0] - .012, D.plan.bounds[1] - .012], [D.plan.bounds[2] + .014, D.plan.bounds[3] + .012]], maxTileCacheSize: SMALL ? 8 : 40, attributionControl: false, pixelRatio: Math.min(devicePixelRatio, 2) }; // sharper than 2 only costs phones speed
  A = new maplibregl.Map({ container: "a", style: nowStyle(), ...o }); B = new maplibregl.Map({ container: "b", style: planStyle(), ...o });
  const mine = [A, B], lost = new Promise((_, no) => mine.forEach(m => m.getCanvas().addEventListener("webglcontextlost", () => { no(Object.assign(Error("context lost"), { dropped: true })); dropped(m); }))); lost.catch(() => 0);
  let busy = false; const sync = (x, y) => x.on("move", e => { if (busy || y.isMoving() && !e.originalEvent) return; busy = true; if (y.isMoving()) y.stop(); // a resize must not cut off a flight, but a hand on the map does
    y.jumpTo({ center: x.getCenter(), zoom: x.getZoom(), pitch: x.getPitch(), bearing: x.getBearing() }); busy = false; $("#stage").classList.toggle("far", x.getZoom() < 14.9); });
  sync(A, B); sync(B, A); for (const m of mine) m.on("moveend", follow); $("#stage").classList.toggle("far", o.zoom < 14.9);
  for (const m of [A, B]) m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
  // Lines and stations are thin, so accept a tap within a few pixels of them.
  const near = (m, e) => { const r = 9, box = [[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], has = l => l.filter(x => m.getLayer(x));
    const s = m.queryRenderedFeatures(box, { layers: ["stop", "stopname"] })[0]; if (s) return pickP(lineOf(s.properties.l), s.properties.n), true;
    const icon = f => f && (f.source === "landmarks" ? pickL(f.properties.id) : pickC(f.properties.id), true), marks = ["lm1", "lm2", "lm3", ...SITEL], off = f => { const q = m.project(f.geometry.coordinates); return Math.hypot(q.x - e.point.x, q.y - e.point.y); };
    if (icon(m.queryRenderedFeatures(e.point, { layers: marks })[0])) return true;
    if (matchMedia("(pointer:coarse)").matches && icon(m.queryRenderedFeatures(box, { layers: marks }).sort((a, b) => off(a) - off(b))[0])) return true; // fingers are less exact than a mouse
    const q = m.queryRenderedFeatures(box, { layers: has(["h-rail", "rail", "railp", "h-line", "bridge"]) })[0]; if (q) return pickP(lineOf(q.properties.k) || q.properties.id), true; };
  A.on("click", e => { if (near(A, e)) return; const f = A.queryRenderedFeatures(e.point, { layers: [`bld${dim}`] })[0]; if (f) f.properties.l ? pickL(f.properties.l) : pick({ b: f.properties }); });
  B.on("click", e => {
    if (near(B, e)) return;
    const f = B.queryRenderedFeatures(e.point, { layers: [`prj${dim}`, `site${dim}`, `smp${dim}`, `bld${dim}`, "open", "lake", "zones"] })[0]; if (!f) return; const q = f.properties, l = f.layer.id;
    const zone = id => pick({ z: D.zones.features.find(x => x.properties.id === id).properties });
    if (l === "lake") zone("lake"); else if (q.id && D.plan.projects.some(p => p.id === q.id)) pickP(q.id); else if (/^smp/.test(l)) pick({ s: q }); else if (/^bld/.test(l)) q.l ? pickL(q.l) : pick({ b: q });
    else { const z = B.queryRenderedFeatures(e.point, { layers: ["zones"] })[0]; if (z) zone(z.properties.id); }
  });
  for (const m of [A, B]) for (const l of [...SITEL, "lm1", "lm2", "lm3", "stop", "rail", "railp", "bridge"]) if (m === B || !/railp|bridge/.test(l)) { m.on("mouseenter", l, () => m.getCanvas().style.cursor = "pointer"); m.on("mouseleave", l, () => m.getCanvas().style.cursor = ""); }
  await Promise.race([lost, Promise.all(mine.map(m => m.loaded() ? 0 : new Promise(r => m.once("load", r))))]);
  await icons(); $("#time").hidden = false; $("#q").disabled = false; layers(); wipe(); words(); sheet(level); press("mode", mode); press("dim", dim); if (dim === 2) for (const m of mine) m.dragRotate.disable();
  $("#load").hidden = true; window.maps = mine;
}
start().catch(e => { console.error(e); $("#load").textContent = t("failed"); });
}
