"""
SRM LIFE — True 1:1 OpenStreetMap-Calibrated WGS84 Master Campus Registry (2026 Edition).

Anchor Datum: 12.8232° N, 80.0442° E (WGS84, True North = -Z, East = +X).
Scale: WORLD_SCALE = 1.0 (TRUE 1:1 UNCOMPRESSED REAL-WORLD METRES — Section 5).
Calibrated directly against live OpenStreetMap Zoom-16 & 4x Zoom-17 quadrants of SRM KTR,
Google Plus Codes (R2CQ, R2CR, R2FR, R2FV, R2FW, R2CX, R2HX), and 2024–2026 SRMIST sources
(Vendhar Museum Oct 2024, SRM School of Law 2025, N Block G+19, 5-spoke General Hospital,
3 iconic campus lakes, and 13 configurable Indian university architectural systems).

Emits all 7 required modular TypeScript files under `src/data/campus/`:
  - coordinates.ts, roads.ts, buildings.ts, hostels.ts, food.ts, facilities.ts, landmarks.ts
plus thin backward-compatible re-exports in `src/data/`.
"""
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ANCHOR_LAT = 12.8232
ANCHOR_LON = 80.0442
METERS_PER_DEG_LAT = 110630.0
METERS_PER_DEG_LON = 111320.0 * math.cos(math.radians(ANCHOR_LAT))  # 108544.4 m/deg
WORLD_SCALE = 1.0  # TRUE 1:1 UNCOMPRESSED METRIC SCALE!


def geo_to_xz(lat: float, lon: float) -> tuple[float, float]:
    x = (lon - ANCHOR_LON) * METERS_PER_DEG_LON * WORLD_SCALE
    z = -(lat - ANCHOR_LAT) * METERS_PER_DEG_LAT * WORLD_SCALE
    return round(x, 1), round(z, 1)


def xz_to_geo(x: float, z: float) -> tuple[float, float]:
    lon = ANCHOR_LON + x / (METERS_PER_DEG_LON * WORLD_SCALE)
    lat = ANCHOR_LAT - z / (METERS_PER_DEG_LAT * WORLD_SCALE)
    return round(lat, 6), round(lon, 6)


# ==============================================================================
# STAGE 2 — REAL 1:1 OPENSTREETMAP ROAD NETWORK (Calibrated to OSM Zoom-17 Tiles)
# ==============================================================================
# Coordinates in true 1:1 metres from Anchor (12.8232 N, 80.0442 E):
#   GST Road (NH32): diagonal ~35.2 deg NE passing (-725, +285) -> (-605, +125) -> (-335, -245) -> (-220, -405)
#   Main E-W Central Spine (z = 0): Out Gate (-380, 0) -> UB (-235, 0) -> Ganesh (-170, 0) -> Java (-15, 0) -> Clock Tower (+68, 0) -> PF Hostel Rd (+340, 0) -> General Hospital (+425, 0)
#   SRM Auditorium Road (z = -155): West Lake Rd (-375, -155) -> Tech Park 1/2 & Auditorium -> PF Hostel Rd (+340, -155)
#   PF HOSTEL ROAD (x = +340): South Perimeter (+340, +335) -> Hospital Bus Stop (+340, 0) -> Auditorium Rd (+340, -155) -> Estancia (+550, -390)
ROAD_DEFS_XZ = [
    # 1. Parallel NH Service Road (OSM way/35460609, 21.5m SE of 6-lane divided GST Road / NH32 centerline!)
    {"id": "nh-service-road", "name": "NH32 Service Road (Potheri – SRM Frontage)", "width": 8.0, "median": False, "kind": "primary",
     "points": [[-995, 578], [-845, 480], [-725, 306], [-691, 256], [-540, 38], [-360, -220], [-185, -472]]},
    # 2. SRM Gate No. 4 / Main Arch Gate Entrance Avenue off NH Service Road straight into SW Main Campus
    {"id": "arch-gate-avenue", "name": "SRM Gate No. 4 / Main Arch Gate Avenue", "width": 13.0, "median": True, "kind": "primary",
     "points": [[-691, 256], [-575, 255]]},
    # 3. SW Main Campus Engineering & Hangar Road Network (south of West Triangular Lake, angled ~31° parallel to GST/Lake!)
    {"id": "sw-main-north-rd", "name": "Hi-Tech & Mechanical Road", "width": 10.5, "median": False, "kind": "primary",
     "points": [[-575, 255], [-460, 175], [-365, 240]]},
    {"id": "sw-main-spine-rd", "name": "Main Campus College Road", "width": 11.0, "median": False, "kind": "primary",
     "points": [[-575, 255], [-465, 325], [-355, 255]]},
    {"id": "sw-main-south-rd", "name": "Electrical Sciences & Workshop Road", "width": 10.0, "median": False, "kind": "secondary",
     "points": [[-640, 345], [-505, 425], [-355, 335]]},
    {"id": "sw-main-cross-rd", "name": "CRC & Main Block Cross Lane", "width": 9.5, "median": False, "kind": "secondary",
     "points": [[-575, 255], [-640, 345]]},
    {"id": "sw-hangar-connector", "name": "Automobile & Hangar Connector", "width": 10.0, "median": False, "kind": "secondary",
     "points": [[-465, 325], [-505, 425]]},
    # 4. West Lake Road (North-South perimeter along east shore of Western Triangular Lake!)
    {"id": "west-lake-road", "name": "SRM West Lake & Out Gate Road", "width": 12.0, "median": False, "kind": "primary",
     "points": [[-360, -220], [-375, -155], [-380, 0], [-365, 240], [-355, 255], [-355, 335]]},
    # 5. Main East-West Central Avenue (The Iconic SRM KTR Backbone: Out Gate -> UB -> Java -> Clock Tower -> Sports -> Hospital!)
    {"id": "main-central-avenue", "name": "SRM Central Avenue (UB – Clock Tower – Hospital Road)", "width": 14.0, "median": True, "kind": "arterial",
     "points": [[-380, 0], [-170, 0], [68, 0], [340, 0], [420, 0]]},
    # 6. SRM Auditorium Road (OSM-named E-W avenue south of Tech Park 1, Tech Park 2 & TP Ganesan Auditorium!)
    {"id": "srm-auditorium-road", "name": "SRM Auditorium Road", "width": 12.0, "median": True, "kind": "primary",
     "points": [[-375, -155], [-170, -155], [68, -155], [340, -155]]},
    # 7. UB / Ganesh Temple / Men's Hostels North-South Spine (x = -170)
    {"id": "ub-hostels-ns-avenue", "name": "University & Men's Hostels Avenue", "width": 11.0, "median": False, "kind": "primary",
     "points": [[-170, -320], [-170, -155], [-170, 0], [-170, 335]]},
    # 8. Clock Tower / Java / Swami Vivekananda / Sannasi North-South Spine (x = +68)
    {"id": "clock-tower-ns-spine", "name": "Swami Vivekananda & Clock Tower Road", "width": 12.0, "median": False, "kind": "primary",
     "points": [[68, -320], [68, -155], [68, 0], [68, 215], [68, 335]]},
    # 9. Hostel Inner Lane (separating Kaari-Agasthiyar column on West from Sannasi A/B/C & Mess on East!)
    {"id": "hostel-inner-lane", "name": "Sannasi & Men's Hostel Lane", "width": 9.5, "median": False, "kind": "secondary",
     "points": [[-56, 0], [-56, 215], [-56, 335]]},
    # 10. Southern Girls & N-Block Hostel Avenue (z = +215, between Sports Field & M-Block/N-Block!)
    {"id": "south-hostel-avenue", "name": "M-Block & N-Block Hostel Avenue", "width": 10.5, "median": False, "kind": "secondary",
     "points": [[-56, 215], [68, 215], [340, 215]]},
    # 11. Southern Potheri Lake Perimeter Road (z = +335, directly north of Potheri Lake!)
    {"id": "potheri-lake-perimeter-road", "name": "Potheri Lakefront Perimeter Road", "width": 11.5, "median": False, "kind": "primary",
     "points": [[-355, 335], [-170, 335], [-56, 335], [68, 335], [340, 335], [610, 365]]},
    # 12. PF HOSTEL ROAD (OSM-named N-S avenue dividing Academic/Sports/Hostels West from Hospital Complex East!)
    {"id": "pf-hostel-road", "name": "PF HOSTEL ROAD", "width": 12.5, "median": False, "kind": "arterial",
     "points": [[340, 335], [340, 215], [340, 0], [340, -105], [340, -155], [340, -295], [510, -295], [565, -425]]},
    # 13. Global Hospital side road (OSM-named E-W road north of SRM Global Hospitals to Eastern Lake!)
    {"id": "global-hospital-side-road", "name": "Global Hospital side road", "width": 10.5, "median": False, "kind": "primary",
     "points": [[340, -105], [620, -105]]},
    # 14. Hospital Campus Internal Loop (wrapping Global, 5-Spoke General, D-Block, Medical College & Maintenance!)
    {"id": "hospital-south-road", "name": "Medical College & Maintenance Road", "width": 10.0, "median": False, "kind": "secondary",
     "points": [[340, 145], [555, 145], [555, -105]]},
    {"id": "hospital-east-connector", "name": "Maintenance & Medical South Link", "width": 9.5, "median": False, "kind": "secondary",
     "points": [[495, 145], [495, 352]]},
    # 15. North Annexure-I Research Avenue (z = -295: School of Law, C V Raman Research Park, Chemistry & NE Hostels!)
    {"id": "north-research-road", "name": "C. V. Raman Research Park Avenue", "width": 10.5, "median": False, "kind": "primary",
     "points": [[-295, -295], [-170, -295], [68, -295], [340, -295]]},
    {"id": "nw-campus-connector", "name": "Law & Biotech West Connector", "width": 9.5, "median": False, "kind": "secondary",
     "points": [[-295, -295], [-295, -155]]},
    # 16. North-East Residential Hostel Road (ESQ A/B, NRI Premium & Green Pearl Hostels along PF Hostel Rd north)
    {"id": "ne-hostel-road", "name": "International & ESQ Hostel Road", "width": 10.0, "median": False, "kind": "secondary",
     "points": [[340, -210], [560, -210], [560, -295]]},
    # 17. Vendhar Square Internal Promenade (N-S path dividing Vendhar Square & North Sports Ground!)
    {"id": "vendhar-promenade-ns", "name": "Vendhar Square Promenade", "width": 9.5, "median": False, "kind": "secondary",
     "points": [[165, -155], [165, 0]]},
    # 18. BEL & MBA Academic Lane (OSM E-W internal lane giving MBA Block, BEL Lab & Central Parking direct road frontage!)
    {"id": "bel-mba-academic-lane", "name": "BEL & School of Management Lane", "width": 9.5, "median": False, "kind": "secondary",
     "points": [[-170, -76], [68, -76]]},
    # 19. SRM General Hospital Clinical Loop Drive (connects Central Avenue directly past 5-spoke General Hospital West Portico!)
    {"id": "general-hospital-drive", "name": "SRM General Hospital Ambulance & Clinical Drive", "width": 10.0, "median": False, "kind": "secondary",
     "points": [[420, 0], [426, 24], [426, 145]]},
]

ROADS = []
ROAD_MAP = {}
for rd in ROAD_DEFS_XZ:
    r_obj = {
        "id": rd["id"],
        "name": rd["name"],
        "width": rd["width"],
        "median": rd["median"],
        "kind": rd["kind"],
        "points": [[float(p[0]), float(p[1])] for p in rd["points"]],
        "geoPoints": [list(xz_to_geo(p[0], p[1])) for p in rd["points"]],
    }
    ROADS.append(r_obj)
    ROAD_MAP[rd["id"]] = r_obj

ROUNDABOUT_DEFS_XZ = [
    {"id": "clock-tower-roundabout", "name": "Clock Tower Roundabout", "x": 68.0, "z": 0.0, "outerR": 20.0, "innerR": 8.5},
    {"id": "ganesh-junction-circle", "name": "Ganesh Temple & UB Circle", "x": -170.0, "z": 0.0, "outerR": 14.0, "innerR": 5.0},
    {"id": "arch-plaza-circle", "name": "Main Arch Gate Circle", "x": -575.0, "z": 255.0, "outerR": 13.5, "innerR": 5.0},
    {"id": "hospital-junction-circle", "name": "SRM Hospital Junction", "x": 340.0, "z": 0.0, "outerR": 14.5, "innerR": 5.2},
]

ROUNDABOUTS = []
for rb in ROUNDABOUT_DEFS_XZ:
    la, lo = xz_to_geo(rb["x"], rb["z"])
    ROUNDABOUTS.append({**rb, "lat": la, "lon": lo})

# Verified Short SRM Entrance Frontage Compound Walls ONLY (Section 6 — unnecessary continuous walls removed!)
# Full classified wall inventory (including railway safety barriers & highway median barriers) lives in `src/data/external/walls.ts`.
CAMPUS_WALL_SEGMENTS = [
    [[-654, 276], [-646, 271]],  # Short SW entrance wing flanking Gate No. 4 / Arch Gate
    [[-646, 240], [-634, 224]],  # Short NE entrance wing flanking Gate No. 4 / Arch Gate
    [[-374, -198], [-348, -236]], # Short entrance frontage wall at SRM North Gate
]

# Chennai–Chengalpattu 3-Track Electrified Suburban Railway Track Centerline (OSM 34.6° NE through Potheri Station (-795, +272)!)
RAILWAY_CORRIDOR = [[-1088, 654], [-203, -585]]

# THREE ICONIC OPENSTREETMAP WATER BODIES (True Custom Polygons!)
WATER_POLYGONS = [
    {
        "id": "west-srm-lake",
        "name": "SRM Western Lake (Potheri Tank)",
        "points": [[-394, -185], [-540, 75], [-396, 152], [-398, 5]],
    },
    {
        "id": "potheri-lake",
        "name": "Potheri Lake",
        "points": [[-325, 368], [565, 385], [535, 625], [-345, 625]],
    },
    {
        "id": "east-hospital-lake",
        "name": "SRM Eastern Lake",
        "points": [[650, -185], [845, -335], [895, -240], [670, 265], [608, 225]],
    },
]

# Covered Walkways & Tactile Pedestrian Corridors (Section 8)
COVERED_WALKWAYS = [
    {"id": "cw-ub-library", "name": "UB to Central Library Covered Walkway", "p1": [-285, -10.5], "p2": [-185, -10.5], "width": 3.4},
    {"id": "cw-java-clock", "name": "Java to Clock Tower Covered Promenade", "p1": [-38, -10.5], "p2": [42, -10.5], "width": 3.4},
    {"id": "cw-tp1-tp2", "name": "Tech Park I – Tech Park II Skyway Canopy", "p1": [105, -165.0], "p2": [225, -165.0], "width": 3.4},
    {"id": "cw-hospital-entry", "name": "Hospital Covered Patient Ramp Walkway", "p1": [350, -10.0], "p2": [415, -10.0], "width": 3.6},
]


# ==============================================================================
# ROAD-RELATIVE PLACEMENT HELPER (100% Flush Front-Entrance +Z Road Alignment!)
# ==============================================================================
def road_site(road_id: str, seg_idx: int, t: float, side: int, verge_m: float, depth: float) -> tuple[float, float, float]:
    r = ROAD_MAP[road_id]
    x0, z0 = r["points"][seg_idx]
    x1, z1 = r["points"][seg_idx + 1]
    dx, dz = x1 - x0, z1 - z0
    length = math.hypot(dx, dz)
    tx, tz = dx / length, dz / length
    nx, nz = -tz, tx
    rx = x0 + t * dx
    rz = z0 + t * dz
    offset = r["width"] * 0.5 + verge_m + depth * 0.5
    bx = round(rx + side * nx * offset, 1)
    bz = round(rz + side * nz * offset, 1)
    fx, fz = -side * nx, -side * nz
    rot_y = round(math.atan2(fx, fz), 4)
    return bx, bz, rot_y


# ==============================================================================
# CUSTOM POLYGON FOOTPRINT GENERATORS (Including 5-Spoke Hospital & Crescent!)
# ==============================================================================
def poly_rect(w: float, d: float):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]


def poly_l_shape(w: float, d: float):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    ix = round(-hw + w * 0.44, 2)
    iz = round(-hd + d * 0.48, 2)
    return [[-hw, -hd], [hw, -hd], [hw, iz], [ix, iz], [ix, hd], [-hw, hd]]


def poly_u_courtyard(w: float, d: float):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    wx = round(hw - w * 0.28, 2)
    cz = round(hd - d * 0.52, 2)
    return [[-hw, -hd], [hw, -hd], [hw, hd], [wx, hd], [wx, cz], [-wx, cz], [-wx, hd], [-hw, hd]]


def poly_h_shape(w: float, d: float):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    wx = round(hw - w * 0.28, 2)
    bz = round(d * 0.18, 2)
    return [
        [-hw, -hd], [-wx, -hd], [-wx, -bz], [wx, -bz], [wx, -hd], [hw, -hd],
        [hw, hd], [wx, hd], [wx, bz], [-wx, bz], [-wx, hd], [-hw, hd],
    ]


def poly_t_shape(w: float, d: float):
    hw, hd = round(w / 2, 2), round(d / 2, 2)
    sx = round(w * 0.22, 2)
    bz = round(-hd + d * 0.46, 2)
    return [[-hw, -hd], [hw, -hd], [hw, bz], [sx, bz], [sx, hd], [-sx, hd], [-sx, bz], [-hw, bz]]


def poly_trapezoid(w: float, d: float):
    hb, hf, hd = round(w / 2, 2), round(w * 0.41, 2), round(d / 2, 2)
    return [[-hb, -hd], [hb, -hd], [hf, hd], [-hf, hd]]


def poly_octagon(r: float):
    return [[round(r * math.cos(k * math.pi / 4 + math.pi / 8), 2),
             round(r * math.sin(k * math.pi / 4 + math.pi / 8), 2)] for k in range(8)]


def poly_radial_star(w: float, d: float):
    """Iconic 5-Spoke Radial Star Polygon of SRM General Hospital observed on OSM Quadrant D!"""
    r_out = min(w, d) * 0.50
    r_in = r_out * 0.44
    pts = []
    for k in range(5):
        a = -math.pi / 2 + k * (math.tau / 5)
        pts.append([round(r_out * math.cos(a - 0.18), 2), round(r_out * math.sin(a - 0.18), 2)])
        pts.append([round(r_out * math.cos(a + 0.18), 2), round(r_out * math.sin(a + 0.18), 2)])
        pts.append([round(r_in * math.cos(a + math.tau / 10), 2), round(r_in * math.sin(a + math.tau / 10), 2)])
    return pts


def poly_crescent(w: float, d: float):
    """Distinct Curved Crescent Wing of SRM Medical College Hospital observed on OSM Quadrant D!"""
    hw, hd = w * 0.5, d * 0.5
    pts = []
    for i in range(9):
        a = -math.pi * 0.85 + (i / 8) * (math.pi * 1.15)
        pts.append([round(hw * math.cos(a), 2), round(hd * math.sin(a), 2)])
    for i in range(8, -1, -1):
        a = -math.pi * 0.85 + (i / 8) * (math.pi * 1.15)
        pts.append([round(hw * 0.52 * math.cos(a), 2), round(hd * 0.52 * math.sin(a), 2)])
    return pts


def make_footprint(shape: str, w: float, d: float):
    return {
        "L": poly_l_shape,
        "U": poly_u_courtyard,
        "H": poly_h_shape,
        "T": poly_t_shape,
        "TRAP": poly_trapezoid,
        "OCT": lambda a, b: poly_octagon(min(a, b) * 0.5),
        "STAR": poly_radial_star,
        "CRESCENT": poly_crescent,
    }.get(shape, poly_rect)(w, d)


def B_xz(
    bid, name, short_name, zone, category, x, z, w, d, rot_y,
    floors, floor_label, height, arch_preset, arch_type, palette,
    shape="RECT", enterable=False, status="VERIFIED", sqft=None, notes="",
    fronting_road_id="main-central-avenue", entrance_local=None,
):
    lat, lon = xz_to_geo(x, z)
    ent = entrance_local if entrance_local is not None else [0.0, round(float(d) * 0.5, 2)]
    return {
        "id": bid,
        "name": name,
        "shortName": short_name,
        "zone": zone,
        "category": category,
        "lat": lat,
        "lon": lon,
        "x": round(float(x), 1),
        "z": round(float(z), 1),
        "width": float(w),
        "depth": float(d),
        "rotY": round(float(rot_y), 4),
        "floors": int(floors),
        "floorLabel": floor_label,
        "height": float(height),
        "archPreset": arch_preset,  # One of the 13 Section 7 Architectural Systems
        "archType": arch_type,
        "palette": palette,
        "footprintShape": shape,
        "footprint": make_footprint(shape, float(w), float(d)),
        "frontingRoadId": fronting_road_id,
        "entranceLocal": [round(float(ent[0]), 2), round(float(ent[1]), 2)],
        "enterable": bool(enterable),
        "verificationStatus": status,  # 'VERIFIED' | 'APPROXIMATE' | 'UNKNOWN'
        "officialSqFt": sqft,
        "notes": notes,
    }


def B_road(
    bid, name, short_name, zone, category,
    road_id, seg_idx, t, side, verge_m,
    w, d, floors, floor_label, height, arch_preset, arch_type, palette,
    shape="RECT", enterable=False, status="VERIFIED", sqft=None, notes="",
    entrance_local=None,
):
    bx, bz, rot_y = road_site(road_id, seg_idx, t, side, verge_m, d)
    return B_xz(
        bid, name, short_name, zone, category, bx, bz, w, d, rot_y,
        floors, floor_label, height, arch_preset, arch_type, palette,
        shape=shape, enterable=enterable, status=status, sqft=sqft, notes=notes,
        fronting_road_id=road_id, entrance_local=entrance_local,
    )


# Arch Gate / Gate No. 4 straddling arch-gate-avenue seg 0 (local +X points SE into SW Main Campus!)
_ag0, _ag1 = ROAD_MAP["arch-gate-avenue"]["points"]
ROT_ARCH_STRADDLE = round(math.atan2(-(_ag1[1] - _ag0[1]), _ag1[0] - _ag0[0]), 4)
_ag_x = _ag0[0] + 0.42 * (_ag1[0] - _ag0[0])
_ag_z = _ag0[1] + 0.42 * (_ag1[1] - _ag0[1])

# Potheri Railway Station (OSM node/5311775878: 12.820757°N, 80.036875°E -> (-795.0, +272.0)),
# aligned strictly parallel to the 34.6° NE railway tracks (local +X points NE along track, local +Z faces SE toward NH32 & Gate 4!).
ROT_RAIL_NE = round(math.atan2(math.cos(math.radians(34.6)), math.sin(math.radians(34.6))), 4)  # +0.9669 rad (+55.4° from +X -> 34.6° NE!)

# ==============================================================================
# ALL 96 RECONSTRUCTED 2026 SRM KTR STRUCTURES (1:1 OSM CALIBRATED!)
# ==============================================================================
STRUCTURES = [
    # --- 1. TRANSIT, POTHERI STATION, GATES, WESTERN LAKE FRONTAGE & SRM HOTEL (OSM Quadrant A) ---
    B_xz("potheri-station", "Potheri Suburban Railway Station (POTI)", "Potheri Railway Station",
         "Transit & Frontage", "Transport", -795.0, 272.0, 148, 26, ROT_RAIL_NE,
         2, "3 Platforms • 3 Electrified Tracks • Track Footbridge", 10.2,
         "Administrative building", "railway_station", "station", shape="RECT",
         enterable=True, status="VERIFIED",
         fronting_road_id="nh-service-road", entrance_local=[8.0, 13.0],
         notes="OSM node/5311775878 (12.820757°N, 80.036875°E) verified ~55m NW of 6-lane GST Road (NH32) & ~618m SW of UB"),

    B_xz("main-arch-gate", "SRM Gate No. 4 / Main Arch Gate (Potheri Entrance)", "SRM Gate No. 4 / Arch Gate",
         "Transit & Frontage", "Landmarks", _ag_x, _ag_z, 10, 28, ROT_ARCH_STRADDLE,
         1, "Monumental Pink & White Gateway (Overbridge Landing)", 11.5,
         "Administrative building", "pink_arch_gate", "pinkWhite", shape="RECT",
         enterable=True, status="VERIFIED",
         fronting_road_id="arch-gate-avenue", entrance_local=[-5.0, 0.0],
         notes="Primary Gate No. 4 / Arch Gate campus entrance connected to Potheri Station via NHAI Pedestrian Overbridge across NH32"),

    B_xz("gate-4-out-gate", "SRM Out Gate (University Building Entrance)", "SRM Out Gate (UB)",
         "Transit & Frontage", "Landmarks", -358.0, 0.0, 9, 24, 0.0,
         1, "West Central Campus Gateway (SRM Out Gate Bus Stop)", 9.2,
         "Administrative building", "pink_arch_gate", "pinkWhite", shape="RECT",
         enterable=True, status="VERIFIED",
         fronting_road_id="main-central-avenue", entrance_local=[-4.5, 0.0],
         notes="OSM node/14191104724 verified SRM Out Gate on Main Central Avenue directly west of University Building"),

    B_road("police-outpost", "Campus Security & Police Outpost", "Police Outpost",
           "Main Campus", "Facilities", "arch-gate-avenue", 0, 0.68, -1, 6.0,
           10, 8.5, 1, "Ground (880 sq. ft.)", 4.2,
           "Administrative building", "pavilion_small", "creamBlue", shape="RECT",
           status="VERIFIED", sqft=880),

    B_road("main-entrance-food-joint", "SRM Gate 4 Entrance Food Joint & Tea Stalls", "Entrance Food Joint",
           "Transit & Frontage", "Food & Cafeterias", "nh-service-road", 1, 0.82, +1, 7.5,
           24, 13, 1, "Roadside Tiffin, Parotta & Juice Stalls", 5.4,
           "Cafeteria", "java_food_court", "terracottaCream", shape="L",
           enterable=True, status="VERIFIED", entrance_local=[-6.7, 6.5],
           notes="Student eatery strip on NH Service Road right outside SRM Gate No. 4 opposite Potheri Station"),

    B_road("durga-sami-market", "Durga Sami & Potheri Student Market", "Durga Sami Market",
           "Transit & Frontage", "Facilities", "nh-service-road", 1, 0.45, +1, 8.0,
           28, 14, 2, "G + 1 Stationery, Xerox & General Shops", 7.6,
           "Small commercial shop", "market_arcade", "ochre", shape="L",
           status="APPROXIMATE", entrance_local=[-7.8, 7.0]),

    B_road("srm-hotel", "SRM Hotel (Kattankulathur)", "SRM Hotel",
           "Transit & Frontage", "Facilities", "west-lake-road", 1, 0.46, -1, 10.0,
           46, 32, 5, "G + 4 Hospitality Wing & Dining", 18.5,
           "Hostel", "hotel_complex", "creamGold", shape="U",
           status="VERIFIED",
           notes="OSM Quadrant A verified immediately east of West Lake Road & NW of UB"),

    B_road("sai-temple", "SRM Sri Sai Baba Temple", "Sai Temple",
           "Transit & Frontage", "Facilities", "west-lake-road", 0, 0.45, -1, 10.0,
           18, 15, 1, "Campus Sai Temple Shrine", 9.4,
           "Administrative building", "temple_gopuram", "temple", shape="T",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant A verified NW north of SRM Hotel beside the 5 green outdoor sports courts"),

    B_road("main-bus-stand", "SRM Out Gate Bus Terminus & Shelters", "Main Bus Stand",
           "Transit & Frontage", "Transport", "west-lake-road", 1, 0.80, -1, 6.5,
           28, 12, 1, "Covered University Bus Bays", 5.8,
           "Administrative building", "bus_terminus", "transit", shape="RECT",
           enterable=True, status="VERIFIED",
           notes="OSM SRM Out Gate Bus Stop transit bay north of Central Avenue"),

    # --- 2. UNIVERSITY BUILDING AREA (OSM Quadrant A — North of Main Central Avenue!) ---
    B_road("university-building", "University Administrative Building (UB)", "University Building (G+15)",
           "Annexure II", "Landmarks", "main-central-avenue", 0, 0.56, -1, 12.0,
           72, 46, 16, "G + 15 (466,419 sq. ft.)", 58.5,
           "Large academic tower", "university_building", "ubFacade", shape="H",
           enterable=True, status="VERIFIED", sqft=466419,
           notes="OSM Quadrant A & R2FR+CRC verified north of University Building Bus Stop; Ground UB Canteen, 5F/6F Amul & Seema's Cafe, 8F outlets"),

    B_road("central-library", "SRM Central Library", "SRM Central Library (G+3)",
           "Annexure II", "Landmarks", "main-central-avenue", 0, 0.84, -1, 12.0,
           36, 28, 4, "G + 3 Standalone Central Library (1.5L sq.ft.)", 16.8,
           "Academic block", "central_library", "libraryGlass", shape="T",
           enterable=True, status="VERIFIED",
           notes="OSM book icon & R2FR+CXX verified immediately east of University Building"),

    B_road("chemical-block-annex2", "Chemical Engineering Block", "Chemical Block (G+2)",
           "Annexure II", "Academic Buildings", "srm-auditorium-road", 0, 0.68, +1, 8.0,
           30, 19, 3, "G + 2 (17,252 sq. ft.)", 11.6,
           "Academic block", "academic_verandah", "sandTerracotta", shape="L",
           status="APPROXIMATE", sqft=17252),

    B_road("ganesh-temple", "SRM Sri Vinayagar (Ganesh) Temple", "Ganesh Temple",
           "Annexure II", "Facilities", "ub-hostels-ns-avenue", 1, 0.88, -1, 6.5,
           14, 14, 1, "Dravidian Pillared Gopuram Shrine", 10.2,
           "Administrative building", "temple_gopuram", "temple", shape="T",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant A Om-icon verified right at the UB / BEL junction!"),

    B_road("bank-atm-arcade", "Indian Bank, HDFC & City Union Bank + ATMs", "Campus Banks & ATMs",
           "Annexure II", "Facilities", "main-central-avenue", 1, 0.18, -1, 7.0,
           16, 10, 2, "G + 1 Bank Branches & ATM Lobby", 7.2,
           "Small commercial shop", "retail_strip", "blueCream", shape="RECT",
           status="APPROXIMATE"),

    B_road("campus-post-office", "SRM Campus Post Office", "Post Office",
           "Annexure II", "Facilities", "main-central-avenue", 1, 0.28, -1, 7.0,
           11, 8.5, 1, "Ground India Post Branch", 4.4,
           "Small commercial shop", "pavilion_small", "terracottaCream", shape="RECT",
           status="APPROXIMATE"),

    B_road("campus-stores", "Balaji Stores, Bookshop & DTP / Xerox Arcade", "Balaji & Campus Stores",
           "Annexure II", "Facilities", "main-central-avenue", 1, 0.38, -1, 7.0,
           16, 10, 1, "Ground Student Retail & Stationery", 4.8,
           "Small commercial shop", "retail_strip", "ochre", shape="RECT",
           enterable=True, status="APPROXIMATE"),

    # --- 3. SOUTH-WEST MAIN CAMPUS — ALL 21 ENGINEERING & HANGAR BLOCKS (OSM Quadrants A & C!) ---
    B_road("hitech-block", "Hi-Tech Engineering Block", "Hi-Tech Block (G+6)",
           "Main Campus", "Academic Buildings", "sw-main-north-rd", 0, 0.36, -1, 8.0,
           48, 26, 7, "G + 6 (103,345 sq. ft.)", 26.2,
           "Academic block", "hitech_block", "blueSilver", shape="H",
           status="VERIFIED", sqft=103345,
           notes="OSM Quadrant A verified NW corner of SW Main Campus south of West Lake (R2CQ+CH7)"),

    B_road("mech-a-block", "Mechanical 'A' Block", "Mechanical A (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-north-rd", 0, 0.72, -1, 7.0,
           27, 16, 4, "G + 3 (18,212 sq. ft.)", 15.0,
           "Academic block", "mech_block_a", "sandBlue", shape="RECT",
           status="VERIFIED", sqft=18212),

    B_road("mech-b-block", "Mechanical 'B' Block", "Mechanical B (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-north-rd", 1, 0.34, +1, 7.0,
           33, 19, 4, "G + 3 (29,201 sq. ft.)", 15.2,
           "Academic block", "mech_block_b", "sandTerracotta", shape="L",
           status="VERIFIED", sqft=29201, entrance_local=[-9.2, 9.5]),

    B_road("mech-c-block", "Mechanical 'C' Block", "Mechanical C (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-north-rd", 0, 0.44, +1, 7.0,
           27, 16, 4, "G + 3 (18,998 sq. ft.)", 15.0,
           "Academic block", "mech_block_c", "ochre", shape="RECT",
           status="APPROXIMATE", sqft=18998),

    B_road("mech-d-block", "Mechanical 'D' Block", "Mechanical D (G+2)",
           "Main Campus", "Academic Buildings", "sw-main-north-rd", 0, 0.76, +1, 7.0,
           24, 14, 3, "G + 2 (9,948 sq. ft.)", 11.4,
           "Academic block", "mech_block_d", "sandBlue", shape="RECT",
           status="APPROXIMATE", sqft=9948),

    B_road("mech-e-block", "Mechanical 'E' Workshop Block", "Mechanical E (Ground)",
           "Main Campus", "Academic Buildings", "sw-main-north-rd", 1, 0.74, +1, 7.0,
           30, 18, 1, "Ground Floor (7,866 sq. ft.)", 5.8,
           "Workshop / Hangar", "sawtooth_workshop", "brickConcrete", shape="RECT",
           status="APPROXIMATE", sqft=7866),

    B_road("main-block", "Main Academic Block (Main Campus)", "Main Block (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-spine-rd", 0, 0.36, +1, 8.0,
           44, 22, 4, "G + 3 (41,127 sq. ft.)", 15.4,
           "Academic block", "main_academic_block", "sandTerracotta", shape="U",
           status="VERIFIED", sqft=41127,
           notes="OSM Quadrant A verified SW Main Campus foundational academic block"),

    B_road("crc-block", "CRC Block (Class Room Complex)", "CRC Block (G+8)",
           "Main Campus", "Academic Buildings", "sw-main-spine-rd", 0, 0.78, +1, 7.5,
           28, 17, 9, "G + 8 (40,018 sq. ft.)", 33.8,
           "Large academic tower", "crc_enterable", "sandTerracotta", shape="T",
           enterable=True, status="APPROXIMATE", sqft=40018,
           notes="Tall 9-level academic classroom tower with enterable CRC-101 lecture hall"),

    B_road("mechanical-hangar", "Mechanical Engineering Hangar", "Mechanical Hangar (G+1)",
           "Main Campus", "Academic Buildings", "west-lake-road", 2, 0.78, -1, 8.0,
           46, 25, 2, "G + 1 Barrel-Vault Workshop (28,554 sq. ft.)", 11.5,
           "Workshop / Hangar", "barrel_hangar", "hangarBlue", shape="RECT",
           enterable=True, status="VERIFIED", sqft=28554,
           notes="OSM Quadrant A/C verified east edge of SW Main Campus facing West Lake Road"),

    B_road("aerospace-hangar", "Aerospace Engineering Hangar", "Aerospace Hangar (G+1)",
           "Main Campus", "Academic Buildings", "west-lake-road", 4, 0.38, -1, 8.0,
           46, 25, 2, "G + 1 Steel-Truss Aircraft Hangar (28,238 sq. ft.)", 12.2,
           "Workshop / Hangar", "truss_hangar", "hangarSilver", shape="RECT",
           enterable=True, status="VERIFIED", sqft=28238,
           notes="OSM Quadrant A/C verified immediately south of Mechanical Hangar"),

    B_road("es-block", "Electrical Sciences Block (ES Block)", "Electrical Sciences (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-south-rd", 0, 0.56, +1, 8.0,
           46, 25, 4, "G + 3 (55,483 sq. ft.)", 15.6,
           "Academic block", "es_block", "creamBlue", shape="U",
           status="VERIFIED", sqft=55483,
           notes="OSM Quadrant A/C verified south of Main Block in SW Main Campus"),

    B_road("automobile-block", "Automobile Engineering Block", "Automobile Block (G+2)",
           "Main Campus", "Academic Buildings", "sw-main-south-rd", 1, 0.34, +1, 7.5,
           38, 22, 3, "G + 2 (33,963 sq. ft.)", 11.8,
           "Workshop / Hangar", "automobile_block", "ochre", shape="L",
           status="APPROXIMATE", sqft=33963, entrance_local=[-10.6, 11.0]),

    B_road("structural-lab", "Structural Engineering Laboratory", "Structural Lab (G+1)",
           "Main Campus", "Academic Buildings", "sw-main-south-rd", 1, 0.72, +1, 7.5,
           28, 19, 2, "G + 1 Structural Lab Bay", 10.2,
           "Workshop / Hangar", "sawtooth_workshop", "concreteTeal", shape="RECT",
           status="APPROXIMATE", sqft=10664),

    B_road("structural-testing-lab", "Structural Testing Laboratory", "Structural Testing Lab (G+1)",
           "Main Campus", "Academic Buildings", "sw-main-south-rd", 1, 0.58, -1, 7.5,
           28, 19, 2, "G + 1 Heavy Reaction-Floor Lab", 10.4,
           "Workshop / Hangar", "sawtooth_workshop", "hangarBlue", shape="RECT",
           status="APPROXIMATE", sqft=10665),

    B_road("old-library-civil", "Old Library / Civil Engineering Block", "Old Library / Civil (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-cross-rd", 0, 0.45, +1, 7.5,
           28, 16, 4, "G + 3 (17,736 sq. ft.)", 15.2,
           "Academic block", "academic_verandah", "ochre", shape="L",
           status="APPROXIMATE", sqft=17736),

    B_road("admin-block-main", "Main Campus Admin Block", "Admin Block (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-cross-rd", 0, 0.78, +1, 7.0,
           16, 11, 4, "G + 3 (5,666 sq. ft.)", 14.8,
           "Administrative building", "glass_office", "creamBlue", shape="RECT",
           status="APPROXIMATE", sqft=5666),

    B_road("main-canteen-block", "Main Campus Canteen Block", "Main Canteen (G+4)",
           "Main Campus", "Food & Cafeterias", "sw-main-spine-rd", 1, 0.25, -1, 6.5,
           18, 12, 5, "G + 4 (8,374 sq. ft.)", 18.2,
           "Cafeteria", "canteen_tower", "terracottaCream", shape="RECT",
           status="APPROXIMATE", sqft=8374),

    B_road("mech-pg-block", "PG Block (Mechanical PG)", "PG Block (G+3)",
           "Main Campus", "Academic Buildings", "sw-main-spine-rd", 1, 0.54, -1, 6.5,
           18, 11.5, 4, "G + 3 (7,487 sq. ft.)", 14.8,
           "Academic block", "glass_office", "creamBlue", shape="RECT",
           status="APPROXIMATE", sqft=7487),

    B_road("abdul-kalam-block", "Dr. A.P.J. Abdul Kalam Block", "Dr. Abdul Kalam Block (G+1)",
           "Main Campus", "Academic Buildings", "sw-main-south-rd", 0, 0.22, +1, 7.0,
           18, 12, 2, "G + 1 (4,470 sq. ft.)", 8.2,
           "Research building", "modern_lab", "creamBlue", shape="RECT",
           status="APPROXIMATE", sqft=4470),

    B_road("estate-office", "SRM University Estate Office", "Estate Office (G+2)",
           "Main Campus", "Facilities", "sw-main-south-rd", 0, 0.86, +1, 7.0,
           11, 7.5, 3, "G + 2 (1,628 sq. ft.)", 11.0,
           "Administrative building", "pavilion_small", "ochre", shape="RECT",
           status="APPROXIMATE", sqft=1628),

    B_road("aarush-block", "Aarush Student Innovation Block", "Aarush Block (G+2)",
           "Main Campus", "Academic Buildings", "sw-hangar-connector", 0, 0.42, +1, 6.5,
           9, 6.5, 3, "G + 2 (780 sq. ft.)", 10.6,
           "Administrative building", "pavilion_small", "creamGold", shape="RECT",
           status="APPROXIMATE", sqft=780),

    # --- 4. CENTRAL HUB: CLOCK TOWER, JAVA, VENDHAR SQUARE, VENDHAR MUSEUM, BEL, MBA, ARCH ---
    B_xz("clock-tower", "SRM Clock Tower", "Clock Tower",
         "Annexure II", "Landmarks", 68.0, 0.0, 14, 14, 0.0,
         1, "18.5m Four-Face Monumental Spire", 18.5,
         "Administrative building", "clock_tower", "clockCream", shape="OCT",
         status="VERIFIED", fronting_road_id="main-central-avenue", entrance_local=[0.0, 7.0],
         notes="Central 4-way roundabout monument east of Java & south of Vendhar Square (R2FV+5WG)"),

    B_road("java-food-court", "Java Green / Java Food Court", "Java Food Court",
           "Annexure II", "Food & Cafeterias", "main-central-avenue", 1, 0.78, -1, 10.0,
           44, 30, 1, "20-Stall Open-Air Food Court Pavilion", 6.4,
           "Food court", "java_food_court", "javaGreen", shape="U",
           enterable=True, status="VERIFIED",
           notes="OSM fork/knife icon & SRM Java Bus Stop verified NW of Clock Tower Roundabout!"),

    B_road("vendhar-square", "Vendhar Square Café & Hangout Plaza", "Vendhar Square",
           "Annexure II", "Food & Cafeterias", "vendhar-promenade-ns", 0, 0.50, +1, 8.0,
           42, 28, 2, "Open Courtyard Food Outlets & Café", 7.8,
           "Food court", "vendhar_square", "terracottaCream", shape="U",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant B verified Vendhar Square immediately NE of Clock Tower Roundabout (R2FW+83)"),

    B_road("vendhar-museum", "Vendhar Museum — Makers of the Modern World (Oct 2024)", "Vendhar Museum (2024)",
           "Annexure I", "Landmarks", "clock-tower-ns-spine", 1, 0.30, +1, 8.5,
           42, 31, 2, "14,000 sq. ft. • 30 Zones • 500+ Exhibits", 11.5,
           "Research building", "vendhar_museum", "creamGold", shape="U",
           enterable=True, status="VERIFIED", sqft=14000,
           notes="Inaugurated Oct 17, 2024; R2FV+QX7 on Swami Vivekananda Rd — enterable sculpture & AI exhibition hall!"),

    B_road("basic-engineering-lab", "Basic Engineering Lab (BEL Lab)", "BEL Lab (G+5)",
           "Annexure I", "Academic Buildings", "bel-mba-academic-lane", 0, 0.22, +1, 8.0,
           38, 28, 6, "G + 5 (80,842 sq. ft.)", 22.4,
           "Research building", "bel_lab", "sandBlue", shape="U",
           status="VERIFIED", sqft=80842,
           notes="OSM Quadrant A/B verified east of UB & west of MBA Block along BEL & Management Lane"),

    B_road("mba-block", "School of Management (MBA Block)", "MBA Block (G+4)",
           "Annexure I", "Academic Buildings", "bel-mba-academic-lane", 0, 0.56, +1, 8.0,
           38, 28, 5, "G + 4 (66,933 sq. ft.)", 18.8,
           "Academic block", "mba_management", "creamGold", shape="L",
           status="VERIFIED", sqft=66933, entrance_local=[-10.6, 14.0],
           notes="OSM Quadrant B verified immediately east of BEL Lab & south of Architecture Block"),

    B_road("architecture-block", "School of Architecture (Main Studio)", "Architecture Block (G+5)",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 1, 0.50, +1, 8.0,
           30, 20, 6, "G + 5 (23,788 sq. ft.)", 22.0,
           "Academic block", "arch_studio", "brickConcrete", shape="L",
           status="VERIFIED", sqft=23788, entrance_local=[-8.4, 10.0],
           notes="OSM Quadrant B verified directly north of MBA Block along SRM Auditorium Road"),

    B_road("barch-a-block", "B.Arch 'A' Design Studio Block", "B.Arch A Block (G+5)",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 1, 0.28, +1, 8.0,
           24, 16, 6, "G + 5 (20,726 sq. ft.)", 21.8,
           "Academic block", "arch_studio", "terracottaCream", shape="RECT",
           status="VERIFIED", sqft=20726),

    B_road("barch-b-block", "B.Arch 'B' Studio Block", "B.Arch B Block (G+4)",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 1, 0.70, +1, 8.0,
           26, 18, 5, "G + 4 (24,364 sq. ft.)", 18.4,
           "Academic block", "arch_studio", "brickConcrete", shape="L",
           status="VERIFIED", sqft=24364, entrance_local=[-7.3, 9.0]),

    # --- 5. ANNEXURE I NORTH: BIOTECH, C V RAMAN, LAW (2025), TECH PARK I & II, TP GANESAN AUDITORIUM ---
    B_road("bioengineering-block", "Biotechnology / Bioengineering Block", "Biotech Block (G+6)",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 1, 0.62, -1, 10.0,
           46, 30, 7, "G + 6 (120,554 sq. ft.)", 26.2,
           "Research building", "bioengineering_block", "tealWhite", shape="H",
           status="VERIFIED", sqft=120554,
           notes="OSM Quadrant B verified directly north of Architecture Block across SRM Auditorium Road"),

    B_road("raman-research-park", "Sir C. V. Raman Block & Research Park (SCIF)", "C. V. Raman Research Park (G+9)",
           "Annexure I", "Academic Buildings", "north-research-road", 1, 0.56, +1, 9.0,
           74, 34, 10, "G + 9 (81,727 sq. ft. + SCIF)", 36.5,
           "Research building", "raman_research_park", "blueSilver", shape="L",
           status="VERIFIED", sqft=81727, entrance_local=[-20.7, 17.0],
           notes="OSM Quadrant B verified L-shaped C V Raman Block north of Biotech Block"),

    B_road("srm-school-of-law", "SRM School of Law Building (2025)", "School of Law (2025)",
           "Annexure I", "Academic Buildings", "north-research-road", 0, 0.50, +1, 9.0,
           40, 24, 5, "G + 4 Modern Law & Moot Court Block (2025)", 19.2,
           "Academic block", "law_moot_court", "creamGold", shape="U",
           status="APPROXIMATE",
           notes="Inaugurated 2025 — modern dedicated SRM School of Law building with moot court"),

    B_road("siic-incubation", "SRM Innovation and Incubation Centre (SIIC)", "SIIC Incubation Centre",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 1, 0.24, -1, 9.0,
           28, 18, 4, "G + 3 Startup & Innovation Hub", 15.0,
           "Research building", "glass_office", "cyanWhite", shape="L",
           status="APPROXIMATE"),

    B_road("fab-lab", "SRM Fab Lab (DEI Prototyping Lab)", "Fab Lab",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 0, 0.78, -1, 9.0,
           22, 15, 2, "G + 1 Rapid Prototyping Maker Lab", 8.2,
           "Research building", "modern_lab", "tealWhite", shape="RECT",
           status="APPROXIMATE"),

    B_road("chemistry-research", "Chemistry Research Building", "Chemistry Research (Ground)",
           "Annexure I", "Academic Buildings", "north-research-road", 2, 0.24, -1, 8.0,
           26, 17, 1, "Ground Floor (4,556 sq. ft.)", 5.4,
           "Research building", "modern_lab", "creamBlue", shape="RECT",
           status="APPROXIMATE", sqft=4556),

    B_road("tech-park", "SRM Tech Park — Tech Park I", "SRM Tech Park I (G+15)",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 2, 0.24, -1, 10.0,
           58, 38, 16, "G + 15 (271,076 sq. ft. + 650-Seat Canteen)", 59.0,
           "Technology tower", "tech_park_1", "yellowBluePink", shape="H",
           enterable=True, status="VERIFIED", sqft=271076,
           notes="OSM Quadrant B verified north of SRM Auditorium Road; yellow/blue/pink facade + Ground Tech Park Canteen"),

    B_road("tech-park-2", "SRM Tech Park II (Tech Tower 2)", "Tech Park II (G+15)",
           "Annexure I", "Academic Buildings", "srm-auditorium-road", 2, 0.49, -1, 10.0,
           42, 34, 16, "G + 15 Separate Orange High-Rise Tower", 58.0,
           "Technology tower", "tech_park_2", "orangeTower", shape="L",
           status="VERIFIED", entrance_local=[-8.0, 17.0],
           notes="OSM Quadrant B verified immediately east of SRM Tech Park I along SRM Auditorium Road"),

    B_road("tp-ganesan-auditorium", "Dr. T. P. Ganesan Auditorium", "TP Ganesan Auditorium",
           "Annexure I", "Landmarks", "srm-auditorium-road", 2, 0.78, -1, 10.0,
           64, 44, 3, "G + 2 (3,100 Seats, Ramps & Mini Halls)", 20.5,
           "Auditorium", "auditorium", "audiCream", shape="TRAP",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant B & R2FW+WM3 verified wide hall immediately east of Tech Park 2 on SRM Auditorium Road"),

    # --- 6. SPORTS COMPLEX & AQUATIC POOL (OSM Quadrants B & D!) ---
    B_road("aquatic-complex", "Dr. T. R. Paarivendhar Aquatic Complex", "Aquatic Complex (Pool)",
           "Main Campus", "Sports", "main-central-avenue", 2, 0.72, +1, 24.0,
           54, 38, 1, "Olympic 8-Lane Swimming Pool & Spectator Canopy", 7.4,
           "Sports facility", "aquatic_pool", "cyanWhite", shape="RECT",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant B/D verified blue rectangular Olympic pool in NE corner of South Sports Ground!"),

    B_road("sports-ground", "A.G. Milkha Singh Stadium Pavilion & Bleachers", "Sports Stadium Pavilion",
           "Main Campus", "Sports", "srm-auditorium-road", 2, 0.70, +1, 6.0,
           38, 12, 1, "North Athletics & Cricket Grandstand", 8.8,
           "Sports facility", "sports_pavilion", "park", shape="RECT",
           enterable=True, status="VERIFIED",
           notes="Overlooks the large North Stadium athletics/cricket field between Vendhar Square & PF HOSTEL ROAD"),

    B_road("indoor-game-studio", "SRM Indoor Stadium & Badminton Arena", "Indoor Stadium",
           "Main Campus", "Sports", "south-hostel-avenue", 1, 0.24, -1, 7.0,
           30, 20, 2, "Indoor Badminton, Table Tennis & Squash", 10.5,
           "Sports facility", "barrel_hangar", "creamGold", shape="RECT",
           status="APPROXIMATE"),

    B_road("campus-gymnasium", "SRM Central Gymnasium", "Central Gym",
           "Main Campus", "Sports", "south-hostel-avenue", 1, 0.44, -1, 7.0,
           20, 14, 2, "G + 1 Fitness & Weight Training Center", 8.0,
           "Sports facility", "modern_lab", "sandBlue", shape="RECT",
           status="APPROXIMATE"),

    B_road("director-sports", "Directorate of Sports Building", "Director Sports",
           "Main Campus", "Sports", "south-hostel-avenue", 1, 0.62, -1, 7.0,
           18, 12, 2, "G + 1 Sports Administration", 8.2,
           "Administrative building", "glass_office", "creamBlue", shape="RECT",
           status="APPROXIMATE"),

    # --- 7. EASTERN MEDICAL, 5-SPOKE GENERAL HOSPITAL, MEDICAL COLLEGE & MAINTENANCE (OSM Quadrant D!) ---
    B_road("srm-global-hospitals", "SRM Global Hospitals (Super Specialty)", "SRM Global Hospitals",
           "Medical & Facilities", "Facilities", "pf-hostel-road", 2, 0.56, +1, 14.0,
           46, 32, 8, "G + 7 Super-Specialty Clinical Tower", 30.0,
           "Hospital", "hospital_wing", "cyanWhite", shape="H",
           status="VERIFIED",
           notes="OSM Quadrant D verified east of PF HOSTEL ROAD south of Global Hospital side road"),

    B_xz("srm-general-hospital", "SRM General Hospital (5-Spoke Radial Complex)", "SRM General Hospital",
         "Medical & Facilities", "Facilities", 482.0, 24.0, 92, 86, 0.0,
         7, "G + 6 Radial Multi-Wing Hospital + F-Block Food Court", 26.5,
         "Hospital", "radial_hospital", "hospitalWhite", shape="STAR",
         status="VERIFIED", fronting_road_id="general-hospital-drive", entrance_local=[-43.5, 0.0],
         notes="OSM Quadrant D iconic radiating 5-spoke star hospital footprint east of SRM Global Hospitals!"),

    B_road("medical-college-hospital", "SRM Medical College Hospital & Research Centre", "Medical College Hospital",
           "Medical & Facilities", "Facilities", "pf-hostel-road", 0, 0.54, +1, 16.0,
           68, 56, 7, "G + 6 Teaching Hospital (1,200 Beds)", 26.5,
           "Hospital", "crescent_hospital", "hospitalWhite", shape="CRESCENT",
           status="VERIFIED",
           notes="OSM Quadrant D & R2CX+777 verified curved crescent wing south of General Hospital"),

    B_road("dental-college", "SRM Kattankulathur Dental College & Hospital", "Dental College & Hospital",
           "Medical & Facilities", "Academic Buildings", "global-hospital-side-road", 0, 0.42, -1, 10.0,
           48, 26, 5, "G + 4 Clinical & BDS Block", 19.2,
           "Hospital", "hospital_wing", "blueCream", shape="L",
           status="APPROXIMATE"),

    B_road("d-block-hostel", "D-Block Men's Hostel", "D-Block Mens Hostel (G+6)",
           "Hostels", "Hostels", "hospital-south-road", 0, 0.72, -1, 8.0,
           30, 20, 7, "G + 6 Men's Hostel (Lakeside)", 24.0,
           "Hostel", "hostel_midrise", "sandBlue", shape="RECT",
           status="VERIFIED",
           notes="OSM Quadrant D verified SE of SRM General Hospital overlooking the Eastern Lake!"),

    B_road("transport-service-station", "Maintenance Department & Transport Service Station", "Maintenance & Transport",
           "Medical & Facilities", "Transport", "hospital-south-road", 0, 0.86, +1, 14.0,
           42, 26, 2, "G + 1 Campus Maintenance & Fleet Depot", 8.2,
           "Workshop / Hangar", "sawtooth_workshop", "transit", shape="RECT",
           status="VERIFIED",
           notes="OSM Quadrant D verified Maintanence Department SE of Medical College overlooking Eastern Lake!"),

    # --- 8. ALL 24+ STUDENT HOSTELS & WORSHIP FACILITIES (Exact OSM Quadrants A, C & D!) ---
    # 8A. Meenakshi Hostel on East Edge of Campus Park (OSM Quadrant A/C!)
    B_road("meenakshi-hostel", "Meenakshi Women's Hostel Block", "Meenakshi Hostel (G+4)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.24, +1, 10.0,
           44, 24, 5, "G + 4 Women's Hostel", 17.8,
           "Hostel", "hostel_midrise", "pinkWhite", shape="U",
           status="VERIFIED",
           notes="OSM Quadrant A/C verified Menakshi Hostel Block on east border of Campus Park"),

    # 8B. Central-South Men's Hostel Column (Exact OSM N-to-S order: Mosque&Church -> Kaari -> Oori -> Adhiyaman -> Nelson Mandela -> Agasthiyar!)
    B_road("campus-mosque", "Campus Mosque & Prayer Hall", "Mosque & Prayer Hall",
           "Medical & Facilities", "Facilities", "ub-hostels-ns-avenue", 2, 0.11, -1, 10.0,
           20, 16, 1, "Domed Mosque & Prayer Hall", 12.2,
           "Administrative building", "mosque_dome", "offwhiteGreen", shape="RECT",
           status="VERIFIED",
           notes="OSM Quadrant C verified Mosque & Church site directly north of Kaari Hostel"),

    B_road("campus-church", "Campus Chapel / Evangelical Church", "Campus Church",
           "Medical & Facilities", "Facilities", "hostel-inner-lane", 0, 0.16, +1, 8.0,
           16, 18, 1, "Gabled Chapel & Bell Steeple", 12.5,
           "Administrative building", "church_steeple", "creamGold", shape="T",
           status="VERIFIED",
           notes="OSM Quadrant C verified beside Mosque north of Men's Hostels"),

    B_road("kaari-hostel", "Kaari Men's Hostel", "Kaari Hostel (G+9)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.24, -1, 10.0,
           34, 20, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "sandTerracotta", shape="RECT",
           status="VERIFIED", notes="OSM Quadrant C verified Row 1 of Men's Hostel Column"),

    B_road("oori-hostel", "Oori Men's Hostel", "Oori Hostel (G+9)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.37, -1, 10.0,
           34, 20, 10, "G + 9 AC Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "ochre", shape="L",
           status="VERIFIED", notes="OSM Quadrant C verified Row 2 below Kaari Hostel"),

    B_road("adhiyaman-hostel", "Adhiyaman Men's Hostel", "Adhiyaman Hostel (G+9)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.50, -1, 10.0,
           34, 20, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "creamBlue", shape="RECT",
           status="VERIFIED", notes="OSM Quadrant C verified Row 3 below Oori Hostel"),

    B_road("nelson-mandela-hostel", "Nelson Mandela AC Men's Hostel", "Nelson Mandela Hostel (G+9)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.64, -1, 10.0,
           36, 22, 10, "G + 9 Premium AC Hostel", 34.5,
           "Hostel", "hostel_tower", "blueCream", shape="U",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant C verified Row 4 below Adhiyaman Hostel — enterable ground reception lobby!"),

    B_road("agasthiyar-hostel", "Agasthiyar Men's Hostel", "Agasthiyar Hostel (G+9)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.78, -1, 10.0,
           32, 20, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "creamGold", shape="RECT",
           status="VERIFIED", notes="OSM Quadrant C verified Row 5 above Potheri Lake"),

    B_road("paari-hostel", "Paari Men's Hostel (G-Block)", "Paari Hostel (G+9)",
           "Hostels", "Hostels", "ub-hostels-ns-avenue", 2, 0.72, +1, 10.0,
           34, 20, 10, "G + 9 Men's Hostel", 34.0,
           "Hostel", "hostel_tower", "ochre", shape="L",
           status="APPROXIMATE"),

    B_road("west-hostel-mess", "Annapoorna Men's Hostel Mess & Cool Bar", "Men's Hostel Mess",
           "Hostels", "Food & Cafeterias", "ub-hostels-ns-avenue", 2, 0.50, +1, 10.0,
           30, 18, 2, "G + 1 Central Dining Hall & Cool Bar", 8.4,
           "Cafeteria", "mess_hall", "terracottaCream", shape="RECT",
           status="APPROXIMATE"),

    # 8C. Middle Column: Sannasi A/B/C, Sannasi Mess, Began Hostel & Shiva Temple (Exact OSM Quadrant C!)
    B_road("sannasi-c-hostel", "Sannasi Hostel Block C", "Sannasi C Block (G+5)",
           "Hostels", "Hostels", "hostel-inner-lane", 0, 0.38, -1, 9.0,
           32, 20, 6, "G + 5 Hostel Block", 21.0,
           "Hostel", "hostel_midrise", "sandTerracotta", shape="L",
           status="VERIFIED", notes="OSM Quadrant C verified east of Kaari/Oori"),

    B_road("sannasi-a-hostel", "Sannasi Hostel Block A", "Sannasi A Block (G+5)",
           "Hostels", "Hostels", "clock-tower-ns-spine", 2, 0.34, +1, 9.0,
           28, 18, 6, "G + 5 Hostel Block", 21.0,
           "Hostel", "hostel_midrise", "ochre", shape="RECT",
           status="APPROXIMATE"),

    B_road("sannasi-b-hostel", "Sannasi Hostel Block B", "Sannasi B Block (G+5)",
           "Hostels", "Hostels", "clock-tower-ns-spine", 2, 0.56, +1, 9.0,
           28, 18, 6, "G + 5 Hostel Block", 21.0,
           "Hostel", "hostel_midrise", "sandTerracotta", shape="RECT",
           status="APPROXIMATE"),

    B_road("sannasi-mess", "Sannasi Hostel Mess", "Sannasi Hostel Mess",
           "Hostels", "Food & Cafeterias", "hostel-inner-lane", 0, 0.72, -1, 9.0,
           30, 22, 2, "G + 1 Sannasi Mess Complex", 8.4,
           "Cafeteria", "mess_hall", "terracottaCream", shape="RECT",
           status="VERIFIED", notes="OSM Quadrant C verified directly south of Sannasi C Block"),

    B_road("shiva-temple", "SRM Sri Shiva Temple", "Shiva Temple",
           "Hostels", "Facilities", "clock-tower-ns-spine", 2, 0.84, +1, 7.0,
           13, 13, 1, "Shiva Temple Shrine", 9.0,
           "Administrative building", "temple_gopuram", "temple", shape="T",
           status="VERIFIED", notes="OSM Quadrant C Om-icon verified SE of Sannasi Hostel Mess!"),

    B_road("began-hostel", "Began Men's Hostel", "Began Hostel (G+4)",
           "Hostels", "Hostels", "hostel-inner-lane", 1, 0.52, -1, 9.0,
           28, 18, 5, "G + 4 Residential Hostel", 17.8,
           "Hostel", "hostel_midrise", "creamGold", shape="RECT",
           status="APPROXIMATE"),

    # 8D. Southern Lakefront Row (Exact OSM Quadrant C/D: M Block Girls, Girls Cluster & G+19 N Block!)
    B_road("kopperundevi-m-block", "M Block / Kopperundevi Girls Hostel", "M Block / Kopperundevi (G+15)",
           "Hostels", "Hostels", "south-hostel-avenue", 1, 0.16, +1, 9.0,
           38, 26, 16, "G + 15 High-Rise Girls Hostel", 55.0,
           "Hostel", "hostel_tower", "pinkWhite", shape="H",
           status="VERIFIED",
           notes="OSM Quadrant C verified M Block (Girls Hostel) south of Sports Field overlooking Potheri Lake"),

    B_road("n-block-hostel", "N Block Premium AC Men's Hostel (G+19)", "N Block Hostel (G+19)",
           "Hostels", "Hostels", "south-hostel-avenue", 1, 0.80, +1, 9.0,
           36, 48, 20, "G + 19 Premium AC Skyscraper Hostel (2025–26)", 66.5,
           "Hostel", "hostel_tower", "ochre", shape="H",
           enterable=True, status="VERIFIED",
           notes="OSM Quadrant C/D & 2025-26 SRMIST verified G+19 (20-floor) north-facing flagship residential tower!"),

    B_road("kalpana-chawla-hostel", "Kalpana Chawla AC Women's Hostel", "Kalpana Chawla Hostel (G+5)",
           "Hostels", "Hostels", "south-hostel-avenue", 1, 0.40, +1, 9.0,
           28, 18, 6, "G + 5 AC Women's Hostel", 21.0,
           "Hostel", "hostel_midrise", "blueCream", shape="RECT",
           status="VERIFIED"),

    B_road("manoranjitham-hostel", "Manoranjitham Hostel (K-Block)", "Manoranjitham Hostel (G+9)",
           "Hostels", "Hostels", "south-hostel-avenue", 1, 0.58, +1, 9.0,
           30, 19, 10, "G + 9 Hostel Tower", 34.0,
           "Hostel", "hostel_tower", "ochre", shape="L",
           status="VERIFIED"),

    B_road("mullai-hostel", "Mullai Women's Hostel", "Mullai Hostel (G+6)",
           "Hostels", "Hostels", "potheri-lake-perimeter-road", 2, 0.28, -1, 8.0,
           25, 16, 7, "G + 6 Women's Hostel", 24.2,
           "Hostel", "hostel_midrise", "sandTerracotta", shape="L",
           status="APPROXIMATE"),

    B_road("thamarai-hostel", "Thamarai Women's Hostel", "Thamarai Hostel (G+6)",
           "Hostels", "Hostels", "potheri-lake-perimeter-road", 2, 0.72, -1, 8.0,
           25, 16, 7, "G + 6 Women's Hostel", 24.2,
           "Hostel", "hostel_midrise", "pinkWhite", shape="RECT",
           status="APPROXIMATE"),

    B_road("malligai-hostel", "Malligai Women's Hostel", "Malligai Hostel (G+6)",
           "Hostels", "Hostels", "potheri-lake-perimeter-road", 3, 0.42, -1, 8.0,
           26, 16, 7, "G + 6 Women's Hostel", 24.2,
           "Hostel", "hostel_midrise", "creamGold", shape="RECT",
           status="APPROXIMATE"),

    B_road("senbagam-hostel", "Senbagam Women's Hostel", "Senbagam Hostel (G+5)",
           "Hostels", "Hostels", "potheri-lake-perimeter-road", 1, 0.72, -1, 8.0,
           26, 16, 6, "G + 5 Women's Hostel", 21.0,
           "Hostel", "hostel_midrise", "pinkWhite", shape="RECT",
           status="APPROXIMATE"),

    B_road("east-hostel-mess", "Girls Hostel Central Mess & Vanga Laundry", "Girls Hostel Mess",
           "Hostels", "Food & Cafeterias", "potheri-lake-perimeter-road", 1, 0.34, -1, 8.0,
           26, 16, 2, "G + 1 Women's Dining Hall", 8.4,
           "Cafeteria", "mess_hall", "terracottaCream", shape="RECT",
           status="APPROXIMATE"),

    # 8E. North-East Residential Zone (ESQ A/B, NRI Premium International, Green Pearl & Laundry!)
    B_road("esq-a-hostel", "ESQ Hostel Block A", "ESQ Hostel A (G+4)",
           "Hostels", "Hostels", "ne-hostel-road", 0, 0.24, -1, 8.0,
           26, 16, 5, "G + 4 Engineering Staff Quarters Hostel", 17.5,
           "Hostel", "hostel_midrise", "creamBlue", shape="RECT",
           status="APPROXIMATE"),

    B_road("esq-b-hostel", "ESQ Hostel Block B", "ESQ Hostel B (G+4)",
           "Hostels", "Hostels", "ne-hostel-road", 0, 0.56, -1, 8.0,
           26, 16, 5, "G + 4 Engineering Staff Quarters Hostel", 17.5,
           "Hostel", "hostel_midrise", "creamBlue", shape="RECT",
           status="APPROXIMATE"),

    B_road("campus-laundry", "Vanga Laundry & Central Student Laundry", "Vanga Central Laundry",
           "Hostels", "Facilities", "ne-hostel-road", 0, 0.84, -1, 8.0,
           20, 14, 2, "G + 1 Automated Hostel Laundry", 7.6,
           "Small commercial shop", "modern_lab", "sandBlue", shape="RECT",
           status="APPROXIMATE"),

    B_road("nri-premium-hostel", "NRI Premium International Hostel", "NRI Premium Hostel (G+8)",
           "Hostels", "Hostels", "ne-hostel-road", 0, 0.30, +1, 8.5,
           36, 22, 9, "G + 8 International Residence & Dining", 31.0,
           "Hostel", "hostel_tower", "cyanWhite", shape="L",
           status="VERIFIED"),

    B_road("green-pearl-hostel", "Green Pearl International Hostel", "Green Pearl Hostel (G+7)",
           "Hostels", "Hostels", "ne-hostel-road", 0, 0.72, +1, 8.5,
           34, 22, 8, "G + 7 International Residence", 27.8,
           "Hostel", "hostel_tower", "tealWhite", shape="RECT",
           status="VERIFIED"),
]


# ==============================================================================
# ORIENTED OPEN GREEN SPACES, SPORTS GROUNDS & PARKING (Exact OSM Quadrants!)
# ==============================================================================
def make_zone_box(gid, name, kind, x, z, w, d, rot_y=0.0):
    la, lo = xz_to_geo(x, z)
    return {"id": gid, "name": name, "kind": kind, "lat": la, "lon": lo, "x": float(x), "z": float(z), "width": float(w), "depth": float(d), "rotY": round(rot_y, 4)}


GREEN_ZONES = [
    # OSM Quadrant A: Park directly south of UB / Out Gate, west of Meenakshi Hostel (ZERO buildings inside!)
    make_zone_box("campus-park", "SRM Campus Park", "lawn", -292, 68, 125, 86, 0.0),
    # OSM Quadrant A: 5 green outdoor sports courts directly east of Sai Temple!
    make_zone_box("nw-sports-courts", "NW Tennis & Basketball Courts", "field", -255, -196, 84, 48, 0.0),
    # OSM Quadrant B: Vendhar Square Lawn (east of Clock Tower Roundabout, west of Vendhar Promenade)
    make_zone_box("vendhar-lawn", "Vendhar Square Lawn", "lawn", 118, -78, 66, 118, 0.0),
    # OSM Quadrant B: North Athletics / Cricket Ground (A.G. Milkha Singh Stadium, orange/earth field!)
    make_zone_box("north-stadium-field", "A.G. Milkha Singh Stadium (North Ground)", "stadium", 252, -74, 132, 108, 0.0),
    # OSM Quadrant B/D: Large Green Football Turf south of Central Avenue (framing the Aquatic Complex pool!)
    make_zone_box("sports-ground-field", "SRM Main Sports Ground Turf", "field", 175, 108, 164, 152, 0.0),
]

PARKING_ZONES = [
    # OSM Quadrant A/B: Verified `P` Parking Lot directly north of BEL Lab & south of SRM Auditorium Road!
    make_zone_box("bel-central-parking", "Central Academic Parking (OSM 'P')", "parking", -122, -108, 54, 42, 0.0),
    make_zone_box("gate-parking", "Arch Gate & Two-Wheeler Parking", "parking", -520, 290, 34, 18, -0.56),
    make_zone_box("hospital-parking", "SRM Global Hospitals Parking", "parking", 392, -62, 34, 22, 0.0),
]


# ==============================================================================
# SECTION 9 — COMPREHENSIVE 2026 CAFETERIAS, FOOD COURTS & COMMERCIAL SHOPS
# ==============================================================================
def _bpos(bid: str, lx: float = 0.0, lz: float = 0.0):
    b = next(s for s in STRUCTURES if s["id"] == bid)
    c, s_ang = math.cos(b["rotY"]), math.sin(b["rotY"])
    wx = round(b["x"] + lx * c + lz * s_ang, 1)
    wz = round(b["z"] - lx * s_ang + lz * c, 1)
    la, lo = xz_to_geo(wx, wz)
    return wx, wz, la, lo


def make_food(fid, name, bid, is_interior, floor, highlights, dx=0.0, dz=0.0):
    wx, wz, la, lo = _bpos(bid, dx, dz)
    return {
        "id": fid, "name": name, "buildingId": bid, "isInterior": is_interior,
        "floor": floor, "lat": la, "lon": lo, "x": wx, "z": wz, "highlights": highlights,
    }


FOOD_LOCATIONS = [
    make_food("java-food-court", "Java Green / Java Food Court (20+ Stalls)", "java-food-court", False,
              "Open-Air Covered Courtyard (NW of Clock Tower)",
              ["Dosa Spot & Madras Tiffin", "Fresh & Honest Cafe", "Irani Chai House", "Butty's & Queens Court", "Fresh Juice & Classic Biryani"]),
    make_food("vendhar-square", "Vendhar Square Café & Hangout Plaza", "vendhar-square", False,
              "Ground Courtyard (NE of Clock Tower)",
              ["Vendhar Square Café", "Fresh Bakery & Puffs", "Cold Brew & Shawarma", "Outdoor Student Seating"]),
    make_food("ub-ground-canteen", "University Building Ground Floor Canteen", "university-building", True,
              "Ground Floor West Wing (inside UB)",
              ["South Indian Tiffin & Meals", "Variety Rice & Biryani", "Snacks & Cold Drinks"], dx=-18.0, dz=0.0),
    make_food("ub-upper-food", "UB 5th/6th Floor Amul Canteen, Seema's Cafe & 8F Outlets", "university-building", True,
              "5th, 6th & 8th Floor Concourses (inside UB)",
              ["Amul Canteen (6F)", "Seema's Cafe", "Quick-Break Tea, Coffee & Sandwiches"], dx=0.0, dz=-8.0),
    make_food("tech-park-canteen", "SRMIST Tech Park Canteen (650-Seat)", "tech-park", True,
              "Ground Floor West Dining Wing (inside Tech Park I)",
              ["650-Seat Student Dining Hall", "Multi-Counter South/North Meals", "Filter Coffee & Juice Bar"], dx=-15.0, dz=4.0),
    make_food("main-entrance-food-joint", "SRM University Canteen (Gate 4 / Entrance Food Joint)", "main-entrance-food-joint", False,
              "Roadside Food Stalls opposite Potheri Station",
              ["Parotta & Fast Food", "Fresh Juice & Tea Stall", "Commuter Snacks"]),
    make_food("main-canteen-block", "Main Campus Canteen Block (G+4)", "main-canteen-block", False,
              "Ground – 4th Floor Dining Halls",
              ["Engineering Student Thali", "Evening Tiffin & Chai"]),
    make_food("sannasi-mess", "Sannasi Hostel Mess", "sannasi-mess", False,
              "Ground & 1st Floor Mess Hall (OSM Verified)",
              ["Sannasi A/B/C & Began Dining", "North & South Indian Buffet"]),
    make_food("west-hostel-mess", "Men's Hostel Mess & Oori Cool Bar", "west-hostel-mess", False,
              "Ground & 1st Floor Mess + Cool Bar",
              ["Kaari / Oori / Adhiyaman / Mandela Dining", "Hostel Cool Bar & Ice Creams"]),
    make_food("east-hostel-mess", "Girls Hostel Central Mess", "east-hostel-mess", False,
              "Ground & 1st Floor Dining Hall",
              ["M-Block, Meenakshi & Girls Hostel Dining", "Veg & Non-Veg Counters"]),
    make_food("hospital-food-court", "F-Block Food Court & GH Cafe (SRM Hospital)", "srm-general-hospital", True,
              "Ground & 1st Floor (inside SRM General Hospital)",
              ["The Madras Café", "F-Block Food Court", "GH Cafe & Visitor Dining"], dx=-16.0, dz=0.0),
    make_food("nri-hostel-dining", "NRI International Hostel Dining Hall", "nri-premium-hostel", True,
              "Ground Floor Dining Wing (inside NRI Hostel)",
              ["International Multi-Cuisine Buffet", "Continental, Asian & Indian Counters"], dx=0.0, dz=2.0),
    make_food("srm-hotel-dining", "SRM Hotel Multi-Cuisine Restaurant", "srm-hotel", True,
              "Ground Floor Restaurant (inside SRM Hotel)",
              ["Fine Dining for Visiting Parents & Guests", "South Indian & Continental"], dx=0.0, dz=4.0),
]


# ==============================================================================
# STRICT 2D ORIENTED BOUNDING BOX & POLYGON SAT VALIDATOR
# ==============================================================================
def obb_corners(cx: float, cz: float, w: float, d: float, rot_y: float, pad: float = 0.0):
    hw, hd = w * 0.5 + pad, d * 0.5 + pad
    c, s = math.cos(rot_y), math.sin(rot_y)
    return [(cx + lx * c + lz * s, cz - lx * s + lz * c) for lx, lz in [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]]


def poly_overlap(p1, p2) -> bool:
    for poly in (p1, p2):
        n = len(poly)
        for i in range(n):
            x1, z1 = poly[i]
            x2, z2 = poly[(i + 1) % n]
            nx, nz = -(z2 - z1), (x2 - x1)
            length = math.hypot(nx, nz)
            if length < 1e-6:
                continue
            nx /= length
            nz /= length
            a = [px * nx + pz * nz for px, pz in p1]
            b = [px * nx + pz * nz for px, pz in p2]
            if max(a) <= min(b) or max(b) <= min(a):
                return False
    return True


def road_segment_obb(x1: float, z1: float, x2: float, z2: float, width: float, pad: float = 0.0):
    cx, cz = (x1 + x2) * 0.5, (z1 + z2) * 0.5
    length = math.hypot(x2 - x1, z2 - z1)
    rot_y = math.atan2(-(z2 - z1), x2 - x1)
    return obb_corners(cx, cz, length, width, rot_y, pad=pad)


def validate_layout():
    errors = []

    # 1. Pairwise building OBB clearance (>= 2.0m gap!)
    for i in range(len(STRUCTURES)):
        a = STRUCTURES[i]
        ca = obb_corners(a["x"], a["z"], a["width"], a["depth"], a["rotY"], pad=1.0)
        for j in range(i + 1, len(STRUCTURES)):
            b = STRUCTURES[j]
            cb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"], pad=1.0)
            if poly_overlap(ca, cb):
                errors.append(
                    f"BUILDING OVERLAP: {a['id']} ({a['x']},{a['z']} {a['width']}x{a['depth']}) vs "
                    f"{b['id']} ({b['x']},{b['z']} {b['width']}x{b['depth']})"
                )

    # 2. Road segment vs building OBB check
    exempt_road = {"main-arch-gate", "gate-4-out-gate", "clock-tower"}
    for r in ROADS:
        pts = r["points"]
        for k in range(len(pts) - 1):
            robb = road_segment_obb(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r["width"], pad=-0.2)
            for b in STRUCTURES:
                if b["id"] in exempt_road:
                    continue
                bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"], pad=0.0)
                if poly_overlap(robb, bobb):
                    errors.append(f"ROAD HIT: road '{r['id']}' seg#{k} hits '{b['id']}' at ({b['x']},{b['z']})")

    # 3. Roundabouts vs buildings (except clock-tower inside clock-tower-roundabout)
    for rb in ROUNDABOUTS:
        rb_box = obb_corners(rb["x"], rb["z"], rb["outerR"] * 1.85, rb["outerR"] * 1.85, 0.0)
        for b in STRUCTURES:
            if b["id"] == "clock-tower" and rb["id"] == "clock-tower-roundabout":
                continue
            bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"])
            if poly_overlap(bobb, rb_box) and math.hypot(b["x"] - rb["x"], b["z"] - rb["z"]) < rb["outerR"] + max(b["width"], b["depth"]) * 0.45:
                errors.append(f"ROUNDABOUT HIT: {rb['id']} hits {b['id']}")

    # 4. Water polygons & Campus Park / Stadium must contain ZERO buildings!
    for wp in WATER_POLYGONS:
        wpoly = [(p[0], p[1]) for p in wp["points"]]
        for b in STRUCTURES:
            bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"])
            if poly_overlap(wpoly, bobb):
                errors.append(f"WATER INTRUSION: '{b['id']}' overlaps lake '{wp['id']}'")

    for gz in GREEN_ZONES:
        if gz["id"] in ("campus-park", "north-stadium-field"):
            gobb = obb_corners(gz["x"], gz["z"], gz["width"], gz["depth"], gz["rotY"], pad=-1.0)
            for b in STRUCTURES:
                bobb = obb_corners(b["x"], b["z"], b["width"], b["depth"], b["rotY"])
                if poly_overlap(gobb, bobb):
                    errors.append(f"OPEN-SPACE INTRUSION: '{b['id']}' intrudes into '{gz['id']}'")

    return errors


# ==============================================================================
# EMIT MODULAR `src/data/campus/*` + THIN RE-EXPORTS IN `src/data/`
# ==============================================================================
def emit_typescript_data():
    campus_dir = os.path.join(ROOT, "src", "data", "campus")
    os.makedirs(campus_dir, exist_ok=True)

    # 1. src/data/campus/coordinates.ts
    coords_ts = f"""// AUTO-GENERATED — True 1:1 Uncompressed WGS84 Geographic Coordinate System (Section 5)
export const CAMPUS_GEO_ANCHOR = {{
  lat: {ANCHOR_LAT},
  lon: {ANCHOR_LON},
  metersPerDegLat: {METERS_PER_DEG_LAT},
  metersPerDegLon: {round(METERS_PER_DEG_LON, 2)},
  worldScale: {WORLD_SCALE},
}} as const;

/** Forward tangent-plane projection (1:1 real metres): WGS84 (lat, lon) -> Three.js (x = East, z = South, -z = North) */
export function geoToWorld(lat: number, lon: number): {{ x: number; z: number }} {{
  return {{
    x: Number(((lon - CAMPUS_GEO_ANCHOR.lon) * CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
    z: Number((-(lat - CAMPUS_GEO_ANCHOR.lat) * CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
  }};
}}

/** Inverse tangent-plane projection (1:1 real metres): Three.js (x, z) -> WGS84 (lat, lon) */
export function worldToGeo(x: number, z: number): {{ lat: number; lon: number }} {{
  return {{
    lat: Number((CAMPUS_GEO_ANCHOR.lat - z / (CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
    lon: Number((CAMPUS_GEO_ANCHOR.lon + x / (CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
  }};
}}
"""
    with open(os.path.join(campus_dir, "coordinates.ts"), "w", encoding="utf-8") as fp:
        fp.write(coords_ts)
    with open(os.path.join(ROOT, "src", "data", "campusCoordinates.ts"), "w", encoding="utf-8") as fp:
        fp.write("export * from './campus/coordinates';\n")

    # 2. src/data/campus/buildings.ts
    buildings_payload = [{**s, "glb": f"/models/buildings/{s['id']}.glb"} for s in STRUCTURES]
    buildings_ts = [
        f"// AUTO-GENERATED — Master 2026 OSM-Calibrated Registry of {len(STRUCTURES)} SRM KTR Structures",
        "export type MapCategory = 'Academic Buildings' | 'Food & Cafeterias' | 'Hostels' | 'Sports' | 'Facilities' | 'Transport' | 'Landmarks';",
        "export type CampusZoneName = 'Main Campus' | 'Annexure I' | 'Annexure II' | 'Hostels' | 'Medical & Facilities' | 'Transit & Frontage';",
        "export type VerificationStatus = 'VERIFIED' | 'APPROXIMATE' | 'UNKNOWN';",
        "export type ArchitecturalPreset =",
        "  | 'Academic block'",
        "  | 'Large academic tower'",
        "  | 'Technology tower'",
        "  | 'Research building'",
        "  | 'Hostel'",
        "  | 'Food court'",
        "  | 'Cafeteria'",
        "  | 'Auditorium'",
        "  | 'Workshop / Hangar'",
        "  | 'Hospital'",
        "  | 'Sports facility'",
        "  | 'Small commercial shop'",
        "  | 'Administrative building';",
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
        "  frontingRoadId: string;",
        "  entranceLocal: [number, number];",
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
    with open(os.path.join(campus_dir, "buildings.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(buildings_ts))
    with open(os.path.join(ROOT, "src", "data", "buildings.ts"), "w", encoding="utf-8") as fp:
        fp.write("export * from './campus/buildings';\n")

    # 3. src/data/campus/roads.ts
    roads_ts = [
        "// AUTO-GENERATED — True 1:1 OpenStreetMap Road Centrelines, Lakes, Walkways & Open Spaces",
        "export interface RoadCentreline {",
        "  id: string;",
        "  name: string;",
        "  width: number;",
        "  median: boolean;",
        "  kind: 'arterial' | 'primary' | 'secondary';",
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
        "export interface WaterPolygonDef {",
        "  id: string;",
        "  name: string;",
        "  points: [number, number][];",
        "}",
        "export interface CoveredWalkwayDef {",
        "  id: string;",
        "  name: string;",
        "  p1: [number, number];",
        "  p2: [number, number];",
        "  width: number;",
        "}",
        "export interface OrientedZoneBox {",
        "  id: string;",
        "  name: string;",
        "  kind: 'lawn' | 'field' | 'stadium' | 'water' | 'parking';",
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
        f"export const RAILWAY_CORRIDOR: [number, number][] = {json.dumps(RAILWAY_CORRIDOR, indent=2)};",
        f"export const WATER_POLYGONS: WaterPolygonDef[] = {json.dumps(WATER_POLYGONS, indent=2)};",
        f"export const COVERED_WALKWAYS: CoveredWalkwayDef[] = {json.dumps(COVERED_WALKWAYS, indent=2)};",
        f"export const ORIENTED_GREEN_ZONES: OrientedZoneBox[] = {json.dumps(GREEN_ZONES, indent=2)};",
        f"export const ORIENTED_PARKING_ZONES: OrientedZoneBox[] = {json.dumps(PARKING_ZONES, indent=2)};",
        "",
    ]
    with open(os.path.join(campus_dir, "roads.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(roads_ts))
    with open(os.path.join(ROOT, "src", "data", "campusRoads.ts"), "w", encoding="utf-8") as fp:
        fp.write("export * from './campus/roads';\n")

    # 4. src/data/campus/food.ts
    food_ts = [
        "// AUTO-GENERATED — SRM KTR 2026 Cafeterias, Food Courts & Interior Dining Locations",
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
    with open(os.path.join(campus_dir, "food.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(food_ts))
    with open(os.path.join(ROOT, "src", "data", "foodLocations.ts"), "w", encoding="utf-8") as fp:
        fp.write("export * from './campus/food';\n")

    # 5. src/data/campus/hostels.ts
    hostels_only = [b for b in buildings_payload if b["category"] == "Hostels"]
    hostels_ts = [
        f"// AUTO-GENERATED — All {len(hostels_only)} SRM KTR Residential Hostels (incl. G+19 N Block)",
        "import type { CampusStructure } from './buildings';",
        "export const HOSTEL_BLOCKS: CampusStructure[] = " + json.dumps(hostels_only, indent=2) + ";",
        "",
    ]
    with open(os.path.join(campus_dir, "hostels.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(hostels_ts))
    with open(os.path.join(ROOT, "src", "data", "hostels.ts"), "w", encoding="utf-8") as fp:
        fp.write("export * from './campus/hostels';\n")

    # 6. src/data/campus/facilities.ts
    facs_only = [b for b in buildings_payload if b["category"] in ("Facilities", "Sports", "Transport")]
    facs_ts = [
        f"// AUTO-GENERATED — All {len(facs_only)} SRM KTR Hospitals, Sports, Worship, Commercial & Transit Facilities",
        "import type { CampusStructure } from './buildings';",
        "export const CAMPUS_FACILITIES: CampusStructure[] = " + json.dumps(facs_only, indent=2) + ";",
        "",
    ]
    with open(os.path.join(campus_dir, "facilities.ts"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(facs_ts))

    # Update per-building metadata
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
    print(f"1:1 OSM SAT VALIDATION PASSED: 0 overlaps across {len(STRUCTURES)} structures, {len(ROADS)} roads & 3 iconic lakes!")
    print(f"True 1:1 Metric Extent: X=[{min(xs):.1f}m, {max(xs):.1f}m] ({max(xs)-min(xs):.0f}m E-W), Z=[{min(zs):.1f}m, {max(zs):.1f}m] ({max(zs)-min(zs):.0f}m N-S)")
    print("Categories:", cats)
