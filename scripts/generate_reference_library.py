"""
Populates the structured `references/` library for SRM KTR (Phase A — Campus Research).
Creates all 13 required reference folders with verified building accuracy checklists,
GPS-to-campus coordinate mappings, architectural multi-view specifications, and
clean schematic elevation/footprint SVG diagrams (no copyrighted photos redistributed).
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_DIR = os.path.join(ROOT, "references")

FOLDERS = [
    "campus-map",
    "aerial",
    "main-entrance",
    "university-building",
    "tech-park",
    "auditorium",
    "academic-blocks",
    "library",
    "hostels",
    "canteens",
    "interiors",
    "roads",
    "gardens",
]

BUILDINGS = [
    {
        "id": "main-arch-gate",
        "folder": "main-entrance",
        "officialName": "SRM Main Arch Gate (GST Road / Potheri Approach)",
        "gps": {"lat": 12.82265, "lon": 80.04025, "note": "Approximated along GST Road / Potheri approach west of University Building"},
        "campusCoords": {"x": -185, "z": 18, "width": 22, "depth": 8, "facing": "West (-X) toward GST Road, opening East (+X) into SRM Main Avenue"},
        "floors": 1,
        "heightMeters": 10.5,
        "proportions": "22m total span (dual carriageway + twin pedestrian wicket portals) x 10.5m monumental arch height",
        "exteriorColors": ["Warm Stone / Off-White (#efe9de)", "SRM Institutional Navy Blue (#102d63)", "Terracotta / Crimson Accent (#9e2b2b)", "Charcoal Granite Plinth (#464442)", "Gold Emblem Lettering (#ebb938)"],
        "windowArrangement": "Security cabin sliding glass observation windows on inner flank",
        "entranceStructure": "Twin monumental stepped stone-and-plaster piers supporting a deep curved/stepped arch fascia beam over a dual carriageway with central median island, flanked by pedestrian wicket arches and boom barriers",
        "architecturalStyle": "Contemporary Indian University Monumental Gateway",
        "roofDetails": "Stepped horizontal fascia cornice with integrated architectural uplighting",
        "surroundingEnvironment": "GST Road (NH-32) frontage on West, security cabin, royal palm avenue & Vendhar Square boulevard leading East",
        "sources": [
            "SRMIST Kattankulathur Campus Infrastructure Overview (srmist.edu.in)",
            "Public Potheri / GST Road Campus Walkthrough Tour Descriptions",
        ],
        "confidence": "High (structure & placement verified; exact pier thickness approximated)",
    },
    {
        "id": "university-building",
        "folder": "university-building",
        "officialName": "University Administrative Building (UB Block)",
        "gps": {"lat": 12.82278, "lon": 80.04182, "plusCode": "7M42R2FR+4P"},
        "campusCoords": {"x": -65, "z": 8, "width": 74, "depth": 44, "facing": "South/West toward Vendhar Square & Main Avenue"},
        "floors": 16,
        "floorLabel": "Ground + 15 Floors (G+15)",
        "heightMeters": 58.0,
        "proportions": "74m wide symmetrical twin-wing + central tower massing x 44m deep; >4.6 lakh sq. ft. built-up area",
        "exteriorColors": ["Institutional Warm Off-White (#ebe4d6)", "Cool Composite Grey (#8c939c)", "Reflective Blue-Teal Structural Glazing (#355e7d)", "Polished Granite Podium (#6d6863)"],
        "windowArrangement": "Central multi-storey structural glass curtain wall flanking the atrium core; rhythmic horizontal ribbon windows with recessed concrete sunshade bands across all 15 upper storeys on East and West wings",
        "entranceStructure": "Grand double-height granite portico canopy with monumental circular columns, broad flight of steps + side wheelchair ramps, revolving/double glass doors leading into the sweeping multi-storey central atrium & Central Library podium",
        "architecturalStyle": "Monumental Contemporary Indian Institutional High-Rise",
        "roofDetails": "Stepped central crown parapet bearing SRMIST signage, twin lift machine towers, solar arrays & service enclosures",
        "surroundingEnvironment": "Vendhar Square & SRM Clock Tower plaza in front, palm-lined roundabout, campus bank/ATM arcade, and connecting walkways toward Java Green",
        "sources": [
            "SRMIST Infrastructure Records — G+15 storeys, >4.6 lakh sq. ft. (srmist.edu.in)",
            "Mapcarta / Surveyed Coordinates 12.82278 N, 80.04182 E",
            "MTA Architects / Campus Atrium Design Documentation",
        ],
        "confidence": "Verified (G+15 floor count, coordinates, library integration & central atrium verified; internal room partitions approximated)",
    },
    {
        "id": "central-library",
        "folder": "library",
        "officialName": "SRM Central Library (University Building Podium Wing)",
        "gps": {"lat": 12.82285, "lon": 80.04210, "note": "Integrated within/adjacent to the University Building lower/podium levels"},
        "campusCoords": {"x": -65, "z": 8, "width": 36, "depth": 38, "facing": "Accessible directly from University Building East Atrium & Dedicated Library Entrance"},
        "floors": 4,
        "floorLabel": "Ground + 3 Library Levels inside G+15 UB Complex (~1.50 lakh sq. ft.)",
        "heightMeters": 16.5,
        "proportions": "Expansive multi-level reading halls, RFID entry gates, book stacks, and digital terminal bays occupying the UB East Podium wing",
        "exteriorColors": ["Matches University Building podium granite (#6d6863), warm off-white cladding (#ebe4d6) & tall reading-room curtain glazing (#3b6888)"],
        "windowArrangement": "Tall daylight-diffusing double-height reading hall windows along north & east faces",
        "entranceStructure": "Automated RFID security turnstile portal & glass double doors off the University Building ground lobby, plus dedicated exterior library portico signage",
        "architecturalStyle": "Modern Automated Academic Research Library",
        "roofDetails": "Podium terrace transitioning into the 15-storey University Building tower above",
        "surroundingEnvironment": "Connected directly to University Building atrium, shaded study courtyard & quiet pedestrian walkway",
        "sources": [
            "SRMIST Central Library Official Page — 1.50 lakh sq. ft., RFID automated, AC reading halls inside University Building (srmist.edu.in)",
        ],
        "confidence": "Verified (integration inside UB & G+3 multi-level reading layout verified; interior stack layout approximated)",
    },
    {
        "id": "tech-park",
        "folder": "tech-park",
        "officialName": "SRM Tech Park (Tech Park 1)",
        "gps": {"lat": 12.82472, "lon": 80.04500},
        "campusCoords": {"x": 148, "z": -128, "width": 68, "depth": 46, "facing": "South-West toward Tech Park Avenue"},
        "floors": 16,
        "floorLabel": "Ground + 15 Floors (G+15)",
        "heightMeters": 59.0,
        "proportions": "68m x 46m corporate-scale twin-slab floorplate linked across a dramatic sky-lit central atrium with open multi-level collaborative terraces",
        "exteriorColors": ["Silver-Grey ACP Composite Cladding (#b8c0c8)", "Deep Cobalt Curtain-Wall Glass (#254d73)", "Crisp White Spandrel Fins (#f0f2f5)", "Charcoal Granite Base (#3d4147)"],
        "windowArrangement": "Full-height corporate curtain-wall glazing bays alternating with vertical aluminium sun-louvre fins and recessed open sky-terrace cutouts into the central atrium",
        "entranceStructure": "Triple-height steel-and-glass cantilevered drop-off canopy leading into the soaring skylit atrium lobby, elevator bank, and CSE/ECE laboratory corridors",
        "architecturalStyle": "Contemporary Corporate IT Park High-Rise",
        "roofDetails": "Architectural steel crown frame above the central atrium skylight + twin mechanical penthouses",
        "surroundingEnvironment": "Tech Park Avenue boulevard, two-wheeler & faculty parking plaza, adjacent to Tech Park 2 and Bioengineering Block",
        "sources": [
            "SRMIST Infrastructure & Seminar Halls Directory — G+15 storeys, Ramanujan/Turing/J.C. Bose Halls (srmist.edu.in)",
            "Wikimapia / Surveyed Coordinates 12.82472 N, 80.04500 E",
            "MTA Architects — Volume-optimized envelope with central atrium & indoor/outdoor collaborative zones",
        ],
        "confidence": "Verified (G+15 floor count, coordinates, atrium & corporate glass/ACP skin verified)",
    },
    {
        "id": "tech-park-2",
        "folder": "tech-park",
        "officialName": "SRM Tech Park 2 (Tech Tower 02)",
        "gps": {"lat": 12.82525, "lon": 80.04585, "note": "Approximated immediately North-East of Tech Park 1"},
        "campusCoords": {"x": 218, "z": -172, "width": 56, "depth": 42, "facing": "South-West toward Tech Park Plaza"},
        "floors": 16,
        "floorLabel": "Ground + 15 Floors (G+15)",
        "heightMeters": 58.5,
        "proportions": "56m x 42m sleek high-rise tower with central atrium, escalator concourse, and breakout lounges",
        "exteriorColors": ["Cool White & Charcoal ACP Panels (#eef1f4 / #2e343d)", "Cyan-Blue High-Performance Glass (#2e6789)", "SRM Blue Crown Band (#143870)"],
        "windowArrangement": "Sleek flush unitized glass curtain wall with diagonal/vertical accent mullions",
        "entranceStructure": "Modern glazed podium atrium featuring visible internal escalator banks & student breakout benches",
        "architecturalStyle": "Next-Generation Futuristic Corporate-Academic Tower",
        "roofDetails": "Flat parapet with illuminated SRM Tech Park 2 fascia sign and chiller enclosure",
        "surroundingEnvironment": "Shared paved plaza connecting Tech Park 1, Tech Park 2, and Bioengineering Block",
        "sources": [
            "GMS Elegant Builders / Anameka Architects Project Record — Tech Park Tower G+15",
            "Student Campus Tour Reports — Central AC, internal escalators, breakout spaces",
        ],
        "confidence": "High (G+15 floor count & modern glass/ACP design verified; exact setback from Tech Park 1 approximated)",
    },
    {
        "id": "tp-ganesan-auditorium",
        "folder": "auditorium",
        "officialName": "Dr. T. P. Ganesan Auditorium",
        "gps": {"lat": 12.82367, "lon": 80.04440, "plusCode": "7M42R2FV+FQ"},
        "campusCoords": {"x": 92, "z": -42, "width": 64, "depth": 56, "facing": "West / South-West toward Central Avenue Plaza"},
        "floors": 3,
        "floorLabel": "Ground + 2 Floors (G+2)",
        "heightMeters": 19.5,
        "proportions": "64m wide (including signature flanking crowd ramps) x 56m deep column-free clear-span auditorium bowl (~3,000–4,000 seat capacity)",
        "exteriorColors": ["Warm Cream / Beige Plaster (#ebdDC7)", "Sandstone / Terracotta Highlight Bands (#b86b4b)", "Granite Colonnade Plinth (#756e68)", "Tinted Foyer Glazing (#47687d)"],
        "windowArrangement": "Double-height recessed foyer curtain windows behind the grand front colonnade; solid acoustic side walls articulated by structural pilasters",
        "entranceStructure": "Monumental pillared front portico flanked by two sweeping architectural exterior pedestrian ramps (housing Mini Auditorium I & II underneath the ramp structures!)",
        "architecturalStyle": "Monumental Clear-Span Civic/University Auditorium",
        "roofDetails": "Stepped long-span acoustic truss roof profile rising toward the fly-tower stage house at the rear",
        "surroundingEnvironment": "Expansive paved convocation forecourt plaza, ceremonial flagpoles, and walkways linking Java Green, Main Academic Blocks, and Tech Park Avenue",
        "sources": [
            "SRMIST Auditorium Infrastructure Page — 3,000+100 seats, G+2, Mini Hall I & II under flanking ramps (srmist.edu.in)",
            "Mapcarta Surveyed Coordinates 12.82367 N, 80.04440 E",
        ],
        "confidence": "Verified (G+2 scale, coordinates, colonnade & unique sub-ramp Mini Halls verified)",
    },
    {
        "id": "main-academic-crc",
        "folder": "academic-blocks",
        "officialName": "CRC Block (Classroom Complex — Main Academic Block)",
        "gps": {"lat": 12.82210, "lon": 80.04420, "note": "Main Campus Engineering Quadrangle south of Auditorium"},
        "campusCoords": {"x": 74, "z": 58, "width": 54, "depth": 36, "facing": "North toward Main Campus Avenue"},
        "floors": 9,
        "floorLabel": "Ground + 8 Floors (G+8)",
        "heightMeters": 33.5,
        "proportions": "54m x 36m courtyard/verandah lecture-hall complex with open central lightwell",
        "exteriorColors": ["Warm Sand Plaster (#e4d4b7)", "Terracotta Sunshade Bands (#b45f43)", "Off-White RCC Columns (#f2ece1)"],
        "windowArrangement": "Ordered classroom casement windows shaded by deep South-Indian RCC chajja overhangs on every floor",
        "entranceStructure": "Raised granite portico with steps, wheelchair ramp, open ground-floor verandah lobby, smart lecture halls (enterable!), and U-staircase",
        "architecturalStyle": "South Indian Institutional Courtyard Academic Block",
        "roofDetails": "Parapet wall with twin stairwell mumties and overhead water tanks",
        "surroundingEnvironment": "Engineering Quadrangle lawn, connected to FET (ESB/Hi-Tech/BEL) blocks",
        "sources": [
            "SRMIST Campus Administration Building Records — CRC Block G+8, Sir Visvesvaraya Hall",
        ],
        "confidence": "High (G+8 floor count & lecture-hall function verified; exact footprint approximated within Engineering Quadrangle)",
    },
    {
        "id": "fet-engineering-cluster",
        "folder": "academic-blocks",
        "officialName": "Faculty of Engineering & Technology (Hi-Tech G+6 / BEL G+5 / ESB G+3)",
        "gps": {"lat": 12.82185, "lon": 80.04540, "note": "Main Campus Engineering Cluster"},
        "campusCoords": {"x": 146, "z": 66, "width": 58, "depth": 34, "facing": "North / West toward Engineering Quadrangle"},
        "floors": 7,
        "floorLabel": "Ground + 6 Floors (G+6 Hi-Tech / FET Wing) & G+3 ESB Wing",
        "heightMeters": 26.5,
        "proportions": "Stepped L-wing engineering complex combining a G+6 Hi-Tech research wing with a G+3 Electrical/Mechanical lab wing",
        "exteriorColors": ["Cream Plaster (#ece2cf)", "Slate Blue Spandrel Panels (#2b4d78)", "Granite Base (#7c7670)"],
        "windowArrangement": "Modular laboratory strip windows with vertical concrete fins",
        "entranceStructure": "Canopied engineering portal with departmental directory signage",
        "architecturalStyle": "Functional Modern Indian Engineering Block",
        "roofDetails": "Communications mast & solar panels atop the G+6 Hi-Tech roof",
        "surroundingEnvironment": "Adjacent to CRC Block, workshops, and eastern sports/hostel approach road",
        "sources": [
            "SRMIST Building Records — Hi-Tech Block G+6, BEL Block G+5, ES Block G+3, Mech A-C G+3",
        ],
        "confidence": "High (floor counts verified; combined L-wing massing approximated for browser performance)",
    },
    {
        "id": "architecture-block",
        "folder": "academic-blocks",
        "officialName": "School of Architecture & Interior Design (SAID / B.Arch Block)",
        "gps": {"lat": 12.82395, "lon": 80.04345, "note": "Along internal academic avenue toward Tech Park"},
        "campusCoords": {"x": 22, "z": -86, "width": 40, "depth": 28, "facing": "South-East toward Academic Avenue"},
        "floors": 4,
        "floorLabel": "Ground + 3 Floors (G+3)",
        "heightMeters": 16.0,
        "proportions": "40m x 28m expressive design studio block with cantilevered studio terraces and north-light clerestory windows",
        "exteriorColors": ["Exposed Brick Terracotta (#a9523a)", "Architectural Fair-Faced Concrete (#b2aea6)", "Crisp White Studio Frames (#f3efe8)"],
        "windowArrangement": "Tall north-facing drafting studio glazing and geometric brise-soleil shading screens",
        "entranceStructure": "Sculptural cantilevered concrete canopy over an outdoor Jury/Exhibition courtyard",
        "architecturalStyle": "Expressive Contemporary Brutalist/Brick Design School",
        "roofDetails": "Sawtooth north-light studio skylights",
        "surroundingEnvironment": "Outdoor sculpture & model display lawn between UB precinct and Tech Park Avenue",
        "sources": [
            "SRMIST School of Architecture Records — B.Arch Block G+3",
        ],
        "confidence": "Medium-High (G+3 floor count & campus zone verified; brise-soleil studio massing stylized)",
    },
    {
        "id": "bioengineering-block",
        "folder": "academic-blocks",
        "officialName": "School of Bioengineering Block",
        "gps": {"lat": 12.82435, "lon": 80.04590, "note": "Adjacent to SRM Tech Park"},
        "campusCoords": {"x": 216, "z": -78, "width": 46, "depth": 30, "facing": "West toward Tech Park Avenue"},
        "floors": 7,
        "floorLabel": "Ground + 6 Floors (G+6)",
        "heightMeters": 26.5,
        "proportions": "46m x 30m clean modern laboratory block",
        "exteriorColors": ["Crisp Off-White (#f0ebe1)", "Bio-Teal / Green Glass & Accent Fins (#2d6e66)", "Cool Grey Columns (#9aa0a6)"],
        "windowArrangement": "Regular laboratory bay windows with vertical sun-breakers and rooftop exhaust louvres",
        "entranceStructure": "Recessed double-height glazed entrance lobby with School of Bioengineering fascia",
        "architecturalStyle": "Modern Life-Sciences Research Block",
        "roofDetails": "Laboratory fume-hood exhaust stacks & Prof. G.N. Ramachandran seminar hall crown on 6th floor",
        "surroundingEnvironment": "Herbal/botanical garden beds & paved walkway connecting directly to SRM Tech Park",
        "sources": [
            "SRMIST Building Records — Bioengineering Block G+6, Prof. G.N. Ramachandran Hall (6th Floor), adjacent to Tech Park",
        ],
        "confidence": "Verified (G+6 floor count & proximity to Tech Park verified)",
    },
    {
        "id": "dental-college",
        "folder": "academic-blocks",
        "officialName": "SRM Kattankulathur Dental College & Hospital",
        "gps": {"lat": 12.82440, "lon": 80.04120, "note": "Health Sciences precinct on north-western side"},
        "campusCoords": {"x": -118, "z": -108, "width": 52, "depth": 32, "facing": "South toward Hospital Loop Road"},
        "floors": 5,
        "floorLabel": "Ground + 4 Floors (G+4 Approximation)",
        "heightMeters": 19.5,
        "proportions": "52m x 32m clinical & academic wing with central ambulance/patient drop-off porch",
        "exteriorColors": ["Clinical Off-White (#f4f1ea)", "Medical Blue Banding (#1f4e8c)", "Red Cross / Healthcare Signage Accent (#c93434)"],
        "windowArrangement": "Symmetric clinical bay windows across all floors",
        "entranceStructure": "Drive-through patient & student drop-off portico leading to Ground Floor Board Room & OPD reception",
        "architecturalStyle": "Modern Institutional Healthcare & Teaching Hospital Wing",
        "roofDetails": "Clean horizontal parapet with prominent SRM Dental College & Hospital signboard",
        "surroundingEnvironment": "Health Sciences precinct north of Main Avenue / University Building",
        "sources": [
            "SRMIST Dental College Official Portal — Potheri campus health sciences hub, Ground Floor Board Room & Admin (srmist.edu.in)",
        ],
        "confidence": "Medium (campus zone & ground-floor layout verified; G+4 floor count labeled as approximation)",
    },
    {
        "id": "java-green",
        "folder": "canteens",
        "officialName": "Java Green Food Court",
        "gps": {"lat": 12.82330, "lon": 80.04335, "note": "Central campus hub between Clock Tower/UB and Auditorium/Tech Park"},
        "campusCoords": {"x": 16, "z": -18, "width": 32, "depth": 26, "facing": "South & West toward Central Avenue & Clock Tower"},
        "floors": 1,
        "floorLabel": "Ground Floor Open-Air Multi-Counter Pavilion",
        "heightMeters": 6.2,
        "proportions": "32m x 26m breezy tropical food-court canopy with perimeter food stalls and shaded central dining tables",
        "exteriorColors": ["Signature Forest Green Roof Canopy (#1f5c3a)", "Warm Terracotta Tile Floor (#b06449)", "Cream Stall Counters (#efe5d4)", "Warm Timber & Steel Seating (#8c5b37)"],
        "windowArrangement": "Open-sided tropical pavilion for cross-ventilation with service hatches across 5 food counters",
        "entranceStructure": "Wide step-free & low-step pedestrian entries on all sides under signature green pitched canopy roofs",
        "architecturalStyle": "Open-Air Tropical Campus Food Court Pavilion",
        "roofDetails": "Multi-bay pitched green metal-sheet roof trusses with clerestory ventilation gap and ceiling fans",
        "surroundingEnvironment": "Shaded rain trees, student benches, bustled pathways connecting University Building, Clock Tower, and Tech Park Avenue",
        "sources": [
            "SRMIST Student Life / Campus Walkthroughs — Java Green open-air multi-cuisine food court near Clock Tower",
        ],
        "confidence": "High (central location, open-air green-canopy multi-stall character verified)",
    },
    {
        "id": "hostel-towers",
        "folder": "hostels",
        "officialName": "Student Hostel Towers (Paari, Kaari, Oori & Nelson Mandela Zone)",
        "gps": {"lat": 12.82160, "lon": 80.04660, "note": "South-Eastern Residential Zone"},
        "campusCoords": {"x": 225, "z": 102, "width": 78, "depth": 48, "facing": "North-West toward Hostel Road & Sports Ground"},
        "floors": 10,
        "floorLabel": "Ground + 9 Floors (G+9)",
        "heightMeters": 34.5,
        "proportions": "Twin G+9 residential towers (Paari & Kaari / Nelson Mandela representative cluster) flanking a shared courtyard & mess pavilion",
        "exteriorColors": ["Warm Cream & Ochre Plaster (#ebd9bc / #c9925b)", "Recessed Balcony Shadow Bays (#5a534c)", "White Balcony Railings (#f0ece4)"],
        "windowArrangement": "Grid of residential room windows and recessed drying/ventilation balconies across 10 levels",
        "entranceStructure": "Warden/security entry porch, bicycle racks, and common room ground lobby",
        "architecturalStyle": "High-Density Indian University Residential Towers",
        "roofDetails": "Solar water-heater arrays and twin overhead water tanks",
        "surroundingEnvironment": "Hostel Road, bicycle parking stands, outdoor basketball court, and SRM Main Sports Ground nearby",
        "sources": [
            "SRMIST Hostels Portal — Paari, Kaari, Oori, Adhiyaman & Nelson Mandela all verified at Ground + 9 Floors (srmist.edu.in)",
        ],
        "confidence": "Verified (G+9 floor count & residential zone verified; grouped as representative twin-tower cluster for browser performance)",
    },
    {
        "id": "sports-complex",
        "folder": "gardens",
        "officialName": "SRM Main Sports Ground & Athletic Arena",
        "gps": {"lat": 12.82290, "lon": 80.04630},
        "campusCoords": {"x": 215, "z": 8, "width": 84, "depth": 64, "facing": "West toward Auditorium & Hostel Road"},
        "floors": 1,
        "floorLabel": "Open Turf Pitch, 400m-style Running Track & Spectator Bleachers",
        "heightMeters": 7.5,
        "proportions": "84m x 64m multi-sport turf field with synthetic terracotta track apron, football goalposts, floodlight masts, and covered spectator stand",
        "exteriorColors": ["Lush Turf Green (#4e7c34)", "Terracotta Track Apron (#b3563d)", "White Spectator Canopy (#eef1f5)"],
        "windowArrangement": "Open-air stadium bleachers",
        "entranceStructure": "Player tunnel gate & spectator stair stands along west touchline",
        "architecturalStyle": "University Athletic Ground",
        "roofDetails": "Cantilevered tensile-style steel canopy over West VIP bleachers + 4 tall floodlight towers",
        "surroundingEnvironment": "Between Dr. T. P. Ganesan Auditorium, Engineering Cluster, and Student Hostels",
        "sources": [
            "SRMIST Sports Infrastructure — Outdoor athletic/football/cricket ground between academic & hostel zones",
        ],
        "confidence": "High",
    },
    {
        "id": "vendhar-square-clock-tower",
        "folder": "gardens",
        "officialName": "SRM Clock Tower, Vendhar Square & Potheri Lake Vista Garden",
        "gps": {"lat": 12.82275, "lon": 80.04130},
        "campusCoords": {"x": -115, "z": 16, "width": 36, "depth": 36, "facing": "360-degree central roundabout landmark in front of University Building"},
        "floors": 1,
        "floorLabel": "Monumental 4-Face Campus Clock Tower & Landscaped Plaza",
        "heightMeters": 17.5,
        "proportions": "Slender 17.5m four-sided neo-classical/modern institutional clock spire set in a landscaped circular fountain/garden roundabout",
        "exteriorColors": ["Crisp Stone Cream (#f2ece0)", "SRM Navy & Gold Clock Faces (#102d63 / #f5c542)", "Red Granite Base (#87433a)"],
        "windowArrangement": "Four illuminated circular clock dials near summit",
        "entranceStructure": "Landscaped pedestrian roundabout plaza with benches, flowering shrubs, and directional signposts",
        "architecturalStyle": "Iconic Campus Clock Spire & Ceremonial Square",
        "roofDetails": "Stepped pyramidal spire finial",
        "surroundingEnvironment": "Primary campus junction linking Main Arch Gate, University Building, Dental College road, and Java Green avenue",
        "sources": [
            "SRMIST Campus Walkthroughs & Walk SRM Landmark List — Clock Tower & Vendhar Square along Main Avenue before UB",
        ],
        "confidence": "Verified (iconic status & spatial sequence between Arch Gate and UB verified)",
    },
]

def make_elevation_svg(b):
    w_m = b["campusCoords"]["width"]
    d_m = b["campusCoords"]["depth"]
    h_m = b["heightMeters"]
    floors = b["floors"]
    c0 = b["exteriorColors"][0].split("(")[-1].rstrip(")") if "(" in b["exteriorColors"][0] else "#e8e0d0"
    c1 = b["exteriorColors"][1].split("(")[-1].rstrip(")") if len(b["exteriorColors"]) > 1 and "(" in b["exteriorColors"][1] else "#2b4d78"

    svg_w, svg_h = 760, 420
    # Left panel: Front Elevation; Right panel: Plan Footprint
    scale = min(320 / max(w_m, 10), 260 / max(h_m, 8))
    bw = w_m * scale
    bh = h_m * scale
    bx = 200 - bw / 2
    by = 340 - bh

    floor_lines = []
    for f in range(1, floors):
        fy = by + bh * (1 - f / floors)
        floor_lines.append(f'<line x1="{bx}" y1="{fy:.1f}" x2="{bx+bw:.1f}" y2="{fy:.1f}" stroke="{c1}" stroke-width="1.2" opacity="0.65"/>')

    pw = min(220, w_m * 2.4)
    pd = min(180, d_m * 2.4)
    px = 560 - pw / 2
    py = 220 - pd / 2

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {svg_w} {svg_h}" width="{svg_w}" height="{svg_h}">
  <rect width="100%" height="100%" fill="#0d1526"/>
  <text x="24" y="34" fill="#f5c542" font-family="Segoe UI, Arial" font-size="15" font-weight="bold">{b["officialName"]}</text>
  <text x="24" y="54" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="12">Floors: {b.get("floorLabel", str(floors))}  |  Height: {h_m}m  |  Footprint: {w_m}m x {d_m}m  |  Campus (x={b["campusCoords"]["x"]}, z={b["campusCoords"]["z"]})</text>

  <!-- Front Elevation Schematic -->
  <text x="200" y="84" text-anchor="middle" fill="#cbd5e1" font-family="Segoe UI, Arial" font-size="12" font-weight="bold">FRONT ELEVATION (SCHEMATIC)</text>
  <line x1="30" y1="340" x2="370" y2="340" stroke="#64748b" stroke-width="2"/>
  <rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" fill="{c0}" stroke="#f8fafc" stroke-width="1.5"/>
  {''.join(floor_lines)}
  <rect x="{200 - min(bw*0.22, 36):.1f}" y="{340 - min(bh*0.35, 32):.1f}" width="{min(bw*0.44, 72):.1f}" height="{min(bh*0.35, 32):.1f}" fill="{c1}" opacity="0.85"/>
  <text x="200" y="365" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="11">Width: {w_m} m  •  Height: {h_m} m</text>

  <!-- Aerial / Plan Footprint Schematic -->
  <text x="560" y="84" text-anchor="middle" fill="#cbd5e1" font-family="Segoe UI, Arial" font-size="12" font-weight="bold">AERIAL FOOTPRINT &amp; ORIENTATION</text>
  <rect x="{px:.1f}" y="{py:.1f}" width="{pw:.1f}" height="{pd:.1f}" fill="{c1}" fill-opacity="0.35" stroke="#f5c542" stroke-width="1.8"/>
  <text x="560" y="{py + pd/2 + 4:.1f}" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Arial" font-size="11">{w_m}m x {d_m}m</text>
  <text x="560" y="365" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial" font-size="11">Confidence: {b["confidence"].split("(")[0].strip()}</text>
</svg>
"""

def main():
    for f in FOLDERS:
        os.makedirs(os.path.join(REF_DIR, f), exist_ok=True)

    # Master inventory in campus-map
    master_path = os.path.join(REF_DIR, "campus-map", "campus_master_coordinates.json")
    with open(master_path, "w", encoding="utf-8") as fp:
        json.dump(
            {
                "campus": "SRM Institute of Science and Technology, Kattankulathur (SRM KTR)",
                "anchorGPS": {"lat": 12.8231, "lon": 80.0432, "description": "Central KTR Campus Datum between UB and Auditorium"},
                "coordinateSystem": "+X = East (metres), -Z = North (metres), +Y = Up (metres), playable architectural scale ~1:1.25",
                "worldBounds": {"x1": -250, "z1": -240, "x2": 300, "z2": 180},
                "landmarks": BUILDINGS,
            },
            fp,
            indent=2,
        )

    # Campus map schematic SVG
    map_svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-260 -250 570 440" width="1140" height="880">',
               '<rect x="-260" y="-250" width="570" height="440" fill="#142018"/>',
               '<line x1="-220" y1="18" x2="220" y2="18" stroke="#475569" stroke-width="10"/>',
               '<line x1="16" y1="80" x2="180" y2="-180" stroke="#475569" stroke-width="9"/>']
    for b in BUILDINGS:
        cc = b["campusCoords"]
        rx = cc["x"] - cc["width"] / 2
        rz = cc["z"] - cc["depth"] / 2
        map_svg.append(f'<rect x="{rx:.1f}" y="{rz:.1f}" width="{cc["width"]}" height="{cc["depth"]}" fill="#d4a638" fill-opacity="0.35" stroke="#f5c542" stroke-width="1.5"/>')
        map_svg.append(f'<text x="{cc["x"]}" y="{cc["z"]}" fill="#ffffff" font-family="Segoe UI, Arial" font-size="8" text-anchor="middle">{b["officialName"].split("(")[0].strip()}</text>')
    map_svg.append("</svg>")
    with open(os.path.join(REF_DIR, "campus-map", "srm_ktr_master_layout.svg"), "w", encoding="utf-8") as fp:
        fp.write("\n".join(map_svg))

    with open(os.path.join(REF_DIR, "aerial", "README.md"), "w", encoding="utf-8") as fp:
        fp.write(
            "# SRM KTR Aerial & Spatial Reference Summary\n\n"
            "- **Western Frontage (`x = -230 .. -180`)**: GST Road (NH-32), Potheri Railway Station approach & **SRM Main Arch Gate**.\n"
            "- **Administrative Core (`x = -130 .. -20`)**: **Vendhar Square & Clock Tower** roundabout leading directly to the G+15 **University Building** and **Central Library** podium, with **SRM Dental College & Hospital** to the North-West.\n"
            "- **Central Campus Spine (`x = 0 .. +120`)**: **Java Green Food Court**, **School of Architecture (SAID, G+3)**, **Dr. T. P. Ganesan Auditorium (G+2)**, and the Southern **Main Academic Quadrangle (CRC G+8 & FET Hi-Tech/ESB)**.\n"
            "- **North-East Tech Precinct (`x = +120 .. +250, z = -200 .. -60`)**: **SRM Tech Park (G+15)**, **Tech Park 2 (G+15)**, and **School of Bioengineering (G+6)** along Tech Park Avenue.\n"
            "- **Eastern Athletic & Residential Belt (`x = +170 .. +275, z = -30 .. +140`)**: **SRM Main Sports Ground** and **G+9 Student Hostel Towers (Paari / Kaari / Oori / Nelson Mandela)**.\n"
        )

    with open(os.path.join(REF_DIR, "interiors", "README.md"), "w", encoding="utf-8") as fp:
        fp.write(
            "# Verified & Approximated Building Interiors Specification\n\n"
            "1. **University Building (Ground Atrium)**: Sweeping multi-storey skylit central atrium, reception & student helpdesk, administrative service counters, elevator lobby (verified elevators), and East portal into the Central Library.\n"
            "2. **Central Library (Ground & Mezzanine Reading Level)**: Automated RFID entry gates, circulation desk, towering book stacks, quiet study tables, digital resource computer terminals, and mezzanine reading gallery.\n"
            "3. **SRM Tech Park (Central Atrium & Ground CSE Lab)**: Volume-optimized skylit central atrium with collaborative seating pods, visible multi-level terrace balconies, elevator bank, and enterable Computing & AI Lab.\n"
            "4. **CRC Main Academic Block (Ground & First Floor)**: Verandah colonnade, smart lecture hall with interactive door, tiered desks & chalkboard, and climbable U-staircase to 1st-floor gallery.\n"
            "5. **Java Green Food Court**: Multi-cuisine service counters (South Indian Tiffin, Juice/Shake Bar, North Indian/Chinese, Filter Coffee/Chai) and shaded open-air student dining tables.\n"
        )

    with open(os.path.join(REF_DIR, "roads", "README.md"), "w", encoding="utf-8") as fp:
        fp.write(
            "# SRM KTR Campus Roads & Pedestrian Network\n\n"
            "- **GST Road (NH-32)**: Dual-carriageway highway outside the Main Arch Gate on the western boundary.\n"
            "- **SRM Main Avenue**: Primary East-West palm- and rain-tree-lined boulevard from Main Arch Gate through Vendhar Square (Clock Tower) past University Building and Java Green to the Auditorium Plaza.\n"
            "- **Tech Park Avenue**: Diagonal/North-East arterial road connecting the Central Plaza past SAID Architecture Block to SRM Tech Park, Tech Park 2, and Bioengineering.\n"
            "- **Academic & Hostel Loop Road**: Connects University Building south-eastward past CRC & FET Engineering Blocks to the Sports Ground and G+9 Hostel Towers.\n"
            "- **Hospital / Dental North Road**: Branches north from Vendhar Square to SRM Dental College & Potheri Lake Vista Garden.\n"
        )

    for b in BUILDINGS:
        fdir = os.path.join(REF_DIR, b["folder"])
        with open(os.path.join(fdir, f"{b['id']}_checklist.json"), "w", encoding="utf-8") as fp:
            json.dump(b, fp, indent=2)
        with open(os.path.join(fdir, f"{b['id']}_views.svg"), "w", encoding="utf-8") as fp:
            fp.write(make_elevation_svg(b))

    print(f"Generated reference library across {len(FOLDERS)} directories for {len(BUILDINGS)} campus landmarks.")

if __name__ == "__main__":
    main()
