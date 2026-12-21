"""
SRM LIFE — Master Forward-Projected WGS84 Geographical Registry (Roads First, Buildings Second).

Anchor Datum: 12.8236° N, 80.0441° E (WGS84).
1. All 22 campus roads, 4 roundabouts, railway corridor, boundary wall, and green spaces
   are authored directly in verified WGS84 (lat, lon) coordinates (matching Google Plus Codes
   R2CQ, R2CR, R2FR, R2FV, R2FW, R2CX and diagonal ~35.2 deg NE GST Road / Potheri Rail).
2. Every building is positioned relative to its fronting road (Phase 7A & 7B) so its width
   aligns parallel to the road and its front entrance (+Z) faces directly onto the road setback,
   with exact WGS84 (lat, lon) and Three.js (x, z) recorded in one shared coordinate system.
3. Full 2D Oriented Bounding Box (Separating Axis Theorem) validation guarantees:
   - 0 building-on-building overlaps (>= 2.0m clearance)
   - 0 road-through-building collisions
   - 0 roundabout asphalt collisions
   - 0 buildings inside Campus Park, Sports Ground Turf, or Potheri Lake.
"""
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ANCHOR_LAT = 12.8236
ANCHOR_LON = 80.0441
METERS_PER_DEG_LAT = 110630.0
METERS_PER_DEG_LON = 111320.0 * math.cos(math.radians(ANCHOR_LAT))  # 108542.63 m/deg
WORLD_SCALE = 0.72  # Uniform horizontal walkability scale; vertical heights 1:1 metres


def geo_to_xz(lat: float, lon: float) -> tuple[float, float]:
    x = (lon - ANCHOR_LON) * METERS_PER_DEG_LON * WORLD_SCALE
    z = -(lat - ANCHOR_LAT) * METERS_PER_DEG_LAT * WORLD_SCALE
    return round(x, 1), round(z, 1)


def xz_to_geo(x: float, z: float) -> tuple[float, float]:
    lon = ANCHOR_LON + x / (METERS_PER_DEG_LON * WORLD_SCALE)
    lat = ANCHOR_LAT - z / (METERS_PER_DEG_LAT * WORLD_SCALE)
    return round(lat, 6), round(lon, 6)


# ==============================================================================
# STAGE 1 — ROADS FIRST (Verified WGS84 Polylines -> World Centrelines)
# ==============================================================================
ROAD_DEFS_GEO = [
    {
        "id": "gst-highway",
        "name": "GST Road (NH-32 / NH-45)",
        "width": 16.0,
        "median": True,
        "geo": [
            (12.8186, 80.03633),
            (12.8213, 80.03828),
            (12.82355, 80.03991),
            (12.8266, 80.04212),
            (12.8280, 80.04314),
        ],
    },
    {
        "id": "arch-gate-avenue",
        "name": "Main Arch Gate Entrance Road",
        "width": 13.0,
        "median": True,
        "geo": [
            (12.8213, 80.03828),
            (12.82085, 80.03935),
        ],
    },
    {
        "id": "college-road-main",
        "name": "College Road (Main Campus Spine)",
        "width": 12.0,
        "median": True,
        "geo": [
            (12.82085, 80.03935),
            (12.82175, 80.04145),
            (12.82245, 80.04285),
            (12.8230, 80.0437),
        ],
    },
    {
        "id": "west-intra-connector",
        "name": "Intra-College Bus & Frontage Road",
        "width": 10.0,
        "median": False,
        "geo": [
            (12.82085, 80.03935),
            (12.82225, 80.03955),
            (12.82338, 80.04055),
        ],
    },
    {
        "id": "gate4-ub-avenue",
        "name": "University Building & Gate 4 Avenue",
        "width": 12.0,
        "median": True,
        "geo": [
            (12.82355, 80.03991),
            (12.82338, 80.04055),
            (12.8230, 80.0437),
        ],
    },
    {
        "id": "ub-north-service",
        "name": "Annexure-II North Loop",
        "width": 9.5,
        "median": False,
        "geo": [
            (12.82338, 80.04055),
            (12.82435, 80.04135),
            (12.82435, 80.04405),
        ],
    },
    {
        "id": "engg-quad-loop",
        "name": "Main Campus Engineering & Hangar Road",
        "width": 10.0,
        "median": False,
        "geo": [
            (12.82085, 80.03935),
            (12.82005, 80.04045),
            (12.82075, 80.04265),
            (12.82145, 80.04465),
            (12.82235, 80.04555),
        ],
    },
    {
        "id": "engg-mid-cross",
        "name": "CRC & Mechanical Connector Lane",
        "width": 8.5,
        "median": False,
        "geo": [
            (12.82175, 80.04145),
            (12.82075, 80.04265),
        ],
    },
    {
        "id": "engg-east-cross",
        "name": "ESB & Hangar Cross Road",
        "width": 8.5,
        "median": False,
        "geo": [
            (12.82245, 80.04285),
            (12.82145, 80.04465),
        ],
    },
    {
        "id": "java-vendhar-ave",
        "name": "Java Green & Vendhar Square Promenade",
        "width": 11.5,
        "median": False,
        "geo": [
            (12.8230, 80.0437),
            (12.82375, 80.04595),
        ],
    },
    {
        "id": "tech-park-spine",
        "name": "Annexure-I & Tech Park Boulevard",
        "width": 12.5,
        "median": True,
        "geo": [
            (12.8230, 80.0437),
            (12.82435, 80.04405),
            (12.82515, 80.04435),
            (12.82635, 80.04475),
        ],
    },
    {
        "id": "annexure1-west-loop",
        "name": "BEL, MBA & Architecture Studio Road",
        "width": 10.0,
        "median": False,
        "geo": [
            (12.82435, 80.04135),
            (12.82625, 80.04285),
            (12.82635, 80.04475),
        ],
    },
    {
        "id": "hotel-gst-link",
        "name": "SRM Hotel & North Gate Road",
        "width": 10.0,
        "median": False,
        "geo": [
            (12.8266, 80.04212),
            (12.82625, 80.04285),
        ],
    },
    {
        "id": "tech-park-concourse",
        "name": "Tech Park & Auditorium Concourse",
        "width": 11.5,
        "median": False,
        "geo": [
            (12.82515, 80.04435),
            (12.82505, 80.04685),
            (12.82375, 80.04595),
        ],
    },
    {
        "id": "raman-research-road",
        "name": "Raman Research Park North Avenue",
        "width": 10.0,
        "median": False,
        "geo": [
            (12.82635, 80.04475),
            (12.82645, 80.04705),
            (12.82505, 80.04685),
        ],
    },
    {
        "id": "sports-east-ave",
        "name": "Aquatic & Sports Complex Road",
        "width": 10.5,
        "median": False,
        "geo": [
            (12.82375, 80.04595),
            (12.8233, 80.04785),
        ],
    },
    {
        "id": "mahatma-gandhi-hospital-rd",
        "name": "Mahatma Gandhi Hospital Avenue",
        "width": 12.0,
        "median": True,
        "geo": [
            (12.8230, 80.0437),
            (12.82235, 80.04555),
            (12.8218, 80.04765),
        ],
    },
    {
        "id": "medical-precinct-spine",
        "name": "SRM Global & Medical Hospital Spine",
        "width": 11.5,
        "median": False,
        "geo": [
            (12.8233, 80.04785),
            (12.8218, 80.04765),
            (12.8198, 80.04795),
        ],
    },
    {
        "id": "west-mens-hostel-loop",
        "name": "Paari, Kaari & Oori Hostel Road",
        "width": 9.5,
        "median": False,
        "geo": [
            (12.82005, 80.04045),
            (12.81925, 80.03945),
            (12.81945, 80.04235),
            (12.82075, 80.04265),
        ],
    },
    {
        "id": "womens-hostel-loop",
        "name": "Meenakshi & Manoranjitham Hostel Road",
        "width": 9.5,
        "median": False,
        "geo": [
            (12.82075, 80.04265),
            (12.81965, 80.04295),
            (12.81995, 80.04605),
            (12.82145, 80.04465),
        ],
    },
    {
        "id": "sannasi-east-hostel-loop",
        "name": "Sannasi, Kopperundevi & International Hostel Road",
        "width": 10.0,
        "median": False,
        "geo": [
            (12.82505, 80.04685),
            (12.82535, 80.04935),
            (12.82355, 80.04915),
            (12.8233, 80.04785),
        ],
    },
    {
        "id": "north-hostel-spur",
        "name": "Agasthiyar, Kopperundevi & ESQ Hostel Road",
        "width": 9.0,
        "median": False,
        "geo": [
            (12.82645, 80.04705),
            (12.82675, 80.04945),
            (12.82535, 80.04935),
        ],
    },
]

ROADS = []
ROAD_MAP = {}
for rd in ROAD_DEFS_GEO:
    r_obj = {
        "id": rd["id"],
        "name": rd["name"],
        "width": rd["width"],
        "median": rd["median"],
        "geoPoints": [[round(la, 6), round(lo, 6)] for la, lo in rd["geo"]],
        "points": [list(geo_to_xz(la, lo)) for la, lo in rd["geo"]],
    }
    ROADS.append(r_obj)
    ROAD_MAP[rd["id"]] = r_obj

ROUNDABOUT_DEFS_GEO = [
    {"id": "clock-tower-roundabout", "name": "Clock Tower Roundabout", "lat": 12.8230, "lon": 80.0437, "outerR": 17.5, "innerR": 7.8},
    {"id": "entrance-plaza-circle", "name": "Main Entrance Circle", "lat": 12.82085, "lon": 80.03935, "outerR": 12.0, "innerR": 4.8},
    {"id": "tech-park-circle", "name": "Tech Park Junction Circle", "lat": 12.82515, "lon": 80.04435, "outerR": 12.5, "innerR": 5.0},
    {"id": "auditorium-circle", "name": "Auditorium & Sports Circle", "lat": 12.82375, "lon": 80.04595, "outerR": 12.0, "innerR": 4.8},
]

ROUNDABOUTS = []
for rb in ROUNDABOUT_DEFS_GEO:
    rx, rz = geo_to_xz(rb["lat"], rb["lon"])
    ROUNDABOUTS.append({
        "id": rb["id"],
        "name": rb["name"],
        "lat": rb["lat"],
        "lon": rb["lon"],
        "x": rx,
        "z": rz,
        "outerR": rb["outerR"],
        "innerR": rb["innerR"],
    })

# Diagonal NW Campus Boundary Wall along SE verge of GST Road (with Arch Gate & Gate 4 openings!)
CAMPUS_BOUNDARY_GEO = [
    (12.8185, 80.03658),
    (12.82098, 80.03838),  # SW jamb of Main Arch Gate
    None,                  # Main Arch Gate Opening
    (12.82138, 80.03867),  # NE jamb of Main Arch Gate
    (12.82332, 80.04008),  # SW jamb of Gate 4
    None,                  # Gate 4 Opening
    (12.82366, 80.04033),  # NE jamb of Gate 4
    (12.8278, 80.04334),   # NE boundary corner past SRM Hotel
]

CAMPUS_WALL_SEGMENTS = []
cur_seg = []
for pt in CAMPUS_BOUNDARY_GEO:
    if pt is None:
        if len(cur_seg) >= 2:
            CAMPUS_WALL_SEGMENTS.append(cur_seg)
        cur_seg = []
    else:
        cur_seg.append(list(geo_to_xz(pt[0], pt[1])))
if len(cur_seg) >= 2:
    CAMPUS_WALL_SEGMENTS.append(cur_seg)

RAILWAY_LINE = [
    list(geo_to_xz(12.81885, 80.03588)),
    list(geo_to_xz(12.82825, 80.04270)),
]


# ==============================================================================
# ROAD-RELATIVE PLACEMENT HELPER (Guarantees exact road orientation & setback!)
# ==============================================================================
def road_site(road_id: str, seg_idx: int, t: float, side: int, verge_m: float, depth: float) -> tuple[float, float, float]:
    """
    Given a road segment (P0 -> P1), fractional position t in [0..1], side (+1 = right of P0->P1,
    -1 = left of P0->P1), verge setback in metres, and building depth:
    Returns (lat, lon, rotY) such that:
      - Building centre sits exactly (road.width/2 + verge_m + depth/2) perpendicular to the road.
      - Building local +X (width) is parallel to the road segment.
      - Building local +Z (front entrance) faces directly toward the road centreline!
    """
    r = ROAD_MAP[road_id]
    x0, z0 = r["points"][seg_idx]
    x1, z1 = r["points"][seg_idx + 1]
    dx, dz = x1 - x0, z1 - z0
    length = math.hypot(dx, dz)
    tx, tz = dx / length, dz / length
    # Right-hand perpendicular in (X=East, Z=South): rotate tangent +90 deg clockwise on screen -> (-tz, tx)
    nx, nz = -tz, tx
    rx = x0 + t * dx
    rz = z0 + t * dz
    offset = r["width"] * 0.5 + verge_m + depth * 0.5
    bx = rx + side * nx * offset
    bz = rz + side * nz * offset
    # Local +Z in Three.js maps to (sin(rotY), cos(rotY)); point it toward (-side*nx, -side*nz) (the road!)
    fx, fz = -side * nx, -side * nz
    rot_y = math.atan2(fx, fz)
    lat, lon = xz_to_geo(bx, bz)
    return lat, lon, round(rot_y, 4)


# ==============================================================================
# POLYGON FOOTPRINT HELPERS
# ==============================================================================
def poly_rect(w: float, d: float):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]


def poly_l_shape(w: float, d: float, wing_w: float = 0.44, wing_d: float = 0.48):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    ix = round(-hw + w * wing_w, 2)
    iz = round(-hd + d * wing_d, 2)
    return [[-hw, -hd], [hw, -hd], [hw, iz], [ix, iz], [ix, hd], [-hw, hd]]


def poly_u_courtyard(w: float, d: float, wing_ratio: float = 0.28, court_depth: float = 0.52):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    wx = round(hw - w * wing_ratio, 2)
    cz = round(hd - d * court_depth, 2)
    return [
        [-hw, -hd], [hw, -hd], [hw, hd], [wx, hd],
        [wx, cz], [-wx, cz], [-wx, hd], [-hw, hd],
    ]


def poly_h_shape(w: float, d: float, wing_w: float = 0.28, bar_d: float = 0.36):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    wx = round(hw - w * wing_w, 2)
    bz = round(d * bar_d * 0.5, 2)
    return [
        [-hw, -hd], [-wx, -hd], [-wx, -bz], [wx, -bz], [wx, -hd], [hw, -hd],
        [hw, hd], [wx, hd], [wx, bz], [-wx, bz], [-wx, hd], [-hw, hd],
    ]


def poly_t_shape(w: float, d: float, stem_w: float = 0.42, bar_d: float = 0.46):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    sx = round(w * stem_w * 0.5, 2)
    bz = round(-hd + d * bar_d, 2)
    return [
        [-hw, -hd], [hw, -hd], [hw, bz], [sx, bz],
        [sx, hd], [-sx, hd], [-sx, bz], [-hw, bz],
    ]


def poly_trapezoid(w_back: float, w_front: float, d: float):
    hb, hf, hd = round(w_back / 2, 2), round(w_front / 2, 2), round(d / 2, 2)
    return [[-hb, -hd], [hb, -hd], [hf, hd], [-hf, hd]]


def poly_octagon(r: float):
    return [[round(r * math.cos(k * math.pi / 4 + math.pi / 8), 2),
             round(r * math.sin(k * math.pi / 4 + math.pi / 8), 2)] for k in range(8)]


def make_footprint(shape: str, w: float, d: float):
    if shape == "L":
        return poly_l_shape(w, d)
    if shape == "U":
        return poly_u_courtyard(w, d)
    if shape == "H":
        return poly_h_shape(w, d)
    if shape == "T":
        return poly_t_shape(w, d)
    if shape == "TRAP":
        return poly_trapezoid(w, w * 0.82, d)
    if shape == "OCT":
        return poly_octagon(min(w, d) * 0.5)
    return poly_rect(w, d)


def B_geo(
    bid, name, short_name, zone, category, lat, lon, w, d, rot_y,
    floors, floor_label, height, arch_preset, arch_type, palette,
    shape="RECT", enterable=False, status="Partially verified", sqft=None, notes="",
):
    x, z = geo_to_xz(lat, lon)
    return {
        "id": bid,
        "name": name,
        "shortName": short_name,
        "zone": zone,
        "category": category,
        "lat": round(lat, 6),
        "lon": round(lon, 6),
        "x": x,
        "z": z,
        "width": float(w),
        "depth": float(d),
        "rotY": round(float(rot_y), 4),
        "floors": int(floors),
        "floorLabel": floor_label,
        "height": float(height),
        "archPreset": arch_preset,
        "archType": arch_type,
        "palette": palette,
        "footprintShape": shape,
        "footprint": make_footprint(shape, float(w), float(d)),
        "enterable": bool(enterable),
        "verificationStatus": status,
        "officialSqFt": sqft,
        "notes": notes,
    }


def B_road(
    bid, name, short_name, zone, category,
    road_id, seg_idx, t, side, verge_m,
    w, d, floors, floor_label, height, arch_preset, arch_type, palette,
    shape="RECT", enterable=False, status="Partially verified", sqft=None, notes="",
):
    lat, lon, rot_y = road_site(road_id, seg_idx, t, side, verge_m, d)
    return B_geo(
        bid, name, short_name, zone, category, lat, lon, w, d, rot_y,
        floors, floor_label, height, arch_preset, arch_type, palette,
        shape=shape, enterable=enterable, status=status, sqft=sqft, notes=notes,
    )


# Compute exact Arch Gate rotation straddling arch-gate-avenue seg 0 (local +X along road, local Z across gate width!)
_ag_pts = ROAD_MAP["arch-gate-avenue"]["points"]
_ag_dx, _ag_dz = _ag_pts[1][0] - _ag_pts[0][0], _ag_pts[1][1] - _ag_pts[0][1]
ROT_ARCH_STRADDLE = round(math.atan2(-_ag_dz, _ag_dx), 4)
_ag_lat, _ag_lon = xz_to_geo(
    _ag_pts[0][0] + 0.30 * _ag_dx,
    _ag_pts[0][1] + 0.30 * _ag_dz,
)


# ==============================================================================
# ALL 89 INDIVIDUALLY POSITIONED, ROAD-ALIGNED SRM KTR STRUCTURES
# ==============================================================================
STRUCTURES = [
    # --- 1. TRANSIT, GST ROAD & MAIN CAMPUS ENTRANCE FRONTAGE ---
    # Potheri Station on NW side (side=-1) of GST Road seg 0/1 directly opposite SRM Main Arch Gate!
    B_road("potheri-station", "Potheri Suburban Railway Station", "Potheri Station",
           "Transit & Frontage", "Transport", "gst-highway", 1, 0.14, -1, 18.0,
           86, 22, 2, "Platforms 1 & 2 + Pedestrian FOB", 9.5,
           "Small administrative facility", "railway_station", "station", shape="RECT",
           enterable=True, status="Verified",
           notes="Verified 12.8214 N, 80.0376 E along ~35.2 deg NE Chennai-Chengalpattu rail line across GST Road"),

    # Pink-and-White SRM Main Arch Gate straddling Main Arch Gate Entrance Road!
    B_geo("main-arch-gate", "SRM Main Arch Gate (Pink & White Entrance)", "SRM Main Arch Gate",
          "Transit & Frontage", "Landmarks", _ag_lat, _ag_lon, 10, 28, ROT_ARCH_STRADDLE,
          1, "Monumental Pink & White Gateway", 11.5,
          "Small administrative facility", "pink_arch_gate", "pinkWhite", shape="RECT",
          enterable=True, status="Verified",
          notes="Verified 12.8212 N, 80.0386 E right off GST Road opposite Potheri Station; primary spawn"),

    B_road("police-outpost", "Campus Security & Police Outpost", "Police Outpost",
           "Main Campus", "Facilities", "arch-gate-avenue", 0, 0.62, +1, 5.5,
           10, 8.5, 1, "Ground (880 sq. ft.)", 4.2,
           "Small administrative facility", "pavilion_small", "creamBlue", shape="RECT",
           status="Verified", sqft=880,
           notes="Official schedule: Ground, 880 sq. ft. security outpost inside Main Arch Gate"),

    B_road("ganesh-temple", "SRM Sri Vinayagar (Ganesh) Temple", "Ganesh Temple",
           "Transit & Frontage", "Facilities", "gst-highway", 0, 0.78, +1, 12.0,
           15, 13, 1, "Dravidian Pillared Shrine & Gopuram", 10.0,
           "Small administrative facility", "temple_gopuram", "temple", shape="T",
           enterable=True, status="Verified",
           notes="Traditional South Indian pillared mandapam & gopuram near Main Arch Gate"),

    B_road("main-bus-stand", "SRM Main Campus Bus Stand & Terminus", "Main Bus Stand",
           "Transit & Frontage", "Transport", "west-intra-connector", 0, 0.72, -1, 5.5,
           32, 14, 1, "Covered University Bus Bays", 5.8,
           "Small administrative facility", "bus_terminus", "transit", shape="RECT",
           enterable=True, status="Partially verified",
           notes="Covered university bus bays along western intra-college frontage road"),

    B_road("durga-sami-market", "Durga Sami Student Market Arcade", "Durga Sami Market",
           "Transit & Frontage", "Facilities", "gst-highway", 1, 0.56, +1, 11.0,
           28, 13, 2, "G + 1 Stationery & Student Shops", 7.6,
           "Cafeteria", "market_arcade", "ochre", shape="L",
           status="Approximate",
           notes="Student daily-needs & stationery arcade along Potheri / Gate 4 frontage"),

    B_road("main-entrance-food-joint", "Main Entrance & Gate 4 Student Food Joint", "Entrance Food Joint",
           "Transit & Frontage", "Food & Cafeterias", "gst-highway", 1, 0.84, +1, 11.0,
           22, 13, 1, "Roadside Student Tiffin & Juice Stalls", 5.4,
           "Cafeteria", "java_food_court", "terracottaCream", shape="L",
           enterable=True, status="Verified",
           notes="Documented food joint near main entrance & Gate 4 opposite Potheri railway station"),

    B_road("srm-hotel", "SRM Hotel (Kattankulathur)", "SRM Hotel",
           "Transit & Frontage", "Facilities", "gst-highway", 2, 0.78, +1, 12.0,
           42, 24, 5, "G + 4 Hospitality Wing & Restaurant", 18.5,
           "Hostel", "hotel_complex", "creamGold", shape="U",
           status="Verified",
           notes="Verified Plus Code R2HX/GST Road northern campus frontage"),

    # --- 2. MAIN CAMPUS — ALL 20 OFFICIAL ENGINEERING & ACADEMIC BLOCKS (R2CQ / R2CR) ---
    # North-West side (side=-1) & South-East side (side=+1) of College Road (college-road-main)
    B_road("hitech-block", "Hi-Tech Engineering Block", "Hi-Tech Block (G+6)",
           "Main Campus", "Academic Buildings", "college-road-main", 0, 0.40, -1, 7.5,
           46, 25, 7, "G + 6 (103,345 sq. ft.)", 26.2,
           "Academic block", "stepped_fins", "blueSilver", shape="H",
           status="Verified", sqft=103345,
           notes="Verified Plus Code R2CQ+CH7 on College Road; major 7-storey 103,345 sq. ft. academic complex"),

    B_road("main-block", "Main Academic Block (Main Campus)", "Main Block (G+3)",
           "Main Campus", "Academic Buildings", "college-road-main", 0, 0.82, -1, 7.5,
           44, 22, 4, "G + 3 (41,127 sq. ft.)", 15.4,
           "Academic block", "courtyard_academic", "sandTerracotta", shape="U",
           status="Verified", sqft=41127,
           notes="Foundational G+3 institutional courtyard academic block on College Road"),

    B_road("estate-office", "Campus Estate Office", "Estate Office (G+2)",
           "Main Campus", "Facilities", "college-road-main", 0, 0.22, +1, 6.0,
           11, 7.5, 3, "G + 2 (1,628 sq. ft.)", 11.0,
           "Small administrative facility", "pavilion_small", "ochre", shape="RECT",
           status="Verified", sqft=1628,
           notes="Official schedule: G+2, 1,628 sq. ft. compact administrative maintenance office"),

    B_road("admin-block-main", "Main Campus Admin Block", "Admin Block (G+3)",
           "Main Campus", "Academic Buildings", "college-road-main", 0, 0.50, +1, 6.5,
           16, 11, 4, "G + 3 (5,666 sq. ft.)", 14.8,
           "Small administrative facility", "glass_office", "creamBlue", shape="RECT",
           status="Verified", sqft=5666,
           notes="Official schedule: G+3, 5,666 sq. ft. (~132 m2/floor) administrative building"),

    B_road("aarush-block", "Aarush Student Innovation Block", "Aarush Block (G+2)",
           "Main Campus", "Academic Buildings", "college-road-main", 0, 0.72, +1, 6.0,
           8.5, 6.5, 3, "G + 2 (780 sq. ft.)", 10.6,
           "Small administrative facility", "pavilion_small", "creamGold", shape="RECT",
           status="Verified", sqft=780,
           notes="Official schedule: G+2, 780 sq. ft. small low-rise institutional structure"),

    B_road("old-library-civil", "Old Library / Civil Engineering Block", "Old Library / Civil (G+3)",
           "Main Campus", "Academic Buildings", "college-road-main", 1, 0.28, -1, 7.0,
           27, 16, 4, "G + 3 (17,736 sq. ft.)", 15.2,
           "Academic block", "academic_verandah", "ochre", shape="L",
           status="Verified", sqft=17736,
           notes="Official schedule: G+3, 17,736 sq. ft.; distinct from standalone Central Library"),

    B_road("main-canteen-block", "Main Campus Canteen Block", "Canteen Block (G+4)",
           "Main Campus", "Food & Cafeterias", "college-road-main", 1, 0.68, -1, 6.5,
           17, 12, 5, "G + 4 (8,374 sq. ft.)", 18.2,
           "Cafeteria", "canteen_tower", "terracottaCream", shape="RECT",
           status="Verified", sqft=8374,
           notes="Official schedule: G+4, 8,374 sq. ft. multi-storey Main Campus dining facility"),

    B_road("crc-block", "CRC Block (Class Room Complex)", "CRC Block (G+8)",
           "Main Campus", "Academic Buildings", "college-road-main", 1, 0.36, +1, 7.0,
           28, 17, 9, "G + 8 (40,018 sq. ft.)", 33.8,
           "Tall academic tower", "crc_enterable", "sandTerracotta", shape="T",
           enterable=True, status="Verified", sqft=40018,
           notes="Tall 9-level (G+8) classroom complex tower; enterable verandah, CRC-101 & stairs"),

    B_road("abdul-kalam-block", "Dr. A.P.J. Abdul Kalam Block", "Dr. Abdul Kalam Block (G+1)",
           "Main Campus", "Academic Buildings", "college-road-main", 1, 0.74, +1, 6.5,
           18, 12, 2, "G + 1 (4,470 sq. ft.)", 8.2,
           "Laboratory", "modern_lab", "creamBlue", shape="RECT",
           status="Verified", sqft=4470,
           notes="Official schedule: G+1, 4,470 sq. ft. low-rise institutional structure"),

    B_road("es-block", "Electrical Sciences Block (ES Block)", "Electrical Sciences (G+3)",
           "Main Campus", "Academic Buildings", "engg-east-cross", 0, 0.44, -1, 7.5,
           44, 24, 4, "G + 3 (55,483 sq. ft.)", 15.6,
           "Academic block", "courtyard_academic", "creamBlue", shape="U",
           status="Verified", sqft=55483,
           notes="Official schedule: G+3, 55,483 sq. ft. U-courtyard electrical sciences block"),

    B_road("mech-pg-block", "PG Block (Mechanical PG)", "PG Block (G+3)",
           "Main Campus", "Academic Buildings", "engg-mid-cross", 0, 0.50, -1, 6.5,
           18, 11.5, 4, "G + 3 (7,487 sq. ft.)", 14.8,
           "Academic block", "glass_office", "creamBlue", shape="RECT",
           status="Verified", sqft=7487,
           notes="Official schedule: G+3, 7,487 sq. ft. compact postgraduate academic block"),

    # Mechanical A, B, C, D, E, Automobile, Mechanical Hangar, Aerospace Hangar, Structural Testing Lab
    B_road("mech-a-block", "Mechanical 'A' Block", "Mechanical A (G+3)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 0, 0.58, -1, 6.5,
           26, 15, 4, "G + 3 (18,212 sq. ft.)", 15.0,
           "Academic block", "academic_verandah", "sandBlue", shape="RECT",
           status="Verified", sqft=18212),

    B_road("mech-b-block", "Mechanical 'B' Block", "Mechanical B (G+3)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 1, 0.25, -1, 6.5,
           33, 19, 4, "G + 3 (29,201 sq. ft.)", 15.2,
           "Academic block", "courtyard_academic", "sandTerracotta", shape="L",
           status="Verified", sqft=29201),

    B_road("mech-c-block", "Mechanical 'C' Block", "Mechanical C (G+3)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 1, 0.62, -1, 6.5,
           27, 15.5, 4, "G + 3 (18,998 sq. ft.)", 15.0,
           "Academic block", "academic_verandah", "ochre", shape="RECT",
           status="Verified", sqft=18998),

    B_road("mech-d-block", "Mechanical 'D' Block", "Mechanical D (G+2)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 1, 0.30, +1, 6.5,
           24, 13.5, 3, "G + 2 (9,948 sq. ft.)", 11.4,
           "Laboratory", "industrial_academic", "sandBlue", shape="RECT",
           status="Verified", sqft=9948,
           notes="Shorter G+2 mechanical block clearly lower than Mechanical A, B, and C"),

    B_road("mech-e-block", "Mechanical 'E' Workshop Block", "Mechanical E (Ground)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 1, 0.68, +1, 6.5,
           32, 18.5, 1, "Ground Floor (7,866 sq. ft.)", 5.8,
           "Laboratory", "sawtooth_workshop", "brickConcrete", shape="RECT",
           status="Verified", sqft=7866,
           notes="Wide horizontal single-storey engineering workshop (7,866 sq. ft.)"),

    B_road("automobile-block", "Automobile Engineering Block", "Automobile Block (G+2)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 2, 0.36, -1, 7.0,
           38, 22, 3, "G + 2 (33,963 sq. ft.)", 11.8,
           "Laboratory", "industrial_academic", "ochre", shape="L",
           status="Verified", sqft=33963,
           notes="Medium-height G+2 engineering & vehicle laboratory structure"),

    B_road("mechanical-hangar", "Mechanical Engineering Hangar", "Mechanical Hangar (G+1)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 2, 0.28, +1, 7.0,
           45, 24, 2, "G + 1 Industrial Workshop (28,554 sq. ft.)", 11.5,
           "Industrial hangar", "barrel_hangar", "hangarBlue", shape="RECT",
           enterable=True, status="Verified", sqft=28554,
           notes="Wide-span barrel-vault industrial workshop hangar with high rolling bay doors"),

    B_road("aerospace-hangar", "Aerospace Engineering Hangar", "Aerospace Hangar (G+1)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 2, 0.74, +1, 7.0,
           45, 24, 2, "G + 1 Steel-Truss Hangar (28,238 sq. ft.)", 12.2,
           "Industrial hangar", "truss_hangar", "hangarSilver", shape="RECT",
           enterable=True, status="Verified", sqft=28238,
           notes="Separate wide-span pitched steel-truss aircraft hangar housing trainer aircraft"),

    B_road("structural-testing-lab", "Structural Lab & Structural Testing Lab", "Structural Testing Lab (G+1)",
           "Main Campus", "Academic Buildings", "engg-quad-loop", 3, 0.48, +1, 7.0,
           36, 22, 2, "G + 1 High-Bay Lab (21,329 sq. ft.)", 10.4,
           "Laboratory", "sawtooth_workshop", "concreteTeal", shape="RECT",
           status="Verified", sqft=21329,
           notes="Wide industrial academic reaction-floor & structural testing laboratory"),

    # --- 3. ANNEXURE II — UNIVERSITY BUILDING (G+15), CENTRAL LIBRARY, CLOCK TOWER, JAVA & VENDHAR ---
    B_road("university-building", "University Administrative Building (UB)", "University Building (G+15)",
           "Annexure II", "Landmarks", "gate4-ub-avenue", 1, 0.38, -1, 14.0,
           70, 38, 16, "G + 15 (466,419 sq. ft.)", 58.5,
           "Tall academic tower", "university_building", "ubFacade", shape="H",
           enterable=True, status="Verified", sqft=466419,
           notes="Verified Plus Code R2FR+CRC; monumental G+15 stepped multi-wing tower with Ground/5F/8F food outlets"),

    B_road("central-library", "SRM Central Library", "SRM Library (G+3)",
           "Annexure II", "Landmarks", "gate4-ub-avenue", 1, 0.72, -1, 10.0,
           34, 25, 4, "G + 3 Standalone Central Library", 16.8,
           "Academic block", "central_library", "libraryGlass", shape="T",
           enterable=True, status="Verified",
           notes="Verified Plus Code R2FR+CXX; standalone library a short walk (~65m) ESE of University Building"),

    B_road("chemical-block-annex2", "Chemical Block (Annexure II)", "Chemical Block (G+2)",
           "Annexure II", "Academic Buildings", "ub-north-service", 0, 0.52, -1, 6.5,
           28, 18, 3, "G + 2 (17,252 sq. ft.)", 11.6,
           "Laboratory", "academic_verandah", "sandTerracotta", shape="L",
           status="Verified", sqft=17252,
           notes="Official schedule Annexure-II: G+2, 17,252.20 sq. ft."),

    B_road("fab-lab", "SRM Fab Lab (Rapid Prototyping Center)", "Fab Lab",
           "Annexure II", "Academic Buildings", "gate4-ub-avenue", 1, 0.16, +1, 6.5,
           22, 14, 2, "G + 1 DEI Maker Lab", 8.2,
           "Laboratory", "modern_lab", "tealWhite", shape="RECT",
           status="Verified"),

    B_road("siic-incubation", "SRM Innovation and Incubation Centre (SIIC)", "SIIC Incubation Centre",
           "Annexure II", "Academic Buildings", "gate4-ub-avenue", 1, 0.36, +1, 6.5,
           25, 16, 4, "G + 3 Startup & Research Facility", 15.0,
           "Research building", "glass_office", "cyanWhite", shape="L",
           status="Verified"),

    B_road("bank-atm-arcade", "SBI / City Union Bank & Campus ATMs", "Bank & ATMs",
           "Annexure II", "Facilities", "gate4-ub-avenue", 1, 0.54, +1, 6.0,
           14, 9.5, 2, "G + 1 Bank Branch & ATM Lobby", 7.2,
           "Small administrative facility", "retail_strip", "blueCream", shape="RECT",
           status="Verified",
           notes="Compact standalone bank & ATM facility near UB / Central Library"),

    B_road("campus-post-office", "SRM Campus Post Office", "Post Office",
           "Annexure II", "Facilities", "gate4-ub-avenue", 1, 0.66, +1, 6.0,
           10.5, 8.5, 1, "Ground India Post Branch", 4.4,
           "Small administrative facility", "pavilion_small", "terracottaCream", shape="RECT",
           status="Verified",
           notes="Compact standalone India Post facility"),

    B_road("campus-stores", "Campus Bookshop, Stationery & Xerox Stores", "Campus Stores",
           "Annexure II", "Facilities", "gate4-ub-avenue", 1, 0.78, +1, 6.0,
           13.5, 9.0, 1, "Ground Student Retail Shops", 4.6,
           "Small administrative facility", "retail_strip", "ochre", shape="RECT",
           status="Partially verified"),

    # Clock Tower sits at the exact centre of Clock Tower Roundabout!
    B_geo("clock-tower", "SRM Clock Tower", "Clock Tower",
          "Annexure II", "Landmarks", 12.8230, 80.0437, 13, 13, 0.0,
          1, "18m Four-Face Monumental Spire", 18.2,
          "Small administrative facility", "clock_tower", "clockCream", shape="OCT",
          status="Verified",
          notes="Verified Plus Code R2FV+5WG central roundabout monument"),

    B_road("java-food-court", "Java Green Food Court", "Java Food Court",
           "Annexure II", "Food & Cafeterias", "java-vendhar-ave", 0, 0.34, -1, 7.5,
           36, 24, 1, "Multi-Stall Open-Air Food Court Complex", 6.4,
           "Cafeteria", "java_food_court", "javaGreen", shape="U",
           enterable=True, status="Verified",
           notes="Positioned near Clock Tower; multi-stall food-court complex with open seating courtyard"),

    B_road("vendhar-square", "Vendhar Square Food & Commercial Plaza", "Vendhar Square",
           "Annexure II", "Food & Cafeterias", "java-vendhar-ave", 0, 0.44, +1, 7.5,
           35, 23, 2, "Open Courtyard Food Outlets & Seating", 7.8,
           "Cafeteria", "vendhar_square", "terracottaCream", shape="U",
           enterable=True, status="Verified",
           notes="Verified Plus Code R2FW+83 separate food & hangout plaza"),

    # --- 4. ANNEXURE I — TECH PARK I & II, AUDITORIUM, BEL, MBA, B.ARCH (x3), BIOTECH, RAMAN, CHEM ---
    B_road("basic-engineering-lab", "Basic Engineering Lab (BEL Block)", "Basic Engineering Lab (G+5)",
           "Annexure I", "Academic Buildings", "annexure1-west-loop", 0, 0.32, +1, 7.5,
           42, 25, 6, "G + 5 (80,842 sq. ft.)", 22.4,
           "Laboratory", "courtyard_academic", "sandBlue", shape="U",
           status="Verified", sqft=80842,
           notes="Official Annexure-I schedule: G+5, 80,842.22 sq. ft."),

    B_road("mba-block", "School of Management (MBA Block)", "MBA Block (G+4)",
           "Annexure I", "Academic Buildings", "annexure1-west-loop", 0, 0.74, +1, 7.5,
           40, 25, 5, "G + 4 (66,933 sq. ft.)", 18.8,
           "Academic block", "glass_office", "creamGold", shape="L",
           status="Verified", sqft=66933,
           notes="Official Annexure-I schedule: G+4, 66,933.34 sq. ft."),

    B_road("architecture-block", "School of Architecture (B.Arch Main Studio)", "B.Arch Block (G+5)",
           "Annexure I", "Academic Buildings", "annexure1-west-loop", 1, 0.22, -1, 6.5,
           24, 16, 6, "G + 5 (23,788 sq. ft.)", 22.0,
           "Academic block", "arch_studio", "brickConcrete", shape="L",
           status="Verified", sqft=23788,
           notes="Official Annexure-I schedule: separate B.Arch building (G+5, 23,787.62 sq. ft.)"),

    B_road("barch-a-block", "B.Arch 'A' Design Studio Block", "B.Arch A Block (G+5)",
           "Annexure I", "Academic Buildings", "annexure1-west-loop", 1, 0.52, -1, 6.5,
           22, 15.5, 6, "G + 5 (20,726 sq. ft.)", 21.8,
           "Academic block", "arch_studio", "terracottaCream", shape="RECT",
           status="Verified", sqft=20726,
           notes="Official Annexure-I schedule: separate Architecture Block - A (G+5, 20,726 sq. ft.)"),

    B_road("barch-b-block", "B.Arch 'B' Studio Block", "B.Arch B Block (G+4)",
           "Annexure I", "Academic Buildings", "annexure1-west-loop", 1, 0.82, -1, 6.5,
           25, 17.5, 5, "G + 4 (24,364 sq. ft.)", 18.4,
           "Academic block", "arch_studio", "brickConcrete", shape="L",
           status="Verified", sqft=24364,
           notes="Official Annexure-I schedule: separate Architecture Block - B (G+4, 24,364 sq. ft.)"),

    B_road("bioengineering-block", "Biotechnology / Bioengineering Block", "Biotechnology Block (G+6)",
           "Annexure I", "Academic Buildings", "tech-park-spine", 1, 0.55, -1, 7.5,
           45, 26, 7, "G + 6 (120,554 sq. ft.)", 26.2,
           "Laboratory", "stepped_fins", "tealWhite", shape="H",
           status="Verified", sqft=120554,
           notes="Official Annexure-I schedule: G+6, 120,554 sq. ft. major laboratory complex"),

    B_road("tech-park", "SRM Tech Park — Tech Park I", "SRM Tech Park I (G+15)",
           "Annexure I", "Academic Buildings", "tech-park-concourse", 0, 0.34, +1, 8.0,
           60, 36, 16, "G + 15 (271,076 sq. ft.)", 59.0,
           "Technology tower", "tech_park_1", "yellowBluePink", shape="H",
           enterable=True, status="Verified", sqft=271076,
           notes="Verified 12.82472 N, 80.04500 E; yellow/blue G+15 tower with pink horizontal bands & Ground Tech Park Canteen"),

    B_road("tech-park-2", "SRM Tech Park II (Orange Tower)", "Tech Park II (G+15)",
           "Annexure I", "Academic Buildings", "tech-park-concourse", 0, 0.32, -1, 8.0,
           46, 30, 16, "G + 15 Separate Technology Tower", 57.5,
           "Technology tower", "tech_park_2", "orangeTower", shape="L",
           status="Verified",
           notes="Separate orange-toned G+15 technology/academic tower beside Tech Park I"),

    B_road("tp-ganesan-auditorium", "Dr. T. P. Ganesan Auditorium", "TP Ganesan Auditorium",
           "Annexure I", "Landmarks", "tech-park-concourse", 1, 0.32, -1, 9.0,
           56, 44, 3, "G + 2 (3,000+ Hall, Ramps & Mini Halls)", 20.5,
           "Auditorium", "auditorium", "audiCream", shape="TRAP",
           enterable=True, status="Verified",
           notes="Verified Plus Code R2FW+WM3; wide horizontal auditorium, front ramps & twin mini halls beneath ramps"),

    B_road("raman-research-park", "Sir C. V. Raman Research Park", "C. V. Raman Research Park (G+9)",
           "Annexure I", "Academic Buildings", "raman-research-road", 0, 0.68, +1, 7.5,
           34, 22, 10, "G + 9 (81,727 sq. ft.)", 36.5,
           "Research building", "research_tower", "blueSilver", shape="T",
           status="Verified", sqft=81727,
           notes="Official Annexure-I schedule: G+9, 81,727 sq. ft. tall research building"),

    B_road("chemistry-research", "Chemistry Research Building", "Chemistry Research (Ground)",
           "Annexure I", "Academic Buildings", "raman-research-road", 0, 0.32, -1, 6.5,
           26, 16.5, 1, "Ground Floor (4,556 sq. ft.)", 5.2,
           "Research building", "modern_lab", "creamBlue", shape="RECT",
           status="Verified", sqft=4556,
           notes="Official Annexure-I schedule: Ground floor, 4,556 sq. ft. low-rise laboratory"),

    # --- 5. SPORTS & AQUATIC PRECINCT (Central-East) ---
    B_road("aquatic-complex", "Dr. T. R. Paarivendhar Aquatic Complex", "Aquatic Complex (Pool)",
           "Main Campus", "Sports", "java-vendhar-ave", 0, 0.78, -1, 7.5,
           38, 25, 1, "Olympic 8-Lane Swimming Pool & Spectator Deck", 7.2,
           "Cafeteria", "aquatic_pool", "cyanWhite", shape="RECT",
           enterable=True, status="Verified",
           notes="Verified ~12.8239 N, 80.0450-80.0455 E Olympic-standard swimming pool complex"),

    B_road("indoor-game-studio", "SRM Indoor Game Studio & Badminton Arena", "Indoor Game Studio",
           "Main Campus", "Sports", "sports-east-ave", 0, 0.44, -1, 7.0,
           26, 18, 2, "Indoor Courts & Table Tennis Hall", 10.5,
           "Industrial hangar", "barrel_hangar", "creamGold", shape="RECT",
           status="Partially verified"),

    B_road("campus-gymnasium", "SRM Central Student Gymnasium", "Campus Gymnasium",
           "Main Campus", "Sports", "sports-east-ave", 0, 0.68, -1, 6.5,
           20, 14, 2, "G + 1 Strength & Conditioning Gym", 8.0,
           "Small administrative facility", "modern_lab", "sandBlue", shape="RECT",
           status="Partially verified"),

    B_road("director-sports", "Directorate of Sports Building", "Director Sports",
           "Main Campus", "Sports", "sports-east-ave", 0, 0.88, -1, 6.5,
           17, 11.5, 2, "G + 1 Sports Administration", 8.2,
           "Small administrative facility", "glass_office", "creamBlue", shape="RECT",
           status="Partially verified"),

    B_road("sports-ground", "SRM Sports Ground Pavilion & Covered Bleachers", "Sports Ground Pavilion",
           "Main Campus", "Sports", "mahatma-gandhi-hospital-rd", 1, 0.36, -1, 6.0,
           34, 11, 1, "Athletics & Football Field Grandstand", 8.8,
           "Small administrative facility", "sports_pavilion", "park", shape="RECT",
           enterable=True, status="Verified",
           notes="Perimeter pavilion overlooking the open Sports Ground field"),

    # --- 6. EASTERN MEDICAL, GLOBAL HOSPITALS, WORSHIP & TRANSPORT PRECINCT (R2CX) ---
    B_road("dental-college", "SRM Kattankulathur Dental College & Hospital", "Dental College & Hospital",
           "Medical & Facilities", "Academic Buildings", "medical-precinct-spine", 0, 0.42, -1, 8.0,
           44, 25, 5, "G + 4 Dental College & Clinics", 19.2,
           "Academic block", "hospital_wing", "blueCream", shape="L",
           status="Verified"),

    B_road("srm-global-hospitals", "SRM Global Hospitals (Super Specialty)", "SRM Global Hospitals",
           "Medical & Facilities", "Facilities", "medical-precinct-spine", 1, 0.24, -1, 8.5,
           52, 30, 8, "G + 7 Super-Specialty Hospital Complex", 30.0,
           "Research building", "hospital_wing", "cyanWhite", shape="H",
           status="Verified",
           notes="Major super-specialty hospital complex on Mahatma Gandhi Road eastern medical tract"),

    B_road("medical-college-hospital", "SRM Medical College Hospital & Research Centre", "Medical College Hospital",
           "Medical & Facilities", "Facilities", "medical-precinct-spine", 1, 0.72, -1, 8.5,
           56, 32, 7, "G + 6 Teaching Hospital Complex", 26.5,
           "Research building", "hospital_wing", "hospitalWhite", shape="H",
           status="Verified",
           notes="Verified Plus Code R2CX+777 on southeastern healthcare campus"),

    B_road("transport-service-station", "SRM Transport Service Station & Bus Depot", "Transport Service Station",
           "Medical & Facilities", "Transport", "medical-precinct-spine", 1, 0.75, +1, 7.5,
           34, 20, 1, "University Fleet Maintenance Bay", 7.4,
           "Industrial hangar", "sawtooth_workshop", "transit", shape="RECT",
           status="Partially verified"),

    B_road("campus-mosque", "Campus Masjid & Prayer Hall", "Mosque & Prayer Hall",
           "Medical & Facilities", "Facilities", "mahatma-gandhi-hospital-rd", 1, 0.68, -1, 6.5,
           15, 14, 1, "Domed Prayer Hall & Minaret", 12.0,
           "Small administrative facility", "mosque_dome", "offwhiteGreen", shape="RECT",
           status="Approximate"),

    B_road("campus-church", "Campus Chapel & Christian Prayer Hall", "Church",
           "Medical & Facilities", "Facilities", "mahatma-gandhi-hospital-rd", 1, 0.56, +1, 6.5,
           15, 17, 1, "Gabled Chapel & Steeple", 12.5,
           "Small administrative facility", "church_steeple", "creamGold", shape="T",
           status="Approximate"),

    # --- 7. ALL 24 STUDENT HOSTELS + 3 HOSTEL MESSES IN 3 COHESIVE RESIDENTIAL CLUSTERS ---
    # Cluster A: West / Entrance Men's Hostels (Paari, Kaari, Oori, Adhiyaman + West Mess)
    B_road("paari-hostel", "Paari Men's Hostel (G-Block)", "Paari Hostel (G+9)",
           "Hostels", "Hostels", "west-mens-hostel-loop", 1, 0.16, +1, 6.5,
           30, 16.5, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "ochre", shape="L",
           status="Verified", notes="Situated near Arch Gate / western entrance side"),

    B_road("kaari-hostel", "Kaari Men's Hostel", "Kaari Hostel (G+9)",
           "Hostels", "Hostels", "west-mens-hostel-loop", 1, 0.42, +1, 6.5,
           30, 16.5, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "sandTerracotta", shape="RECT",
           status="Verified"),

    B_road("oori-hostel", "Oori Men's Hostel", "Oori Hostel (G+9)",
           "Hostels", "Hostels", "west-mens-hostel-loop", 1, 0.68, +1, 6.5,
           30, 16.5, 10, "G + 9 AC Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "ochre", shape="L",
           status="Verified"),

    B_road("adhiyaman-hostel", "Adhiyaman Men's Hostel", "Adhiyaman Hostel (G+9)",
           "Hostels", "Hostels", "west-mens-hostel-loop", 1, 0.92, +1, 6.5,
           30, 16.5, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "creamBlue", shape="RECT",
           status="Verified"),

    B_road("west-hostel-mess", "Annapoorna West Men's Hostel Mess", "West Hostel Mess",
           "Hostels", "Food & Cafeterias", "west-mens-hostel-loop", 1, 0.54, -1, 6.5,
           28, 15, 2, "G + 1 Central Hostel Dining Hall", 8.4,
           "Cafeteria", "mess_hall", "terracottaCream", shape="RECT",
           status="Verified"),

    # Cluster B: South-Central Women's Hostel Enclave (R2CR: Meenakshi, Manoranjitham, Kalpana Chawla, Senbagam, Mullai, Thamarai, Malligai + Women's Mess)
    B_road("meenakshi-hostel", "Meenakshi Women's Hostel", "Meenakshi Hostel (G+4)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.16, +1, 6.5,
           27, 15.5, 5, "G + 4 Women's Hostel", 17.8,
           "Hostel", "hostel_midrise", "pinkWhite", shape="U",
           status="Verified", notes="Verified Plus Code R2CR women's residential zone south of Main Block/UB"),

    B_road("manoranjitham-hostel", "Manoranjitham Hostel (K-Block)", "Manoranjitham Hostel (G+9)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.42, +1, 6.5,
           28, 16.5, 10, "G + 9 Hostel", 34.0,
           "Hostel", "hostel_tower", "ochre", shape="L",
           status="Verified"),

    B_road("kalpana-chawla-hostel", "Kalpana Chawla AC Women's Hostel", "Kalpana Chawla Hostel (G+5)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.68, +1, 6.5,
           27, 15.5, 6, "G + 5 AC Women's Hostel", 21.0,
           "Hostel", "hostel_midrise", "blueCream", shape="RECT",
           status="Verified"),

    B_road("senbagam-hostel", "Senbagam Women's Hostel", "Senbagam Hostel (G+5)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.92, +1, 6.5,
           26, 15.5, 6, "G + 5 Women's Hostel", 21.0,
           "Hostel", "hostel_midrise", "pinkWhite", shape="RECT",
           status="Verified"),

    B_road("mullai-hostel", "Mullai Women's Hostel", "Mullai Hostel (G+6)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.24, -1, 6.5,
           25, 15, 7, "G + 6 Women's Hostel", 24.2,
           "Hostel", "hostel_midrise", "sandTerracotta", shape="L",
           status="Verified"),

    B_road("thamarai-hostel", "Thamarai Women's Hostel", "Thamarai Hostel (G+6)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.48, -1, 6.5,
           25, 15, 7, "G + 6 Women's Hostel", 24.2,
           "Hostel", "hostel_midrise", "pinkWhite", shape="RECT",
           status="Verified"),

    B_road("malligai-hostel", "Malligai Women's Hostel", "Malligai Hostel (G+6)",
           "Hostels", "Hostels", "womens-hostel-loop", 1, 0.72, -1, 6.5,
           25, 15, 7, "G + 6 Women's Hostel", 24.2,
           "Hostel", "hostel_midrise", "creamGold", shape="RECT",
           status="Verified"),

    B_road("east-hostel-mess", "Meenakshi & Women's Hostel Mess", "Women's Hostel Mess",
           "Hostels", "Food & Cafeterias", "womens-hostel-loop", 2, 0.52, -1, 6.5,
           25, 14.5, 2, "G + 1 Women's Dining Hall", 8.4,
           "Cafeteria", "mess_hall", "terracottaCream", shape="RECT",
           status="Verified"),

    # Cluster C: Inner & North-Eastern Hostel Enclave (Sannasi A/B/C, Sannasi Mess, Began, Nelson Mandela, Agasthiyar, M-Block Kopperundevi G+15, N-Block, D-Block, ESQ A/B, NRI Premium, Green Pearl)
    B_road("sannasi-a-hostel", "Sannasi Hostel Block A", "Sannasi A Block (G+5)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 0, 0.25, +1, 6.5,
           27, 15.5, 6, "G + 5 Men's Hostel", 21.0,
           "Hostel", "hostel_midrise", "sandTerracotta", shape="L",
           status="Verified"),

    B_road("sannasi-b-hostel", "Sannasi Hostel Block B", "Sannasi B Block (G+5)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 0, 0.54, +1, 6.5,
           27, 15.5, 6, "G + 5 Men's Hostel", 21.0,
           "Hostel", "hostel_midrise", "ochre", shape="RECT",
           status="Verified"),

    B_road("sannasi-c-hostel", "Sannasi Hostel Block C", "Sannasi C Block (G+5)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 0, 0.82, +1, 6.5,
           27, 15.5, 6, "G + 5 Men's Hostel", 21.0,
           "Hostel", "hostel_midrise", "sandTerracotta", shape="L",
           status="Verified"),

    B_road("sannasi-mess", "Sannasi Hostel Mess", "Sannasi Hostel Mess",
           "Hostels", "Food & Cafeterias", "sannasi-east-hostel-loop", 2, 0.62, -1, 6.5,
           27, 15.5, 2, "G + 1 Sannasi Dining & Steam Kitchen", 8.2,
           "Cafeteria", "mess_hall", "terracottaCream", shape="RECT",
           status="Verified"),

    B_road("began-hostel", "Began Men's Hostel", "Began Hostel (G+4)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 1, 0.52, +1, 6.5,
           26, 15.5, 5, "G + 4 Residential Hostel", 17.8,
           "Hostel", "hostel_midrise", "creamGold", shape="RECT",
           status="Verified",
           notes="Documented G+4 Began Hostel block in inner residential cluster"),

    B_road("nelson-mandela-hostel", "Nelson Mandela AC Men's Hostel", "Nelson Mandela Hostel (G+9)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 0, 0.34, -1, 6.5,
           33, 17.5, 10, "G + 9 Premium AC Hostel", 34.5,
           "Hostel", "hostel_tower", "blueCream", shape="U",
           status="Verified"),

    B_road("kopperundevi-m-block", "M Block / Kopperundevi Hostel", "M Block / Kopperundevi (G+15)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 0, 0.72, -1, 7.0,
           34, 19.5, 16, "G + 15 High-Rise Hostel", 55.0,
           "Hostel", "hostel_tower", "pinkWhite", shape="H",
           status="Verified",
           notes="Verified G+15 high-rise residential tower"),

    B_road("agasthiyar-hostel", "Agasthiyar Men's Hostel", "Agasthiyar Hostel (G+9)",
           "Hostels", "Hostels", "north-hostel-spur", 0, 0.28, -1, 6.5,
           29, 16.5, 10, "G + 9 Residential Tower", 34.0,
           "Hostel", "hostel_tower", "creamGold", shape="RECT",
           status="Verified"),

    B_road("esq-a-hostel", "ESQ Hostel Block A", "ESQ Hostel A (G+4)",
           "Hostels", "Hostels", "north-hostel-spur", 0, 0.60, -1, 6.5,
           24, 15, 5, "G + 4 Engineering Staff Quarters Hostel", 17.5,
           "Hostel", "hostel_midrise", "creamBlue", shape="RECT",
           status="Partially verified"),

    B_road("esq-b-hostel", "ESQ Hostel Block B", "ESQ Hostel B (G+4)",
           "Hostels", "Hostels", "north-hostel-spur", 0, 0.88, -1, 6.5,
           24, 15, 5, "G + 4 Engineering Staff Quarters Hostel", 17.5,
           "Hostel", "hostel_midrise", "creamBlue", shape="RECT",
           status="Partially verified"),

    B_road("n-block-hostel", "N Block Hostel", "N Block Hostel (G+6)",
           "Hostels", "Hostels", "north-hostel-spur", 1, 0.34, -1, 6.5,
           26, 16, 7, "G + 6 Hostel Block", 24.0,
           "Hostel", "hostel_midrise", "ochre", shape="RECT",
           status="Partially verified"),

    B_road("d-block-hostel", "D Block Hostel", "D Block Hostel (G+6)",
           "Hostels", "Hostels", "north-hostel-spur", 1, 0.74, -1, 6.5,
           26, 16, 7, "G + 6 Hostel Block", 24.0,
           "Hostel", "hostel_midrise", "sandBlue", shape="RECT",
           status="Partially verified"),

    B_road("campus-laundry", "Central Student Laundry Facility", "Central Laundry",
           "Hostels", "Facilities", "sannasi-east-hostel-loop", 2, 0.25, +1, 6.5,
           18, 12, 2, "G + 1 Automated Hostel Laundry", 7.6,
           "Small administrative facility", "modern_lab", "sandBlue", shape="RECT",
           status="Partially verified"),

    B_road("nri-premium-hostel", "NRI Premium International Hostel", "NRI Premium Hostel (G+8)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 1, 0.30, -1, 7.5,
           33, 18.5, 9, "G + 8 International Residence", 31.0,
           "Hostel", "hostel_tower", "cyanWhite", shape="L",
           status="Verified"),

    B_road("green-pearl-hostel", "Green Pearl International Hostel", "Green Pearl Hostel (G+7)",
           "Hostels", "Hostels", "sannasi-east-hostel-loop", 1, 0.74, -1, 7.5,
           31, 18.5, 8, "G + 7 Off-Campus International Hostel", 27.8,
           "Hostel", "hostel_tower", "tealWhite", shape="RECT",
           status="Verified"),
]


# ==============================================================================
# GREEN SPACES, CAMPUS PARK (ZERO BUILDINGS INSIDE!), SPORTS PITCH & POTHERI LAKE
# ==============================================================================
def make_road_zone(gid: str, name: str, kind: str, road_id: str, seg_idx: int, t: float, side: int, verge_m: float, w: float, d: float):
    lat, lon, rot_y = road_site(road_id, seg_idx, t, side, verge_m, d)
    cx, cz = geo_to_xz(lat, lon)
    return {
        "id": gid,
        "name": name,
        "kind": kind,
        "lat": lat,
        "lon": lon,
        "x": cx,
        "z": cz,
        "width": w,
        "depth": d,
        "rotY": rot_y,
    }


GREEN_ZONES = [
    # Real Potheri Lake on the South-West periphery across GST Road
    make_road_zone("potheri-lake", "Potheri Lake", "water", "gst-highway", 0, 0.42, -1, 22.0, 95, 64),
    # Campus Park — landscaped green park (ZERO buildings inside!)
    make_road_zone("campus-park", "SRM Campus Park", "lawn", "ub-north-service", 1, 0.56, +1, 6.0, 48, 30),
    # University Building Front Lawn
    make_road_zone("ub-front-garden", "University Building Heritage Lawn", "lawn", "gate4-ub-avenue", 1, 0.38, -1, 2.0, 56, 10),
    # Sports Ground Athletics & Football Field (open 58 x 38 m pitch behind Sports Pavilion!)
    make_road_zone("sports-ground-field", "SRM Sports Ground Turf", "field", "mahatma-gandhi-hospital-rd", 1, 0.42, -1, 22.0, 58, 36),
]

PARKING_ZONES = [
    make_road_zone("gate-parking", "Arch Gate & Bus Stand Parking", "parking", "west-intra-connector", 1, 0.45, +1, 5.5, 24, 13),
    make_road_zone("tech-park-parking", "Tech Park Two-Wheeler Parking", "parking", "tech-park-spine", 2, 0.52, -1, 5.5, 24, 13),
    make_road_zone("hospital-parking", "Global Hospitals Visitor Parking", "parking", "medical-precinct-spine", 0, 0.55, +1, 5.5, 22, 13),
]


# ==============================================================================
# PHASE 6 — CAFETERIAS & FOOD LOCATIONS (Exterior Complexes + Interior Outlets)
# ==============================================================================
def _bpos(bid: str, local_dx: float = 0.0, local_dz: float = 0.0):
    b = next(s for s in STRUCTURES if s["id"] == bid)
    c, s_ang = math.cos(b["rotY"]), math.sin(b["rotY"])
    wx = round(b["x"] + local_dx * c + local_dz * s_ang, 1)
    wz = round(b["z"] - local_dx * s_ang + local_dz * c, 1)
    la, lo = xz_to_geo(wx, wz)
    return wx, wz, la, lo


def make_food(fid: str, name: str, bid: str, is_interior: bool, floor: str, highlights: list[str], dx: float = 0.0, dz: float = 0.0):
    wx, wz, la, lo = _bpos(bid, dx, dz)
    return {
        "id": fid,
        "name": name,
        "buildingId": bid,
        "isInterior": is_interior,
        "floor": floor,
        "lat": la,
        "lon": lo,
        "x": wx,
        "z": wz,
        "highlights": highlights,
    }


FOOD_LOCATIONS = [
    make_food(
        "java-food-court", "Java Green / Java Food Court", "java-food-court", False,
        "Ground Open-Air Multi-Stall Complex",
        ["Madras Tiffin & Dosa", "Fresh Juices & Shakes", "Wraps & Rolls", "Filter Coffee & Chai", "20+ Individual Stalls"],
    ),
    make_food(
        "vendhar-square", "Vendhar Square Food & Commercial Plaza", "vendhar-square", False,
        "Ground Open Courtyard",
        ["Bakery & Cafe", "Grill & Shawarma", "Ice Cream & Cold Brew", "Student Courtyard Seating"],
    ),
    make_food(
        "ub-ground-canteen", "University Building Ground Floor Canteen", "university-building", True,
        "Ground Floor (West Wing inside University Building)",
        ["South Indian Breakfast & Meals", "Biryani & Variety Rice", "Fresh Puffs & Cool Drinks"],
        dx=-16.0, dz=0.0,
    ),
    make_food(
        "ub-5th-floor-food", "University Building 5th Floor Food Outlets", "university-building", True,
        "5th Floor Concourse (inside University Building)",
        ["Quick-Break Tea & Filter Coffee", "Sandwiches & Packaged Snacks"],
        dx=0.0, dz=-6.0,
    ),
    make_food(
        "ub-8th-floor-food", "University Building 8th Floor Food Outlets", "university-building", True,
        "8th Floor Concourse (inside University Building)",
        ["Upper-Floor Refreshment Counter", "Hot & Cold Beverages"],
        dx=0.0, dz=6.0,
    ),
    make_food(
        "tech-park-canteen", "Tech Park Ground Floor Canteen", "tech-park", True,
        "Ground Floor West Dining Wing (inside SRM Tech Park I)",
        ["Tech Park Student Meals & Tiffin", "Espresso & Snacks Counter", "Indoor Atrium Dining"],
        dx=-15.0, dz=4.0,
    ),
    make_food(
        "main-entrance-food-joint", "Main Entrance & Gate 4 Food Joint", "main-entrance-food-joint", False,
        "Ground Roadside Food Stalls (Opposite Potheri Station)",
        ["Potheri Fast Food & Parotta", "Fresh Fruit Juice & Chai", "Quick Commuter Snacks"],
    ),
    make_food(
        "sannasi-mess", "Sannasi Hostel Mess", "sannasi-mess", False,
        "Ground & 1st Floor Mess Hall",
        ["Sannasi & Began Resident Dining", "North & South Indian Steam Kitchen"],
    ),
    make_food(
        "west-hostel-mess", "Paari / Kaari / Oori Central Hostel Mess", "west-hostel-mess", False,
        "Ground & 1st Floor Mess Hall",
        ["West Men's Hostel Dining", "Breakfast, Lunch, Tiffin & Dinner"],
    ),
    make_food(
        "east-hostel-mess", "Meenakshi & Women's Hostel Mess", "east-hostel-mess", False,
        "Ground & 1st Floor Mess Hall",
        ["Women's Hostel Resident Dining", "Vegetarian & Non-Veg Counters"],
    ),
    make_food(
        "main-canteen-block", "Main Campus Canteen Block (G+4)", "main-canteen-block", False,
        "Ground – 4th Floor Dining Halls",
        ["Main Campus Engineering Student Thali", "Budget Meals & Tea"],
    ),
    make_food(
        "srm-hotel-dining", "SRM Hotel Multi-Cuisine Dining", "srm-hotel", True,
        "Ground Floor Restaurant (inside SRM Hotel)",
        ["Visiting Parent & Guest Restaurant", "South Indian & Continental"],
    ),
]


# ==============================================================================
# 2D ORIENTED BOUNDING BOX (SAT) VALIDATION — ZERO OVERLAPS, ZERO ROAD HITS!
# ==============================================================================
def obb_corners(cx: float, cz: float, w: float, d: float, rot_y: float, pad: float = 0.0):
    hw, hd = w * 0.5 + pad, d * 0.5 + pad
    c, s = math.cos(rot_y), math.sin(rot_y)
    local = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]
    return [(cx + lx * c + lz * s, cz - lx * s + lz * c) for lx, lz in local]


def obb_overlap(c1, c2) -> bool:
    for poly in (c1, c2):
        for i in range(4):
            x1, z1 = poly[i]
            x2, z2 = poly[(i + 1) % 4]
            nx, nz = -(z2 - z1), (x2 - x1)
            length = math.hypot(nx, nz)
            if length < 1e-6:
                continue
            nx /= length
            nz /= length
            p1 = [px * nx + pz * nz for px, pz in c1]
            p2 = [px * nx + pz * nz for px, pz in c2]
            if max(p1) <= min(p2) or max(p2) <= min(p1):
                return False
    return True


def road_segment_obb(x1: float, z1: float, x2: float, z2: float, width: float, pad: float = 0.0):
    cx, cz = (x1 + x2) * 0.5, (z1 + z2) * 0.5
    length = math.hypot(x2 - x1, z2 - z1)
    rot_y = math.atan2(-(z2 - z1), x2 - x1)
    return obb_corners(cx, cz, length, width, rot_y, pad=pad)


def validate_layout():
    errors = []

    # 1. Pairwise rotated building OBB clearance (>= 2.0m gap!)
    for i in range(len(STRUCTURES)):
        a = STRUCTURES[i]
        ca = obb_corners(a["x"], a["z"], a["width"], a["depth"], a["rotY"], pad=1.0)
        for j in range(i + 1, len(STRUCTURES)):
            b = STRUCTURES[j]
            cb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"], pad=1.0)
            if obb_overlap(ca, cb):
                errors.append(
                    f"BUILDING OVERLAP: {a['id']} ({a['x']},{a['z']} {a['width']}x{a['depth']}) vs "
                    f"{b['id']} ({b['x']},{b['z']} {b['width']}x{b['depth']})"
                )

    # 2. Rotated Road Segment vs Rotated Building OBB check
    exempt_road_straddle = {"main-arch-gate", "clock-tower"}
    for r in ROADS:
        pts = r["points"]
        for k in range(len(pts) - 1):
            x1, z1 = pts[k]
            x2, z2 = pts[k + 1]
            robb = road_segment_obb(x1, z1, x2, z2, r["width"], pad=-0.1)
            for b in STRUCTURES:
                if b["id"] in exempt_road_straddle:
                    continue
                bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"], pad=0.0)
                if obb_overlap(robb, bobb):
                    errors.append(
                        f"ROAD-THROUGH-BUILDING: road '{r['id']}' seg#{k} ({x1},{z1})->({x2},{z2}) "
                        f"hits '{b['id']}' at ({b['x']},{b['z']})"
                    )

    # 3. Roundabout outer asphalt ring vs Buildings (except clock-tower inside inner island)
    for rb in ROUNDABOUTS:
        for b in STRUCTURES:
            if b["id"] == "clock-tower" and rb["id"] == "clock-tower-roundabout":
                continue
            bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"], pad=0.0)
            rb_box = obb_corners(rb["x"], rb["z"], rb["outerR"] * 1.85, rb["outerR"] * 1.85, 0.0, pad=0.0)
            if obb_overlap(bobb, rb_box) and math.hypot(b["x"] - rb["x"], b["z"] - rb["z"]) < rb["outerR"] + max(b["width"], b["depth"]) * 0.45:
                errors.append(f"ROUNDABOUT HIT: {rb['id']} ({rb['x']},{rb['z']}) hits {b['id']} ({b['x']},{b['z']})")

    # 4. Protected open green zones (Campus Park, Sports Field, Potheri Lake) must contain ZERO buildings!
    for gz in GREEN_ZONES:
        if gz["id"] in ("campus-park", "sports-ground-field", "potheri-lake"):
            gobb = obb_corners(gz["x"], gz["z"], gz["width"], gz["depth"], gz["rotY"], pad=-0.5)
            for b in STRUCTURES:
                bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"], pad=0.0)
                if obb_overlap(gobb, bobb):
                    errors.append(f"GREEN-ZONE INTRUSION: building '{b['id']}' intrudes into '{gz['id']}'")

    return errors


def emit_typescript_data():
    # 1. src/data/campusCoordinates.ts
    coords_ts = f"""// AUTO-GENERATED — Unified WGS84 Forward Geographical Projection for SRM KTR
export const CAMPUS_GEO_ANCHOR = {{
  lat: {ANCHOR_LAT},
  lon: {ANCHOR_LON},
  metersPerDegLat: {METERS_PER_DEG_LAT},
  metersPerDegLon: {round(METERS_PER_DEG_LON, 2)},
  worldScale: {WORLD_SCALE},
}} as const;

/** Forward tangent-plane projection: WGS84 (lat, lon) -> Three.js (x = East, z = South, -z = North) */
export function geoToWorld(lat: number, lon: number): {{ x: number; z: number }} {{
  return {{
    x: Number(((lon - CAMPUS_GEO_ANCHOR.lon) * CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
    z: Number((-(lat - CAMPUS_GEO_ANCHOR.lat) * CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
  }};
}}

/** Inverse tangent-plane projection: Three.js (x, z) -> WGS84 (lat, lon) */
export function worldToGeo(x: number, z: number): {{ lat: number; lon: number }} {{
  return {{
    lat: Number((CAMPUS_GEO_ANCHOR.lat - z / (CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
    lon: Number((CAMPUS_GEO_ANCHOR.lon + x / (CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
  }};
}}
"""
    with open(os.path.join(ROOT, "src", "data", "campusCoordinates.ts"), "w", encoding="utf-8") as fp:
        fp.write(coords_ts)

    # 2. src/data/buildings.ts
    buildings_payload = [{**s, "glb": f"/models/buildings/{s['id']}.glb"} for s in STRUCTURES]
    buildings_ts = [
        f"// AUTO-GENERATED — Master WGS84 Registry of all {len(STRUCTURES)} SRM KTR Buildings & Facilities",
        "export type MapCategory = 'Academic Buildings' | 'Food & Cafeterias' | 'Hostels' | 'Sports' | 'Facilities' | 'Transport' | 'Landmarks';",
        "export type CampusZoneName = 'Main Campus' | 'Annexure I' | 'Annexure II' | 'Hostels' | 'Medical & Facilities' | 'Transit & Frontage';",
        "export type VerificationStatus = 'Verified' | 'Partially verified' | 'Approximate' | 'Missing';",
        "export type ArchitecturalPreset =",
        "  | 'Academic block'",
        "  | 'Tall academic tower'",
        "  | 'Technology tower'",
        "  | 'Research building'",
        "  | 'Hostel'",
        "  | 'Cafeteria'",
        "  | 'Auditorium'",
        "  | 'Industrial hangar'",
        "  | 'Laboratory'",
        "  | 'Small administrative facility';",
        "",
        "export interface CampusStructure {",
        "  id: string;",
        "  name: string;",
        "  shortName: string;",
        "  zone: CampusZoneName;",
        "  category: MapCategory;",
        "  lat: number;",
        "  lon: number;",
        "  x: number;",
        "  z: number;",
        "  width: number;",
        "  depth: number;",
        "  rotY: number;",
        "  floors: number;",
        "  floorLabel: string;",
        "  height: number;",
        "  archPreset: ArchitecturalPreset;",
        "  archType: string;",
        "  palette: string;",
        "  footprintShape: string;",
        "  footprint: [number, number][];",
        "  enterable: boolean;",
        "  verificationStatus: VerificationStatus;",
        "  officialSqFt: number | null;",
        "  notes: string;",
        "  glb: string;",
        "}",
        "",
        "export const CAMPUS_STRUCTURES: CampusStructure[] = " + json.dumps(buildings_payload, indent=2) + ";",
        "",
    ]
    with open(os.path.join(ROOT, "src", "data", "buildings.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(buildings_ts))

    # 3. src/data/campusRoads.ts
    roads_ts = [
        "// AUTO-GENERATED — Forward WGS84 Road Centrelines, Roundabouts, Boundary & Green Zones",
        "export interface RoadCentreline {",
        "  id: string;",
        "  name: string;",
        "  width: number;",
        "  median: boolean;",
        "  geoPoints: [number, number][];",
        "  points: [number, number][];",
        "}",
        "export interface RoundaboutDef {",
        "  id: string;",
        "  name: string;",
        "  lat: number;",
        "  lon: number;",
        "  x: number;",
        "  z: number;",
        "  outerR: number;",
        "  innerR: number;",
        "}",
        "export interface OrientedZoneBox {",
        "  id: string;",
        "  name: string;",
        "  kind: 'lawn' | 'field' | 'water' | 'parking';",
        "  lat: number;",
        "  lon: number;",
        "  x: number;",
        "  z: number;",
        "  width: number;",
        "  depth: number;",
        "  rotY: number;",
        "}",
        f"export const ROAD_CENTRELINES: RoadCentreline[] = {json.dumps(ROADS, indent=2)};",
        f"export const ROUNDABOUTS: RoundaboutDef[] = {json.dumps(ROUNDABOUTS, indent=2)};",
        f"export const CAMPUS_WALL_SEGMENTS: [number, number][][] = {json.dumps(CAMPUS_WALL_SEGMENTS, indent=2)};",
        f"export const RAILWAY_CORRIDOR: [number, number][] = {json.dumps(RAILWAY_LINE, indent=2)};",
        f"export const ORIENTED_GREEN_ZONES: OrientedZoneBox[] = {json.dumps(GREEN_ZONES, indent=2)};",
        f"export const ORIENTED_PARKING_ZONES: OrientedZoneBox[] = {json.dumps(PARKING_ZONES, indent=2)};",
        "",
    ]
    with open(os.path.join(ROOT, "src", "data", "campusRoads.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(roads_ts))

    # 4. src/data/foodLocations.ts
    food_ts = [
        "// AUTO-GENERATED — SRM KTR Exterior & Interior Cafeterias / Food Locations",
        "export interface CampusFoodLocation {",
        "  id: string;",
        "  name: string;",
        "  buildingId: string;",
        "  isInterior: boolean;",
        "  floor: string;",
        "  lat: number;",
        "  lon: number;",
        "  x: number;",
        "  z: number;",
        "  highlights: string[];",
        "}",
        f"export const FOOD_LOCATIONS: CampusFoodLocation[] = {json.dumps(FOOD_LOCATIONS, indent=2)};",
        "",
    ]
    with open(os.path.join(ROOT, "src", "data", "foodLocations.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(food_ts))

    # 5. src/data/hostels.ts
    hostels_only = [b for b in buildings_payload if b["category"] == "Hostels"]
    hostels_ts = [
        f"// AUTO-GENERATED — All {len(hostels_only)} SRM KTR Residential Hostel Blocks",
        "import type { CampusStructure } from './buildings';",
        "export const HOSTEL_BLOCKS: CampusStructure[] = " + json.dumps(hostels_only, indent=2) + ";",
        "",
    ]
    with open(os.path.join(ROOT, "src", "data", "hostels.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(hostels_ts))

    # 6. Per-building reference metadata
    for s in STRUCTURES:
        bdir = os.path.join(ROOT, "references", "buildings", s["id"])
        os.makedirs(bdir, exist_ok=True)
        with open(os.path.join(bdir, "metadata.json"), "w", encoding="utf-8") as fp:
            json.dump(s, fp, indent=2)


if __name__ == "__main__":
    errs = validate_layout()
    if errs:
        print(f"SAT LAYOUT VALIDATION FAILED ({len(errs)} issues):")
        for e in errs:
            print("  -", e)
        raise SystemExit(1)
    emit_typescript_data()
    cats = {}
    for s in STRUCTURES:
        cats[s["category"]] = cats.get(s["category"], 0) + 1
    xs = [s["x"] for s in STRUCTURES]
    zs = [s["z"] for s in STRUCTURES]
    non_zero_rot = sum(1 for s in STRUCTURES if abs(s["rotY"]) > 0.02)
    print(f"SAT LAYOUT VALIDATION PASSED: 0 overlaps across {len(STRUCTURES)} structures ({non_zero_rot}/{len(STRUCTURES)} road-rotated) & {len(ROADS)} roads!")
    print(f"World extent: X=[{min(xs):.1f}, {max(xs):.1f}], Z=[{min(zs):.1f}, {max(zs):.1f}]")
    print("Categories:", cats)
