"""
Offline glTF 2.0 Binary (.glb) Architectural Asset Compiler for SRM LIFE 2.0.

Generates individual, architecturally distinct, multi-material PBR .glb models
for every major SRM KTR campus landmark in `public/models/buildings/` and outputs
matching analytical Rapier physics colliders (including walkable doorways, atriums,
library stacks, ramps, and staircases) to `src/data/generatedBuildingColliders.ts`.
"""
import json
import math
import os
import struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_GLB_DIR = os.path.join(ROOT, "public", "models", "buildings")
OUT_TS_PATH = os.path.join(ROOT, "src", "data", "generatedBuildingColliders.ts")

# Shared PBR Material Palette: name -> (rgba, metallic, roughness, emissive_rgb)
MATERIALS = {
    "cream":        ((0.93, 0.90, 0.84, 1.0), 0.02, 0.85, (0.0, 0.0, 0.0)),
    "offwhite":     ((0.95, 0.94, 0.91, 1.0), 0.02, 0.82, (0.0, 0.0, 0.0)),
    "sand":         ((0.88, 0.81, 0.69, 1.0), 0.02, 0.87, (0.0, 0.0, 0.0)),
    "ochre":        ((0.80, 0.60, 0.39, 1.0), 0.02, 0.86, (0.0, 0.0, 0.0)),
    "terracotta":   ((0.70, 0.35, 0.25, 1.0), 0.03, 0.82, (0.0, 0.0, 0.0)),
    "brick":        ((0.64, 0.30, 0.21, 1.0), 0.02, 0.88, (0.0, 0.0, 0.0)),
    "crimson":      ((0.60, 0.16, 0.17, 1.0), 0.05, 0.72, (0.0, 0.0, 0.0)),
    "srmBlue":      ((0.08, 0.20, 0.42, 1.0), 0.08, 0.68, (0.0, 0.0, 0.0)),
    "medBlue":      ((0.14, 0.33, 0.58, 1.0), 0.08, 0.65, (0.0, 0.0, 0.0)),
    "bioTeal":      ((0.16, 0.44, 0.41, 1.0), 0.10, 0.60, (0.0, 0.0, 0.0)),
    "javaGreen":    ((0.13, 0.37, 0.23, 1.0), 0.15, 0.62, (0.0, 0.0, 0.0)),
    "acpSilver":    ((0.74, 0.77, 0.81, 1.0), 0.45, 0.38, (0.0, 0.0, 0.0)),
    "acpDark":      ((0.21, 0.24, 0.28, 1.0), 0.42, 0.44, (0.0, 0.0, 0.0)),
    "granite":      ((0.43, 0.41, 0.39, 1.0), 0.08, 0.45, (0.0, 0.0, 0.0)),
    "redGranite":   ((0.48, 0.26, 0.23, 1.0), 0.08, 0.44, (0.0, 0.0, 0.0)),
    "concrete":     ((0.68, 0.66, 0.63, 1.0), 0.02, 0.90, (0.0, 0.0, 0.0)),
    "glassBlue":    ((0.18, 0.36, 0.50, 1.0), 0.72, 0.10, (0.0, 0.0, 0.0)),
    "glassCyan":    ((0.20, 0.44, 0.58, 1.0), 0.75, 0.09, (0.0, 0.0, 0.0)),
    "glassDark":    ((0.12, 0.19, 0.25, 1.0), 0.68, 0.12, (0.0, 0.0, 0.0)),
    "wood":         ((0.55, 0.36, 0.21, 1.0), 0.04, 0.68, (0.0, 0.0, 0.0)),
    "darkWood":     ((0.35, 0.22, 0.13, 1.0), 0.04, 0.65, (0.0, 0.0, 0.0)),
    "steel":        ((0.64, 0.67, 0.71, 1.0), 0.80, 0.30, (0.0, 0.0, 0.0)),
    "darkSteel":    ((0.20, 0.22, 0.25, 1.0), 0.72, 0.42, (0.0, 0.0, 0.0)),
    "gold":         ((0.92, 0.74, 0.22, 1.0), 0.55, 0.32, (0.12, 0.09, 0.02)),
    "glowWarm":     ((1.00, 0.95, 0.82, 1.0), 0.05, 0.25, (0.95, 0.76, 0.38)),
    "glowScreen":   ((0.22, 0.58, 0.86, 1.0), 0.10, 0.20, (0.14, 0.42, 0.68)),
    "greenboard":   ((0.12, 0.30, 0.22, 1.0), 0.02, 0.78, (0.0, 0.0, 0.0)),
    "tileFloor":    ((0.86, 0.83, 0.78, 1.0), 0.06, 0.38, (0.0, 0.0, 0.0)),
    "redTile":      ((0.66, 0.38, 0.28, 1.0), 0.04, 0.72, (0.0, 0.0, 0.0)),
    "bookMulti":    ((0.46, 0.26, 0.24, 1.0), 0.02, 0.82, (0.0, 0.0, 0.0)),
    "turf":         ((0.30, 0.50, 0.21, 1.0), 0.00, 0.94, (0.0, 0.0, 0.0)),
}


def rot_xyz(vx, vy, vz, rx, ry, rz):
    # Euler XYZ matching Three.js
    if rx:
        c, s = math.cos(rx), math.sin(rx)
        vy, vz = vy * c - vz * s, vy * s + vz * c
    if ry:
        c, s = math.cos(ry), math.sin(ry)
        vx, vz = vx * c + vz * s, -vx * s + vz * c
    if rz:
        c, s = math.cos(rz), math.sin(rz)
        vx, vy = vx * c - vy * s, vx * s + vy * c
    return vx, vy, vz


class MeshBuilder:
    """Accumulates indexed triangle geometry grouped by PBR material key + analytical colliders."""

    def __init__(self):
        self.by_mat = {}  # mat -> [positions_list, normals_list, indices_list]
        self.colliders = []  # list of dicts: {p:[x,y,z], h:[hx,hy,hz], r?:[rx,ry,rz]}

    def _bucket(self, mat):
        if mat not in self.by_mat:
            self.by_mat[mat] = [[], [], []]
        return self.by_mat[mat]

    def add_collider(self, cx, cy, cz, hx, hy, hz, rot=None):
        c = {"p": [round(cx, 3), round(cy, 3), round(cz, 3)], "h": [round(hx, 3), round(hy, 3), round(hz, 3)]}
        if rot and (abs(rot[0]) > 1e-4 or abs(rot[1]) > 1e-4 or abs(rot[2]) > 1e-4):
            c["r"] = [round(rot[0], 4), round(rot[1], 4), round(rot[2], 4)]
        self.colliders.append(c)

    def box(self, cx, cy, cz, w, h, d, mat, rot=(0.0, 0.0, 0.0), collide=False):
        if w <= 0.002 or h <= 0.002 or d <= 0.002:
            return
        pos, nrm, idx = self._bucket(mat)
        hx, hy, hz = w * 0.5, h * 0.5, d * 0.5
        rx, ry, rz = rot
        faces = [
            # normal, 4 corners CCW when viewed from outside
            ((1, 0, 0),  [(hx, -hy,  hz), (hx, -hy, -hz), (hx,  hy, -hz), (hx,  hy,  hz)]),
            ((-1, 0, 0), [(-hx, -hy, -hz), (-hx, -hy,  hz), (-hx,  hy,  hz), (-hx,  hy, -hz)]),
            ((0, 1, 0),  [(-hx,  hy,  hz), (hx,  hy,  hz), (hx,  hy, -hz), (-hx,  hy, -hz)]),
            ((0, -1, 0), [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy,  hz), (-hx, -hy,  hz)]),
            ((0, 0, 1),  [(-hx, -hy,  hz), (hx, -hy,  hz), (hx,  hy,  hz), (-hx,  hy,  hz)]),
            ((0, 0, -1), [(hx, -hy, -hz), (-hx, -hy, -hz), (-hx,  hy, -hz), (hx,  hy, -hz)]),
        ]
        for fn, verts in faces:
            base = len(pos) // 3
            nx, ny, nz = rot_xyz(fn[0], fn[1], fn[2], rx, ry, rz)
            for vx, vy, vz in verts:
                tx, ty, tz = rot_xyz(vx, vy, vz, rx, ry, rz)
                pos.extend((cx + tx, cy + ty, cz + tz))
                nrm.extend((nx, ny, nz))
            idx.extend((base, base + 1, base + 2, base, base + 2, base + 3))
        if collide:
            self.add_collider(cx, cy, cz, hx, hy, hz, rot)

    def minmax(self, x1, y1, z1, x2, y2, z2, mat, collide=False):
        self.box(
            (x1 + x2) * 0.5,
            (y1 + y2) * 0.5,
            (z1 + z2) * 0.5,
            abs(x2 - x1),
            abs(y2 - y1),
            abs(z2 - z1),
            mat,
            collide=collide,
        )

    def cyl(self, cx, cy, cz, r_top, r_bot, h, mat, segs=12, rot=(0.0, 0.0, 0.0), collide=False):
        pos, nrm, idx = self._bucket(mat)
        hy = h * 0.5
        rx, ry, rz = rot
        slope_y = (r_bot - r_top) / max(h, 1e-4)
        base = len(pos) // 3
        for i in range(segs):
            a0 = (i / segs) * math.tau
            a1 = ((i + 1) / segs) * math.tau
            for a in (a0, a1):
                ca, sa = math.cos(a), math.sin(a)
                nl = math.hypot(1.0, slope_y)
                nx, ny, nz = rot_xyz(ca / nl, slope_y / nl, sa / nl, rx, ry, rz)
                for yv, rr in ((-hy, r_bot), (hy, r_top)):
                    tx, ty, tz = rot_xyz(ca * rr, yv, sa * rr, rx, ry, rz)
                    pos.extend((cx + tx, cy + ty, cz + tz))
                    nrm.extend((nx, ny, nz))
            b = base + i * 4
            # 0:(a0,bot), 1:(a0,top), 2:(a1,bot), 3:(a1,top)
            # outward normal requires CCW winding looking from outside
            idx.extend((b, b + 1, b + 3, b, b + 3, b + 2))
        # top & bottom caps
        for is_top, yv, rr, ny_raw in ((True, hy, r_top, 1.0), (False, -hy, r_bot, -1.0)):
            if rr <= 0.002:
                continue
            c_idx = len(pos) // 3
            tx, ty, tz = rot_xyz(0, yv, 0, rx, ry, rz)
            nx, ny, nz = rot_xyz(0, ny_raw, 0, rx, ry, rz)
            pos.extend((cx + tx, cy + ty, cz + tz))
            nrm.extend((nx, ny, nz))
            ring_start = len(pos) // 3
            for i in range(segs):
                a = (i / segs) * math.tau
                vx, vy, vz = rot_xyz(math.cos(a) * rr, yv, math.sin(a) * rr, rx, ry, rz)
                pos.extend((cx + vx, cy + vy, cz + vz))
                nrm.extend((nx, ny, nz))
            for i in range(segs):
                i0 = ring_start + i
                i1 = ring_start + ((i + 1) % segs)
                if is_top:
                    idx.extend((c_idx, i1, i0))
                else:
                    idx.extend((c_idx, i0, i1))
        if collide:
            rm = max(r_top, r_bot) * 0.86
            self.add_collider(cx, cy, cz, rm, hy, rm, rot)

    def stairs(self, x, z, y, rise, run, steps, width, direction, mat="granite", solid=True):
        tread = run / steps
        riser = rise / steps
        ax = 1 if direction == "+x" else -1 if direction == "-x" else 0
        az = 1 if direction == "+z" else -1 if direction == "-z" else 0
        for i in range(steps):
            top = y + (i + 1) * riser
            bot = y if solid else top - riser - 0.12
            along = (i + 0.5) * tread
            cx = x + ax * along
            cz = z + az * along
            w = tread if ax != 0 else width
            d = tread if az != 0 else width
            self.box(cx, (top + bot) * 0.5, cz, w, top - bot, d, mat, collide=False)
            self.box(
                x + ax * (i * tread + 0.02),
                top - 0.012,
                z + az * (i * tread + 0.02),
                0.04 if ax != 0 else width,
                0.024,
                0.04 if az != 0 else width,
                "darkSteel",
            )
        # Seamless ramp collider + flat top-tread landing pad (zero bottom snag, zero top slide)
        angle = math.atan2(rise, run)
        length = math.hypot(rise, run)
        mid_along = (run - tread) * 0.5
        mid_y = y + rise * 0.5
        thick = 0.18
        off_along = math.sin(angle) * (thick * 0.5)
        off_y = -math.cos(angle) * (thick * 0.5)
        cx = x + ax * (mid_along + off_along)
        cz = z + az * (mid_along + off_along)
        rot = (0.0, 0.0, ax * angle) if ax != 0 else (-az * angle, 0.0, 0.0)
        hx = length * 0.5 if ax != 0 else width * 0.5
        hz = width * 0.5 if ax != 0 else length * 0.5
        self.add_collider(cx, mid_y + off_y, cz, hx, thick * 0.5, hz, rot)
        pad_len = tread * 0.65
        pad_along = run - pad_len * 0.5
        self.add_collider(
            x + ax * pad_along,
            y + rise - 0.08,
            z + az * pad_along,
            pad_len * 0.5 if ax != 0 else width * 0.5,
            0.08,
            width * 0.5 if ax != 0 else pad_len * 0.5,
        )

    def wall_with_portal(self, x1, z1, x2, z2, y, h, thick, mat, openings=(), collide=True):
        """Axis-aligned wall along X or Z with list of (center_offset_from_start, width, bottom_h, top_h, fill_mat_or_None)."""
        along_x = abs(z2 - z1) < 1e-5
        L = abs(x2 - x1) if along_x else abs(z2 - z1)
        sx = (1 if x2 >= x1 else -1) if along_x else 0
        sz = 0 if along_x else (1 if z2 >= z1 else -1)

        def seg(a, b, yb, yt, m, th=thick, col=collide):
            if b - a <= 0.01 or yt - yb <= 0.01:
                return
            mid = (a + b) * 0.5
            cx = x1 + sx * mid
            cz = z1 + sz * mid
            ln = b - a
            self.box(cx, (yb + yt) * 0.5, cz, ln if along_x else th, yt - yb, th if along_x else ln, m, collide=col)

        cur = 0.0
        for at, ow, ob, ot, fill in sorted(openings, key=lambda o: o[0]):
            a = max(0.0, at - ow * 0.5)
            b = min(L, at + ow * 0.5)
            seg(cur, a, y, y + h, mat)
            if ob > 0:
                seg(a, b, y, y + ob, mat)
            if ot < h:
                seg(a, b, y + ot, y + h, mat)
            if fill:
                seg(a, b, y + ob, y + ot, fill, th=0.06, col=collide)
            cur = b
        seg(cur, L, y, y + h, mat)

    def export_glb(self, filepath, name):
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        bin_chunks = bytearray()
        buffer_views = []
        accessors = []
        materials_gltf = []
        mat_index = {}
        primitives = []

        for mat_key, (pos, nrm, idx) in self.by_mat.items():
            if not idx:
                continue
            if mat_key not in mat_index:
                rgba, met, rough, emi = MATERIALS[mat_key]
                mat_def = {
                    "name": mat_key,
                    "pbrMetallicRoughness": {
                        "baseColorFactor": list(rgba),
                        "metallicFactor": met,
                        "roughnessFactor": rough,
                    },
                }
                if any(v > 0 for v in emi):
                    mat_def["emissiveFactor"] = list(emi)
                mat_index[mat_key] = len(materials_gltf)
                materials_gltf.append(mat_def)

            v_count = len(pos) // 3
            pos_bytes = struct.pack(f"<{len(pos)}f", *pos)
            nrm_bytes = struct.pack(f"<{len(nrm)}f", *nrm)
            idx_bytes = struct.pack(f"<{len(idx)}I", *idx)

            xs = pos[0::3]
            ys = pos[1::3]
            zs = pos[2::3]
            p_min = [min(xs), min(ys), min(zs)]
            p_max = [max(xs), max(ys), max(zs)]

            def add_view(data_bytes, target):
                while len(bin_chunks) % 4 != 0:
                    bin_chunks.append(0)
                offset = len(bin_chunks)
                bin_chunks.extend(data_bytes)
                bv_i = len(buffer_views)
                buffer_views.append({"buffer": 0, "byteOffset": offset, "byteLength": len(data_bytes), "target": target})
                return bv_i

            bv_pos = add_view(pos_bytes, 34962)
            bv_nrm = add_view(nrm_bytes, 34962)
            bv_idx = add_view(idx_bytes, 34963)

            acc_pos = len(accessors)
            accessors.append({
                "bufferView": bv_pos,
                "componentType": 5126,
                "count": v_count,
                "type": "VEC3",
                "min": p_min,
                "max": p_max,
            })
            acc_nrm = len(accessors)
            accessors.append({
                "bufferView": bv_nrm,
                "componentType": 5126,
                "count": v_count,
                "type": "VEC3",
            })
            acc_idx = len(accessors)
            accessors.append({
                "bufferView": bv_idx,
                "componentType": 5125,
                "count": len(idx),
                "type": "SCALAR",
            })

            primitives.append({
                "attributes": {"POSITION": acc_pos, "NORMAL": acc_nrm},
                "indices": acc_idx,
                "material": mat_index[mat_key],
            })

        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)

        gltf = {
            "asset": {"version": "2.0", "generator": "SRM-LIFE-2.0-Architectural-Compiler"},
            "scene": 0,
            "scenes": [{"name": name, "nodes": [0]}],
            "nodes": [{"name": name, "mesh": 0}],
            "meshes": [{"name": f"{name}_mesh", "primitives": primitives}],
            "materials": materials_gltf,
            "accessors": accessors,
            "bufferViews": buffer_views,
            "buffers": [{"byteLength": len(bin_chunks)}],
        }

        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4 != 0:
            json_bytes += b" "

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
        with open(filepath, "wb") as fp:
            fp.write(struct.pack("<III", 0x46546C67, 2, total_len))
            fp.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            fp.write(json_bytes)
            fp.write(struct.pack("<II", len(bin_chunks), 0x004E4942))
            fp.write(bin_chunks)
        return os.path.getsize(filepath)


# ==============================================================================
# INDIVIDUAL ARCHITECTURAL GENERATORS (Local Building Space, Origin = Centre)
# ==============================================================================

def build_main_arch_gate():
    """SRM Main Arch Gate — spans N-S across the East-West Main Avenue (road runs along X)."""
    b = MeshBuilder()
    # Road runs along X; gate spans along Z (-13 .. +13)
    for side in (-1, 1):
        z_inner = side * 8.2
        z_outer = side * 12.2
        # Main stepped monumental piers
        b.box(0, 4.4, z_inner, 2.4, 8.8, 2.2, "granite", collide=True)
        b.box(0, 4.5, z_inner, 2.0, 8.2, 2.5, "offwhite")
        b.box(0, 8.95, z_inner, 2.7, 0.35, 2.7, "crimson")
        # Outer pedestrian portal piers
        b.box(0, 3.3, z_outer, 1.9, 6.6, 1.7, "cream", collide=True)
        b.box(0, 6.75, z_outer, 2.2, 0.28, 2.0, "srmBlue")
        # Pedestrian wicket arch lintel
        b.box(0, 5.1, (z_inner + z_outer) * 0.5, 1.6, 0.85, 4.2, "offwhite", collide=True)
        b.box(0, 5.6, (z_inner + z_outer) * 0.5, 1.8, 0.22, 4.3, "crimson")
        # Architectural uplight sconces
        b.box(-1.25, 4.2, z_inner, 0.14, 0.65, 0.32, "glowWarm")
        b.box(1.25, 4.2, z_inner, 0.14, 0.65, 0.32, "glowWarm")

    # Central median island pier under the grand arch
    b.box(0, 0.35, 0, 5.5, 0.7, 1.5, "granite", collide=True)
    b.box(0, 4.2, 0, 1.7, 7.7, 1.1, "granite", collide=True)

    # Grand overarching stepped SRM arch beam spanning z = -9.4 .. +9.4
    b.box(0, 8.45, 0, 2.5, 1.75, 19.6, "srmBlue", collide=True)
    b.box(0, 9.55, 0, 2.9, 0.48, 20.6, "offwhite")
    b.box(0, 9.95, 0, 2.1, 0.35, 14.0, "crimson")
    b.box(0, 10.25, 0, 1.4, 0.28, 7.5, "gold")
    b.box(0, 7.48, 0, 2.65, 0.22, 18.8, "granite")

    # Raised open boom barriers on inbound & outbound carriageways
    for z_lane, tilt in ((-6.4, -0.78), (6.4, 0.78)):
        b.box(2.0, 0.58, z_lane, 0.42, 1.16, 0.42, "gold", collide=True)
        b.box(2.0, 2.25, z_lane - math.copysign(1.3, z_lane), 0.1, 0.12, 3.4, "offwhite", rot=(tilt, 0, 0))

    # Security Gatehouse Cabin on South-East flank (x = 4..8.5, z = 11.5..15.5)
    b.minmax(3.8, 0, 11.5, 8.6, 0.22, 15.8, "granite", collide=True)
    b.minmax(4.0, 0.22, 11.7, 8.4, 3.0, 15.6, "cream", collide=True)
    b.box(6.2, 1.7, 11.66, 2.8, 1.25, 0.08, "glassBlue")
    b.box(3.96, 1.7, 13.6, 0.08, 1.25, 2.2, "glassBlue")
    b.minmax(3.6, 3.0, 11.3, 8.8, 3.25, 16.0, "srmBlue")
    return b


def build_clock_tower():
    """SRM Clock Tower & Vendhar Square Roundabout Monument (17.5m tall)."""
    b = MeshBuilder()
    # Landscaped circular plinth & red-granite stepped base
    b.cyl(0, 0.22, 0, 7.8, 8.2, 0.44, "granite", segs=24, collide=True)
    b.cyl(0, 0.52, 0, 6.8, 6.8, 0.2, "turf", segs=24)
    b.cyl(0, 0.95, 0, 2.7, 3.1, 0.9, "redGranite", segs=12, collide=True)
    b.box(0, 1.65, 0, 3.4, 0.5, 3.4, "offwhite", collide=True)

    # Tall tapered fluted cream shaft with corner pilasters (y = 1.9 .. 12.6)
    b.box(0, 7.25, 0, 2.35, 10.7, 2.35, "cream", collide=True)
    for sx in (-1.18, 1.18):
        for sz in (-1.18, 1.18):
            b.box(sx, 7.25, sz, 0.34, 10.7, 0.34, "offwhite")
    for band_y in (4.5, 7.5, 10.5):
        b.box(0, band_y, 0, 2.78, 0.22, 2.78, "redGranite")

    # Clock chamber (y = 12.6 .. 14.9) with 4 navy-and-gold clock dials & hands
    b.box(0, 13.75, 0, 2.85, 2.3, 2.85, "offwhite", collide=True)
    for axis, sgn in (("z", 1), ("z", -1), ("x", 1), ("x", -1)):
        rot = (math.pi * 0.5, 0, 0) if axis == "z" else (0, 0, math.pi * 0.5)
        px = sgn * 1.45 if axis == "x" else 0
        pz = sgn * 1.45 if axis == "z" else 0
        b.cyl(px, 13.78, pz, 0.88, 0.88, 0.08, "gold", segs=18, rot=rot)
        b.cyl(px + (sgn * 0.03 if axis == "x" else 0), 13.78, pz + (sgn * 0.03 if axis == "z" else 0), 0.76, 0.76, 0.08, "srmBlue", segs=18, rot=rot)
        # Hour & minute hands
        if axis == "z":
            b.box(0, 14.02, pz + sgn * 0.08, 0.07, 0.52, 0.04, "gold")
            b.box(0.18, 13.78, pz + sgn * 0.08, 0.38, 0.07, 0.04, "glowWarm")
        else:
            b.box(px + sgn * 0.08, 14.02, 0, 0.04, 0.52, 0.07, "gold")
            b.box(px + sgn * 0.08, 13.78, 0.18, 0.04, 0.07, 0.38, "glowWarm")

    # Open belfry lantern & stepped pyramidal spire finial (14.9 .. 17.8m)
    b.box(0, 15.0, 0, 3.2, 0.25, 3.2, "redGranite")
    for sx in (-1.15, 1.15):
        for sz in (-1.15, 1.15):
            b.cyl(sx, 15.75, sz, 0.14, 0.16, 1.3, "offwhite", segs=8)
    b.cyl(0, 16.95, 0, 0.08, 2.15, 1.2, "srmBlue", segs=4, rot=(0, math.pi * 0.25, 0))
    b.cyl(0, 17.8, 0, 0.03, 0.08, 0.7, "gold", segs=8)
    return b


def build_university_building():
    """
    University Administrative Building (UB Block — G+15 = 16 storeys, 58m tall, 74m x 44m)
    + Integrated SRM Central Library in the East Podium Wing!
    Enterable from South Portico (z = +22) into:
      - Central Sweeping Atrium (x: -13..+11, z: -14..+21) with reception, elevators & skylight look-up
      - Central Library Wing (x: +11..+35, z: -18..+18) with RFID gates, book stacks, reading tables & digital PCs!
    """
    b = MeshBuilder()
    X1, X2 = -37.0, 37.0
    Z1, Z2 = -22.0, 22.0
    G_Y = 0.50
    ATRIUM_H = 7.6  # Double-height walkable ground + mezzanine podium (0.50 .. 8.10)

    # 1. Granite Podium Plinth + Grand South Entrance Steps & Wheelchair Ramps (z = +22 -> +25.4)
    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.minmax(X1 + 0.4, G_Y, Z1 + 0.4, X2 - 0.4, G_Y + 0.03, Z2 - 0.4, "tileFloor")
    b.stairs(0.0, Z2 + 3.0, 0.0, G_Y, 3.0, 4, 11.0, "-z", mat="granite")
    b.stairs(-9.5, Z2 + 4.2, 0.0, G_Y, 4.2, 8, 2.4, "-z", mat="concrete")

    # Monumental Double-Height South Entrance Portico Canopy (z = 22..27.5)
    for px in (-7.2, -2.6, 2.6, 7.2):
        b.cyl(px, 4.1, 26.2, 0.38, 0.44, 8.2, "offwhite", segs=14, collide=True)
    b.minmax(-9.5, 8.0, 21.8, 9.5, 8.65, 27.4, "offwhite", collide=True)
    b.minmax(-9.7, 8.65, 21.7, 9.7, 9.25, 27.6, "srmBlue")

    # 2. Ground + Mezzanine Podium Perimeter Walls (y = 0.50 .. 8.10)
    # South facade (z = 21.8): wide open central entrance portal at x = -4.2..+4.2 (offset 37 along 74m wall)
    b.wall_with_portal(
        X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, ATRIUM_H, 0.38, "cream",
        openings=[
            (11.0, 12.0, 1.1, 6.2, "glassBlue"),
            (25.0, 7.0, 1.1, 6.2, "glassBlue"),
            (37.0, 8.4, 0.0, 4.2, None),  # Walkable grand entrance!
            (49.0, 7.0, 1.1, 6.2, "glassBlue"),
            (63.0, 12.0, 1.1, 6.2, "glassBlue"),
        ],
    )
    # North, West, East podium walls with tall library & admin curtain windows
    b.wall_with_portal(
        X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, ATRIUM_H, 0.38, "cream",
        openings=[(12, 14, 1.1, 6.4, "glassBlue"), (37, 16, 1.1, 6.4, "glassBlue"), (62, 14, 1.1, 6.4, "glassBlue")],
    )
    b.wall_with_portal(
        X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, ATRIUM_H, 0.38, "cream",
        openings=[(11, 14, 1.1, 6.2, "glassBlue"), (33, 14, 1.1, 6.2, "glassBlue")],
    )
    b.wall_with_portal(
        X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, ATRIUM_H, 0.38, "cream",
        openings=[(11, 15, 1.1, 6.4, "glassBlue"), (33, 15, 1.1, 6.4, "glassBlue")],
    )

    # 3. Interior Ground Layout:
    # West Admin Wing partition at x = -13 (closed offices behind glazed counter wall)
    b.wall_with_portal(
        -13.0, Z1 + 0.4, -13.0, Z2 - 0.4, G_Y, ATRIUM_H, 0.28, "offwhite",
        openings=[(12, 9, 1.15, 3.6, "glassBlue"), (30, 9, 1.15, 3.6, "glassBlue")],
    )
    # East Central Library partition at x = +11 with wide open RFID Library Portal at z = 0..+8 (offset 26 from Z1=-22)
    b.wall_with_portal(
        11.0, Z1 + 0.4, 11.0, Z2 - 0.4, G_Y, ATRIUM_H, 0.28, "offwhite",
        openings=[
            (10.0, 10.0, 1.1, 5.5, "glassBlue"),
            (26.0, 6.8, 0.0, 3.6, None),  # Walkable portal into Central Library!
            (36.5, 7.0, 1.1, 5.5, "glassBlue"),
        ],
    )

    # Central Atrium columns, curved-style reception island, & verified North Elevator Bank (z = -17)
    for cx in (-9.0, 7.5):
        for cz in (-11.0, 0.0, 11.0):
            b.cyl(cx, G_Y + ATRIUM_H * 0.5, cz, 0.42, 0.45, ATRIUM_H, "offwhite", segs=12, collide=True)

    # Atrium Reception & Student Helpdesk Island (x = -1.5, z = 4.0)
    b.box(-1.5, G_Y + 0.56, 4.0, 5.4, 1.12, 1.6, "wood", collide=True)
    b.box(-1.5, G_Y + 1.15, 4.0, 5.7, 0.07, 1.85, "granite")
    # Verified Elevator Lobby (4 stainless-steel lift doors along north atrium wall z = -19.5)
    b.minmax(-11.0, G_Y, -21.5, 9.0, G_Y + 4.5, -19.2, "granite", collide=True)
    for ex in (-7.5, -3.2, 1.2, 5.5):
        b.box(ex, G_Y + 1.25, -19.16, 1.5, 2.5, 0.06, "steel")
        b.box(ex, G_Y + 2.72, -19.14, 0.55, 0.18, 0.05, "glowWarm")

    # 4. SRM Central Library Interior (East Wing: x = 11.5..36.2, z = -21..+21)
    # Automated RFID security gates at entrance (x = 13.0, z = 1.6..6.4)
    for gz in (1.9, 3.3, 4.7, 6.1):
        b.box(13.2, G_Y + 0.55, gz, 0.95, 1.1, 0.1, "acpSilver", collide=True)
        b.box(13.2, G_Y + 1.05, gz, 0.9, 0.08, 0.12, "glowScreen")
    # Library Circulation Desk
    b.box(16.8, G_Y + 0.54, 12.5, 4.2, 1.08, 1.1, "darkWood", collide=True)
    b.box(16.8, G_Y + 1.1, 12.5, 4.4, 0.06, 1.25, "granite")

    # 5 Rows of Double-Sided Tall Library Book Stacks (north library hall z = -18..-3)
    for sx in (16.5, 20.5, 24.5, 28.5, 32.5):
        for sz in (-15.0, -8.5):
            b.box(sx, G_Y + 1.25, sz, 0.78, 2.5, 4.6, "darkWood", collide=True)
            for shelf_y in (0.55, 1.05, 1.55, 2.05):
                b.box(sx, G_Y + shelf_y, sz, 0.84, 0.34, 4.35, "bookMulti")

    # Reading Hall Tables & Digital Resource Terminals (south library hall z = +7..+18)
    for tx in (23.0, 30.5):
        for tz in (9.5, 15.5):
            b.box(tx, G_Y + 0.76, tz, 4.4, 0.08, 1.5, "wood", collide=True)
            b.box(tx - 1.8, G_Y + 0.38, tz, 0.14, 0.74, 1.1, "darkSteel")
            b.box(tx + 1.8, G_Y + 0.38, tz, 0.14, 0.74, 1.1, "darkSteel")
            # Digital resource monitors on south-east table
            if tx > 28:
                for mx in (-1.2, 0.0, 1.2):
                    b.box(tx + mx, G_Y + 1.05, tz, 0.52, 0.34, 0.05, "darkSteel")
                    b.box(tx + mx, G_Y + 1.05, tz + 0.03, 0.46, 0.28, 0.02, "glowScreen")

    # Mezzanine Reading Balcony inside Library + Atrium Skylight Void up through Podium Ceiling
    b.minmax(X1, 8.10, Z1, -12.8, 8.45, Z2, "concrete", collide=True)
    b.minmax(10.8, 8.10, Z1, X2, 8.45, Z2, "concrete", collide=True)
    b.minmax(-12.8, 8.10, Z1, 10.8, 8.45, -14.0, "concrete", collide=True)
    b.minmax(-12.8, 8.10, 16.0, 10.8, 8.45, Z2, "concrete", collide=True)
    # Skylight atrium crown above podium
    b.minmax(-13.0, 22.0, -14.2, 11.0, 22.4, 16.2, "glassCyan")

    # 5. Upper G+15 High-Rise Massing (Floors 2..15 -> y = 8.45 .. 58.0m!)
    # True 14 upper floors above the 2-storey podium = Ground + 15 Floors (16 levels total)
    upper_y0 = 8.45
    fl_h = 3.45
    # West Wing Tower (x: -36..-12), East Wing Tower (x: +12..+36), & Central Spine Tower (x: -12..+12, z: -21..-4)
    b.minmax(-36.2, upper_y0, -20.5, -12.0, upper_y0 + 14 * fl_h, 20.5, "cream", collide=False)
    b.minmax(12.0, upper_y0, -20.5, 36.2, upper_y0 + 14 * fl_h, 20.5, "cream", collide=False)
    b.minmax(-12.5, upper_y0, -21.2, 12.5, upper_y0 + 14 * fl_h + 2.4, -2.5, "offwhite", collide=False)
    # Central multi-storey blue-teal structural glass curtain wall facing South & North
    b.box(0.0, upper_y0 + 7 * fl_h, -2.35, 18.0, 13.6 * fl_h, 0.35, "glassBlue")
    b.box(0.0, upper_y0 + 7 * fl_h, -21.3, 18.0, 13.6 * fl_h, 0.35, "glassBlue")

    # Horizontal ribbon windows + concrete chajja sunshade bands for all 14 upper storeys (visible Floor 2..15!)
    for f in range(14):
        fy = upper_y0 + f * fl_h
        # Sunshade slab band wrapping East & West wings
        b.minmax(-36.65, fy + 2.55, -20.9, -11.8, fy + 2.78, 20.9, "offwhite")
        b.minmax(11.8, fy + 2.55, -20.9, 36.65, fy + 2.78, 20.9, "offwhite")
        # Ribbon window glazing on South, North, East & West faces
        b.box(-24.1, fy + 1.65, 20.55, 21.5, 1.45, 0.14, "glassBlue")
        b.box(24.1, fy + 1.65, 20.55, 21.5, 1.45, 0.14, "glassBlue")
        b.box(-24.1, fy + 1.65, -20.55, 21.5, 1.45, 0.14, "glassBlue")
        b.box(24.1, fy + 1.65, -20.55, 21.5, 1.45, 0.14, "glassBlue")
        b.box(-36.25, fy + 1.65, 0.0, 0.14, 1.45, 37.0, "glassBlue")
        b.box(36.25, fy + 1.65, 0.0, 0.14, 1.45, 37.0, "glassBlue")

    # Vertical composite grey pilasters & SRM crown parapet at 58m
    for px in (-35.8, -24.0, -12.4, 12.4, 24.0, 35.8):
        b.box(px, upper_y0 + 7 * fl_h, 20.6, 0.95, 14 * fl_h, 0.45, "concrete")
        b.box(px, upper_y0 + 7 * fl_h, -20.6, 0.95, 14 * fl_h, 0.45, "concrete")

    top_y = upper_y0 + 14 * fl_h
    b.minmax(-36.8, top_y, -21.0, 36.8, top_y + 1.2, 21.0, "srmBlue")
    b.minmax(-13.5, top_y + 1.2, -21.5, 13.5, top_y + 3.6, -2.2, "srmBlue")
    b.box(0.0, top_y + 2.4, -2.05, 14.0, 1.2, 0.2, "gold")
    return b


def build_tech_park():
    """
    SRM Tech Park (Tech Park 1 — G+15 = 16 storeys, 59m tall, 68m x 46m).
    Distinct corporate ACP silver + deep cobalt curtain-wall high-rise with a
    soaring skylit CENTRAL ATRIUM, collaborative open sky-terraces across levels,
    and an ENTERABLE Ground-Floor Atrium + CSE/AI Computing Lab!
    """
    b = MeshBuilder()
    X1, X2 = -34.0, 34.0
    Z1, Z2 = -23.0, 23.0
    G_Y = 0.48
    POD_H = 6.8

    # Charcoal granite podium + South entrance steps & ramp (z = +23 -> +26)
    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "acpDark", collide=True)
    b.minmax(X1 + 0.35, G_Y, Z1 + 0.35, X2 - 0.35, G_Y + 0.03, Z2 - 0.35, "tileFloor")
    b.stairs(0.0, Z2 + 2.8, 0.0, G_Y, 2.8, 4, 10.0, "-z", mat="granite")

    # Cantilevered Triple-Height Steel & Glass Drop-off Canopy (z = 23..29)
    for cx in (-6.5, 6.5):
        b.cyl(cx, 5.2, 27.6, 0.28, 0.34, 10.4, "steel", segs=12, collide=True)
    b.minmax(-10.5, 10.2, 22.5, 10.5, 10.55, 29.2, "acpSilver", collide=True)
    b.minmax(-9.8, 10.55, 23.0, 9.8, 10.7, 28.6, "glassCyan")

    # Ground + Mezzanine Perimeter Walls (walkable portal at South x = -4.2..+4.2)
    b.wall_with_portal(
        X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, POD_H, 0.35, "acpSilver",
        openings=[
            (11.0, 14.0, 0.9, 5.6, "glassBlue"),
            (34.0, 8.4, 0.0, 4.2, None),  # Walkable Atrium Entrance!
            (57.0, 14.0, 0.9, 5.6, "glassBlue"),
        ],
    )
    b.wall_with_portal(
        X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, POD_H, 0.35, "acpSilver",
        openings=[(14, 18, 0.9, 5.6, "glassBlue"), (34, 12, 0.9, 5.6, "glassCyan"), (54, 18, 0.9, 5.6, "glassBlue")],
    )
    b.wall_with_portal(
        X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, POD_H, 0.35, "acpSilver",
        openings=[(12, 16, 0.9, 5.6, "glassBlue"), (34, 16, 0.9, 5.6, "glassBlue")],
    )
    b.wall_with_portal(
        X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, POD_H, 0.35, "acpSilver",
        openings=[(12, 16, 0.9, 5.6, "glassBlue"), (34, 16, 0.9, 5.6, "glassBlue")],
    )

    # Interior Central Atrium (x: -11..+11) + Enterable East CSE/AI Computing Lab (x: +11..+33)
    b.wall_with_portal(
        -11.0, Z1 + 0.4, -11.0, Z2 - 0.4, G_Y, POD_H, 0.26, "offwhite",
        openings=[(14, 12, 1.0, 4.5, "glassBlue"), (32, 12, 1.0, 4.5, "glassBlue")],
    )
    b.wall_with_portal(
        11.0, Z1 + 0.4, 11.0, Z2 - 0.4, G_Y, POD_H, 0.26, "offwhite",
        openings=[
            (12.0, 10.0, 1.0, 4.5, "glassBlue"),
            (27.0, 5.2, 0.0, 3.4, None),  # Open entrance into CSE/AI Lab!
            (37.0, 8.0, 1.0, 4.5, "glassBlue"),
        ],
    )

    # Atrium collaborative breakout pods, indoor planter island & North Lift Core
    b.cyl(0.0, G_Y + 0.32, 2.0, 2.6, 2.8, 0.64, "granite", segs=16, collide=True)
    b.cyl(0.0, G_Y + 0.66, 2.0, 2.1, 2.1, 0.08, "turf", segs=16)
    b.minmax(-8.5, G_Y, -22.2, 8.5, G_Y + 4.4, -19.6, "acpDark", collide=True)
    for lx in (-5.5, -1.8, 1.8, 5.5):
        b.box(lx, G_Y + 1.25, -19.55, 1.45, 2.5, 0.06, "steel")

    # CSE / AI Lab dual-monitor workstation rows (x = 15..30, z = -15..+14)
    for rx in (17.5, 23.5, 29.5):
        for rz in (-12.0, -4.0, 10.0):
            b.box(rx, G_Y + 0.76, rz, 1.3, 0.07, 4.8, "offwhite", collide=True)
            b.box(rx, G_Y + 0.38, rz - 2.0, 1.0, 0.74, 0.1, "darkSteel")
            b.box(rx, G_Y + 0.38, rz + 2.0, 1.0, 0.74, 0.1, "darkSteel")
            for mz in (-1.4, 0.0, 1.4):
                b.box(rx, G_Y + 1.08, rz + mz, 0.08, 0.36, 0.58, "acpDark")
                b.box(rx - 0.05, G_Y + 1.08, rz + mz, 0.02, 0.30, 0.52, "glowScreen")

    # Podium ceiling slabs flanking the open soaring Central Atrium void (-11..+11)
    b.minmax(X1, 7.28, Z1, -11.0, 7.65, Z2, "concrete", collide=True)
    b.minmax(11.0, 7.28, Z1, X2, 7.65, Z2, "concrete", collide=True)
    b.minmax(-11.0, 7.28, Z1, 11.0, 7.65, -16.0, "concrete", collide=True)

    # Upper G+15 Twin Corporate Slabs (Floors 2..15 -> y = 7.65 .. 59.0m) + Sky-Bridges & Open Collaborative Terraces!
    y0 = 7.65
    fh = 3.55
    for side in (-1, 1):
        wx1 = side * 11.0 if side > 0 else -33.6
        wx2 = 33.6 if side > 0 else -11.0
        b.minmax(wx1, y0, -22.2, wx2, y0 + 14 * fh, 22.2, "acpSilver")
        cx = (wx1 + wx2) * 0.5
        # Deep cobalt curtain-wall bays
        b.box(cx, y0 + 7 * fh, 22.28, 19.6, 13.6 * fh, 0.2, "glassBlue")
        b.box(cx, y0 + 7 * fh, -22.28, 19.6, 13.6 * fh, 0.2, "glassBlue")
        b.box(side * 33.68, y0 + 7 * fh, 0.0, 0.2, 13.6 * fh, 40.0, "glassBlue")

    # Horizontal ACP spandrels + vertical sun-louvre fins + staggered atrium collaborative sky-terraces!
    for f in range(14):
        fy = y0 + f * fh
        for side in (-1, 1):
            cx = side * 22.3
            b.box(cx, fy + 3.3, 0.0, 23.0, 0.36, 44.8, "offwhite")
        # Every 3rd floor features an open sky-bridge collaborative terrace across the central atrium!
        if f % 3 == 1:
            tz = -4.0 + (f % 2) * 6.0
            b.minmax(-11.2, fy, tz - 4.5, 11.2, fy + 0.45, tz + 4.5, "acpSilver")
            b.minmax(-11.0, fy + 0.45, tz + 4.3, 11.0, fy + 1.45, tz + 4.5, "glassCyan")
            b.minmax(-11.0, fy + 0.45, tz - 4.5, 11.0, fy + 1.45, tz - 4.3, "glassCyan")

    for vx in (-30.0, -24.0, -18.0, -12.0, 12.0, 18.0, 24.0, 30.0):
        b.box(vx, y0 + 7 * fh, 22.45, 0.38, 14 * fh, 0.55, "offwhite")
        b.box(vx, y0 + 7 * fh, -22.45, 0.38, 14 * fh, 0.55, "offwhite")

    # Skylit architectural steel roof crown bridging both G+15 towers
    top_y = y0 + 14 * fh
    b.minmax(-34.2, top_y, -22.6, 34.2, top_y + 1.4, -14.0, "acpDark")
    b.minmax(-34.2, top_y, -22.6, -10.8, top_y + 1.4, 22.6, "acpDark")
    b.minmax(10.8, top_y, -22.6, 34.2, top_y + 1.4, 22.6, "acpDark")
    for beam_z in (-10.0, -2.0, 6.0, 14.0, 21.0):
        b.box(0.0, top_y + 0.9, beam_z, 22.0, 0.55, 0.7, "steel")
    b.minmax(-10.8, top_y + 0.5, -14.0, 10.8, top_y + 0.7, 21.5, "glassCyan")
    return b


def build_tech_park_2():
    """SRM Tech Park 2 (Tech Tower 02 — G+15, 58.5m tall, 56m x 42m): unitized cyan glass + escalator podium."""
    b = MeshBuilder()
    W, D = 56.0, 42.0
    H = 57.5
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.5, D * 0.5, "acpDark", collide=True)
    # Main tower core collider (exterior landmark)
    b.minmax(-W * 0.5 + 0.4, 0.5, -D * 0.5 + 0.4, W * 0.5 - 0.4, H, D * 0.5 - 0.4, "acpDark", collide=True)
    # Sleek cyan-blue unitized curtain wall wrap
    b.box(0.0, 30.5, D * 0.5 - 0.2, W - 2.4, H - 5.0, 0.3, "glassCyan")
    b.box(0.0, 30.5, -D * 0.5 + 0.2, W - 2.4, H - 5.0, 0.3, "glassCyan")
    b.box(-W * 0.5 + 0.2, 30.5, 0.0, 0.3, H - 5.0, D - 2.4, "glassCyan")
    b.box(W * 0.5 - 0.2, 30.5, 0.0, 0.3, H - 5.0, D - 2.4, "glassCyan")

    # Crisp white ACP exoskeleton grid & diagonal accent fins
    for f in range(16):
        fy = 0.5 + f * 3.55
        b.minmax(-W * 0.5 - 0.12, fy, -D * 0.5 - 0.12, W * 0.5 + 0.12, fy + 0.32, D * 0.5 + 0.12, "offwhite")
    for xm in (-27.8, -18.5, -9.2, 0.0, 9.2, 18.5, 27.8):
        b.box(xm, H * 0.5, D * 0.5 + 0.05, 0.75, H, 0.55, "offwhite")
        b.box(xm, H * 0.5, -D * 0.5 - 0.05, 0.75, H, 0.55, "offwhite")

    # Glazed South Entrance Canopy with visible diagonal escalator motif behind glass
    b.stairs(0.0, D * 0.5 + 2.5, 0.0, 0.5, 2.5, 3, 9.0, "-z", mat="granite")
    b.minmax(-9.0, 5.2, D * 0.5 - 0.2, 9.0, 5.65, D * 0.5 + 4.8, "offwhite", collide=True)
    b.box(-2.2, 3.0, D * 0.5 + 0.05, 1.2, 0.4, 5.8, "steel", rot=(0.45, 0, 0))
    b.box(2.2, 3.0, D * 0.5 + 0.05, 1.2, 0.4, 5.8, "steel", rot=(-0.45, 0, 0))

    # SRM Blue Crown Fascia
    b.minmax(-W * 0.5 - 0.3, H, -D * 0.5 - 0.3, W * 0.5 + 0.3, H + 2.1, D * 0.5 + 0.3, "srmBlue")
    b.box(0.0, H + 1.05, D * 0.5 + 0.36, 16.0, 0.9, 0.15, "gold")
    return b


def build_tp_ganesan_auditorium():
    """
    Dr. T. P. Ganesan Auditorium (G+2, 64m wide x 56m deep, ~3,000+ seats).
    Features:
      - Monumental 8-pillar West/Front Colonnade Portico (facing -X)
      - Enterable Grand Foyer Lobby with acoustic wood panelling & double auditorium doors
      - Signature Twin Sweeping Exterior Crowd Ramps on North & South flanks (climbable!)
      - Mini Auditorium I & II entrances nested directly underneath the ramps!
      - Stepped clear-span auditorium roof rising toward the rear stage fly-tower.
    """
    b = MeshBuilder()
    G_Y = 0.65
    # Main auditorium plinth (x: -22..+26, z: -22..+22)
    b.minmax(-22.0, 0.0, -22.0, 26.0, G_Y, 22.0, "granite", collide=True)
    b.minmax(-21.6, G_Y, -21.6, -12.5, G_Y + 0.03, 21.6, "tileFloor")

    # Grand West Entrance Steps (x = -26.2 -> -22.0, width 18m)
    b.stairs(-26.2, 0.0, 0.0, G_Y, 4.2, 5, 18.0, "+x", mat="granite")

    # Monumental 8-Column Front Portico Colonnade (x = -21.2, height 12.5m)
    for cz in (-17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5):
        b.cyl(-21.0, G_Y + 6.0, cz, 0.52, 0.60, 12.0, "offwhite", segs=14, collide=True)

    # Grand Portico Pediment & Overhanging Roof Cornice
    b.minmax(-23.2, G_Y + 12.0, -22.8, -12.0, G_Y + 13.4, 22.8, "cream", collide=True)
    b.minmax(-23.5, G_Y + 13.4, -23.1, -11.8, G_Y + 14.1, 23.1, "terracotta")

    # Walkable Grand Foyer Lobby (x: -21.. -12.5, z: -18..+18)
    # Recessed glazed foyer wall at x = -18.5 with wide open center entry doors (z = -3.5..+3.5)
    b.wall_with_portal(
        -18.5, -21.6, -18.5, 21.6, G_Y, 9.0, 0.32, "cream",
        openings=[
            (9.0, 10.0, 0.9, 7.2, "glassBlue"),
            (21.6, 7.2, 0.0, 3.8, None),  # Open Foyer Entrance!
            (34.2, 10.0, 0.9, 7.2, "glassBlue"),
        ],
    )
    # Acoustic wood-panelled Main Hall Divider Wall at x = -12.2 (with grand ceremonial doors & red carpet runner)
    b.minmax(-12.4, G_Y, -21.8, 25.8, 15.8, 21.8, "sand", collide=True)
    for dz in (-8.0, 0.0, 8.0):
        b.box(-12.45, G_Y + 1.6, dz, 0.16, 3.2, 3.2, "darkWood")
        b.box(-12.55, G_Y + 3.5, dz, 0.22, 0.38, 3.4, "gold")
    b.minmax(-18.4, G_Y + 0.035, -2.2, -12.4, G_Y + 0.05, 2.2, "crimson")

    # Stepped Long-Span Acoustic Roof + Rear Stage Fly-Tower (x = +14..+26, rising to 20.5m)
    b.minmax(-12.6, 15.8, -22.4, 14.0, 17.4, 22.4, "cream")
    b.minmax(-12.8, 17.4, -22.6, 14.2, 17.9, 22.6, "terracotta")
    b.minmax(14.0, 15.8, -19.0, 26.0, 20.2, 19.0, "cream")
    b.minmax(13.8, 20.2, -19.3, 26.3, 20.7, 19.3, "srmBlue")
    # Side structural acoustic pilasters
    for px in (-8.0, -1.0, 6.0, 13.0, 20.0):
        b.box(px, 8.2, 22.0, 1.1, 15.2, 0.55, "offwhite")
        b.box(px, 8.2, -22.0, 1.1, 15.2, 0.55, "offwhite")

    # SIGNATURE TWIN SWEEPING EXTERIOR CROWD RAMPS (z = -28..-22.5 and z = +22.5..+28)
    # With Mini Hall I & Mini Hall II nested directly underneath the upper ramp structure!
    for side, hall_name in ((-1, "I"), (1, "II")):
        rz = side * 25.4
        # Climbable monumental ramp rising from x = -20 (y = 0) to x = +4 (y = 5.2m upper balcony terrace)
        b.stairs(-20.0, rz, 0.0, 5.2, 24.0, 24, 4.6, "+x", mat="concrete", solid=True)
        # Ramp parapet balustrades
        b.box(-8.0, 3.2, rz + side * 2.35, 24.2, 1.1, 0.25, "offwhite", rot=(0, 0, math.atan2(5.2, 24.0)))
        # Upper Balcony Landing + Mini Auditorium Sub-Ramp Enclosure (x = +4..+18)
        b.minmax(4.0, 0.0, rz - 2.4, 18.0, 5.2, rz + 2.4, "cream", collide=True)
        b.minmax(4.0, 5.2, rz - 2.5, 18.2, 6.2, rz + 2.5, "terracotta", collide=True)
        # Mini Hall I / II entrance doors & glazed vestibule nested under the high ramp!
        b.box(11.0, 1.35, rz + side * 2.44, 2.8, 2.5, 0.12, "darkWood")
        b.box(11.0, 3.1, rz + side * 2.46, 4.2, 0.55, 0.12, "srmBlue")
    return b


def build_crc_academic_block():
    """
    CRC Main Academic Block (G+8 = 9 storeys, 33.5m tall, 52m x 34m).
    Enterable Ground Floor Verandah + Smart Lecture Hall CRC-101 + Climbable U-Staircase to 1st Floor!
    """
    b = MeshBuilder()
    X1, X2 = -26.0, 26.0
    Z1, Z2 = -17.0, 17.0
    G_Y = 0.45
    F1_Y = 4.25

    # Plinth & North Entrance Steps (facing North -Z toward Main Campus Avenue)
    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.stairs(0.0, Z1 - 2.4, 0.0, G_Y, 2.4, 3, 7.0, "+z", mat="granite")
    b.minmax(-5.0, 4.1, Z1 - 3.2, 5.0, 4.55, Z1 + 0.2, "offwhite", collide=True)
    b.minmax(-5.2, 4.55, Z1 - 3.3, 5.2, 4.95, Z1 + 0.2, "srmBlue")
    b.cyl(-4.2, 2.05, Z1 - 2.6, 0.26, 0.30, 4.1, "offwhite", collide=True)
    b.cyl(4.2, 2.05, Z1 - 2.6, 0.26, 0.30, 4.1, "offwhite", collide=True)

    # North Open Verandah Colonnade (z = Z1..-12.5)
    for cx in range(-24, 25, 6):
        b.box(cx, 4.25, Z1 + 0.3, 0.55, 7.6, 0.55, "offwhite", collide=True)
    b.minmax(X1, G_Y, Z1, -4.5, G_Y + 1.0, Z1 + 0.32, "ochre", collide=True)
    b.minmax(4.5, G_Y, Z1, X2, G_Y + 1.0, Z1 + 0.32, "ochre", collide=True)

    # Verandah-to-Lobby Wall at z = -12.5 (open central lobby arch x = -4..+4 -> offset 26)
    b.wall_with_portal(
        X1, -12.5, X2, -12.5, G_Y, 3.6, 0.28, "cream",
        openings=[
            (8.0, 6.0, 1.0, 2.5, "glassBlue"),
            (17.0, 4.0, 1.0, 2.5, "glassBlue"),
            (26.0, 6.6, 0.0, 3.1, None),  # Open Lobby Arch!
            (35.0, 4.0, 1.0, 2.5, "glassBlue"),
            (44.0, 6.0, 1.0, 2.5, "glassBlue"),
        ],
    )
    # Exterior Ground Walls (South, East, West)
    b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, 3.6, 0.32, "sand",
                       openings=[(10, 8, 1.0, 2.6, "glassBlue"), (26, 8, 1.0, 2.6, "glassBlue"), (42, 8, 1.0, 2.6, "glassBlue")])
    b.wall_with_portal(X1 + 0.2, -12.5, X1 + 0.2, Z2, G_Y, 3.6, 0.32, "sand",
                       openings=[(8, 6, 1.0, 2.6, "glassBlue"), (21, 6, 1.0, 2.6, "glassBlue")])
    b.wall_with_portal(X2 - 0.2, -12.5, X2 - 0.2, Z2, G_Y, 3.6, 0.32, "sand",
                       openings=[(8, 6, 1.0, 2.6, "glassBlue"), (21, 6, 1.0, 2.6, "glassBlue")])

    # Smart Lecture Hall CRC-101 in West Wing (x: -25.5..-5.0, z: -12.3..+6.0)
    # Partition wall at x = -5.0 with doorway opening at z = -8.5..-7.3 (offset 4.6 from z=-12.5)
    b.wall_with_portal(
        -5.0, -12.5, -5.0, 6.0, G_Y, 3.6, 0.25, "offwhite",
        openings=[
            (4.6, 1.35, 0.0, 2.3, None),  # Walkable doorway (paired with InteractiveDoor in scene!)
            (11.0, 5.0, 1.1, 2.5, "glassBlue"),
        ],
    )
    b.wall_with_portal(X1 + 0.3, 6.0, -5.0, 6.0, G_Y, 3.6, 0.25, "offwhite", [])

    # Lecture Hall CRC-101 Desks, Podium & Green Chalkboard (against west wall x = -25.4)
    b.minmax(-25.6, G_Y, -7.5, -23.6, G_Y + 0.22, 2.5, "granite", collide=True)
    b.box(-24.2, G_Y + 0.8, 1.2, 0.7, 1.15, 0.7, "darkWood", collide=True)
    b.box(-25.55, G_Y + 1.85, -2.5, 0.1, 1.55, 6.2, "greenboard")
    for dx in (-19.5, -15.0, -10.5):
        for dz in (-8.5, -3.0, 2.5):
            b.box(dx - 0.35, G_Y + 0.75, dz, 0.55, 0.06, 3.2, "wood", collide=True)
            b.box(dx + 0.28, G_Y + 0.45, dz, 0.38, 0.06, 3.2, "wood", collide=True)

    # East Lobby Partition & Climbable U-Staircase to 1st Floor (z = +5..+15, x = -4..+4)
    b.wall_with_portal(6.0, -12.5, 6.0, Z2 - 0.3, G_Y, 3.6, 0.25, "offwhite",
                       openings=[(8, 6, 1.1, 2.5, "glassBlue"), (20, 6, 1.1, 2.5, "glassBlue")])
    # Stairwell in South-Central Bay (x: -4.2..+4.2, z: 4.0..14.5)
    b.stairs(-2.1, 4.2, G_Y, 1.9, 5.7, 12, 2.6, "+z", mat="granite", solid=False)
    b.minmax(-4.2, 2.15, 9.9, 4.2, 2.35, 14.2, "granite", collide=True)
    b.stairs(2.1, 9.9, 2.35, 1.9, 5.7, 12, 2.6, "-z", mat="granite", solid=False)

    # First Floor Slab (y = 4.05..4.25) with Stairwell Cutout (x: -4.2..+4.2, z: 4.2..14.2)
    b.minmax(X1, 4.05, Z1, X2, F1_Y, 4.2, "concrete", collide=True)
    b.minmax(X1, 4.05, 4.2, -4.2, F1_Y, Z2, "concrete", collide=True)
    b.minmax(4.2, 4.05, 4.2, X2, F1_Y, Z2, "concrete", collide=True)
    b.minmax(-4.2, 4.05, 14.2, 4.2, F1_Y, Z2, "concrete", collide=True)
    # 1st Floor North Verandah Balcony Parapet (overlooking campus!)
    b.minmax(X1, F1_Y, Z1, X2, F1_Y + 1.0, Z1 + 0.32, "ochre", collide=True)
    b.wall_with_portal(X1, -12.5, X2, -12.5, F1_Y, 3.6, 0.28, "cream",
                       openings=[(10, 8, 1.0, 2.5, "glassBlue"), (26, 7.0, 0.0, 3.1, None), (42, 8, 1.0, 2.5, "glassBlue")])
    b.minmax(X1 + 0.2, F1_Y, 15.8, X2 - 0.2, F1_Y + 3.6, Z2 - 0.2, "sand", collide=True)
    b.minmax(X1 + 0.2, F1_Y, -12.5, X1 + 0.5, F1_Y + 3.6, Z2, "sand", collide=True)
    b.minmax(X2 - 0.5, F1_Y, -12.5, X2 - 0.2, F1_Y + 3.6, Z2, "sand", collide=True)

    # Upper Storeys Floors 2..8 (G+8 = 9 total floors -> y = 7.85 .. 33.0m) with chajja sunshades!
    y2 = 7.85
    b.minmax(X1, y2, Z1, X2, 33.0, Z2, "sand", collide=True)
    for f in range(7):
        fy = y2 + f * 3.55
        b.minmax(X1 - 0.45, fy + 2.5, Z1 - 0.45, X2 + 0.45, fy + 2.7, Z2 + 0.45, "terracotta")
        b.box(0.0, fy + 1.6, Z1 - 0.06, 46.0, 1.35, 0.14, "glassBlue")
        b.box(0.0, fy + 1.6, Z2 + 0.06, 46.0, 1.35, 0.14, "glassBlue")
        b.box(X1 - 0.06, fy + 1.6, 0.0, 0.14, 1.35, 28.0, "glassBlue")
        b.box(X2 + 0.06, fy + 1.6, 0.0, 0.14, 1.35, 28.0, "glassBlue")
    b.minmax(X1 - 0.3, 33.0, Z1 - 0.3, X2 + 0.3, 34.1, Z2 + 0.3, "srmBlue")
    return b


def build_fet_engineering():
    """Faculty of Engineering & Technology Stepped L-Wing Cluster (G+6 Hi-Tech + G+3 ESB)."""
    b = MeshBuilder()
    # G+6 Hi-Tech Main Wing (-28..+10, -16..+16, h = 25.8m)
    b.minmax(-28.0, 0.0, -16.0, 10.0, 0.5, 16.0, "granite", collide=True)
    b.minmax(-27.6, 0.5, -15.6, 9.6, 25.8, 15.6, "cream", collide=True)
    for f in range(7):
        fy = 0.5 + f * 3.6
        b.minmax(-28.0, fy + 2.4, -16.0, 10.0, fy + 2.65, 16.0, "medBlue")
        b.box(-9.0, fy + 1.5, -15.66, 33.0, 1.3, 0.12, "glassBlue")
        b.box(-9.0, fy + 1.5, 15.66, 33.0, 1.3, 0.12, "glassBlue")
    # G+3 ESB / Mechanical Wing (+10..+29, -16..+12, h = 15.0m)
    b.minmax(10.0, 0.0, -16.0, 29.0, 0.5, 12.0, "granite", collide=True)
    b.minmax(9.6, 0.5, -15.6, 28.6, 15.0, 11.6, "offwhite", collide=True)
    for f in range(4):
        fy = 0.5 + f * 3.6
        b.minmax(9.6, fy + 2.4, -16.0, 29.0, fy + 2.6, 12.0, "terracotta")
        b.box(19.0, fy + 1.5, -15.66, 16.0, 1.3, 0.12, "glassBlue")
    # Entrance canopy & communications mast
    b.stairs(-9.0, -18.4, 0.0, 0.5, 2.4, 3, 6.0, "+z", mat="granite")
    b.minmax(-13.5, 4.0, -19.2, -4.5, 4.4, -15.6, "srmBlue", collide=True)
    b.cyl(-4.0, 29.0, 0.0, 0.12, 0.35, 6.4, "steel", segs=8)
    return b


def build_architecture_block():
    """School of Architecture & Interior Design (SAID — G+3, 40m x 28m): brick, concrete cantilevers & skylights."""
    b = MeshBuilder()
    b.minmax(-20.0, 0.0, -14.0, 20.0, 0.45, 14.0, "concrete", collide=True)
    # Lower 2 studio levels
    b.minmax(-19.5, 0.45, -13.5, 14.0, 8.2, 13.5, "brick", collide=True)
    # Cantilevered dramatic upper concrete design studio box projecting East & South!
    b.minmax(-14.0, 8.2, -13.5, 21.5, 15.8, 15.2, "concrete", collide=True)
    b.cyl(17.5, 4.3, 11.5, 0.38, 0.42, 7.8, "concrete", collide=True)
    b.cyl(17.5, 4.3, -10.5, 0.38, 0.42, 7.8, "concrete", collide=True)
    # Tall north-light studio glazing & brise-soleil vertical fins
    b.box(3.5, 12.0, 15.26, 30.0, 5.2, 0.15, "glassCyan")
    b.box(-3.0, 4.3, 13.56, 26.0, 4.8, 0.15, "glassBlue")
    for fx in range(-11, 20, 3):
        b.box(fx, 12.0, 15.55, 0.22, 5.6, 0.65, "offwhite")
    # Sawtooth north-light studio roof skylights
    for sx in (-8.0, 0.0, 8.0, 16.0):
        b.box(sx, 16.6, 0.0, 6.2, 1.8, 22.0, "offwhite", rot=(0, 0, 0.24))
        b.box(sx + 2.9, 16.6, 0.0, 0.2, 1.6, 21.5, "glassCyan")
    return b


def build_bioengineering_block():
    """School of Bioengineering Block (G+6 = 7 storeys, 46m x 30m): crisp off-white & bio-teal vertical louvres."""
    b = MeshBuilder()
    W, D, H = 46.0, 30.0, 26.0
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.5, D * 0.5, "granite", collide=True)
    b.minmax(-W * 0.5 + 0.3, 0.5, -D * 0.5 + 0.3, W * 0.5 - 0.3, H, D * 0.5 - 0.3, "offwhite", collide=True)
    for f in range(7):
        fy = 0.5 + f * 3.6
        b.minmax(-W * 0.5, fy + 2.55, -D * 0.5, W * 0.5, fy + 2.78, D * 0.5, "bioTeal")
        b.box(0.0, fy + 1.55, D * 0.5 - 0.25, W - 5.0, 1.4, 0.14, "glassCyan")
        b.box(0.0, fy + 1.55, -D * 0.5 + 0.25, W - 5.0, 1.4, 0.14, "glassCyan")
        b.box(-W * 0.5 + 0.25, fy + 1.55, 0.0, 0.14, 1.4, D - 5.0, "glassCyan")
    # Vertical bio-teal sun-breaker fins on West entrance facade
    for vz in range(-11, 12, 3):
        b.box(-W * 0.5 - 0.1, H * 0.5, vz, 0.55, H - 1.5, 0.22, "bioTeal")
    b.stairs(-W * 0.5 - 2.4, 0.0, 0.0, 0.5, 2.4, 3, 6.4, "+x", mat="granite")
    b.minmax(-W * 0.5 - 3.6, 4.2, -4.5, -W * 0.5 + 0.2, 4.6, 4.5, "bioTeal", collide=True)
    # Rooftop fume-hood exhaust stacks
    for ex in (-10.0, 0.0, 10.0):
        b.cyl(ex, H + 1.4, -4.0, 0.45, 0.5, 2.8, "acpSilver", segs=10)
    return b


def build_dental_college():
    """SRM Kattankulathur Dental College & Hospital (G+4, 52m x 32m): clinical white, medical blue & red cross."""
    b = MeshBuilder()
    W, D, H = 52.0, 32.0, 19.0
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.45, D * 0.5, "granite", collide=True)
    b.minmax(-W * 0.5 + 0.3, 0.45, -D * 0.5 + 0.3, W * 0.5 - 0.3, H, D * 0.5 - 0.3, "offwhite", collide=True)
    for f in range(5):
        fy = 0.45 + f * 3.65
        b.minmax(-W * 0.5, fy + 2.6, -D * 0.5, W * 0.5, fy + 2.85, D * 0.5, "medBlue")
        b.box(0.0, fy + 1.6, D * 0.5 - 0.25, W - 6.0, 1.35, 0.14, "glassBlue")
        b.box(0.0, fy + 1.6, -D * 0.5 + 0.25, W - 6.0, 1.35, 0.14, "glassBlue")
    # Ambulance / patient drive-through portico on South facade (+Z)
    b.stairs(0.0, D * 0.5 + 2.4, 0.0, 0.45, 2.4, 3, 7.0, "-z", mat="granite")
    b.minmax(-6.5, 4.3, D * 0.5 - 0.2, 6.5, 4.85, D * 0.5 + 5.2, "offwhite", collide=True)
    b.cyl(-5.6, 2.15, D * 0.5 + 4.4, 0.30, 0.34, 4.3, "offwhite", collide=True)
    b.cyl(5.6, 2.15, D * 0.5 + 4.4, 0.30, 0.34, 4.3, "offwhite", collide=True)
    # Prominent Medical / Dental Cross Emblem on Central Parapet Tower
    b.minmax(-5.5, H, D * 0.5 - 3.5, 5.5, H + 3.6, D * 0.5, "offwhite")
    b.box(0.0, H + 1.8, D * 0.5 + 0.12, 2.2, 0.68, 0.18, "crimson")
    b.box(0.0, H + 1.8, D * 0.5 + 0.12, 0.68, 2.2, 0.18, "crimson")
    return b


def build_java_green():
    """
    Java Green Food Court (32m x 26m) — Enterable open-air tropical pavilion with
    signature pitched forest-green roofs, 4 multi-cuisine counters, and shaded student tables!
    """
    b = MeshBuilder()
    X1, X2 = -16.0, 16.0
    Z1, Z2 = -13.0, 13.0
    FY = 0.28

    b.minmax(X1, 0.0, Z1, X2, FY, Z2, "granite", collide=True)
    b.minmax(X1 + 0.2, FY, Z1 + 0.2, X2 - 0.2, FY + 0.03, Z2 - 0.2, "redTile")
    # Steps on South (+Z), West (-X) & East (+X) approaches
    b.stairs(0.0, Z2 + 1.5, 0.0, FY, 1.5, 2, 8.0, "-z", mat="granite")
    b.stairs(X1 - 1.5, 0.0, 0.0, FY, 1.5, 2, 7.0, "+x", mat="granite")
    b.stairs(X2 + 1.5, 0.0, 0.0, FY, 1.5, 2, 7.0, "-x", mat="granite")

    # Steel pavilion columns
    for cx in (-15.2, -5.2, 5.2, 15.2):
        for cz in (-12.2, 0.0, 12.2):
            if abs(cx) < 10 and abs(cz) < 6:
                continue
            b.cyl(cx, FY + 2.2, cz, 0.16, 0.18, 4.4, "darkSteel", segs=10, collide=True)

    # Signature Multi-Bay Pitched Forest-Green Canopy Roofs (twin gable bays for clerestory airflow)
    for ridge_z in (-6.2, 6.2):
        b.box(0.0, FY + 4.85, ridge_z - 3.3, 34.0, 0.14, 7.2, "javaGreen", rot=(0.20, 0, 0))
        b.box(0.0, FY + 4.85, ridge_z + 3.3, 34.0, 0.14, 7.2, "javaGreen", rot=(-0.20, 0, 0))
        b.box(0.0, FY + 5.62, ridge_z, 34.2, 0.18, 0.7, "offwhite")

    # North Service Backdrop & 4 Food Stall Counters along z = -12.5..-8.8
    b.minmax(X1 + 0.3, FY, Z1 + 0.2, X2 - 0.3, FY + 4.2, -10.8, "cream", collide=True)
    stall_colors = ["terracotta", "javaGreen", "ochre", "srmBlue"]
    for idx_s, sx in enumerate((-11.2, -3.7, 3.7, 11.2)):
        b.box(sx, FY + 0.55, -8.8, 5.8, 1.1, 1.0, stall_colors[idx_s], collide=True)
        b.box(sx, FY + 1.13, -8.8, 6.0, 0.07, 1.18, "granite")
        b.box(sx, FY + 3.1, -10.68, 5.6, 0.85, 0.12, stall_colors[idx_s])

    # Open-air dining tables across the central & southern pavilion floor
    for tx in (-10.0, -3.4, 3.4, 10.0):
        for tz in (-2.5, 4.0, 9.2):
            b.box(tx, FY + 0.76, tz, 2.4, 0.07, 1.0, "wood", collide=True)
            b.cyl(tx - 0.85, FY + 0.38, tz, 0.06, 0.06, 0.74, "darkSteel")
            b.cyl(tx + 0.85, FY + 0.38, tz, 0.06, 0.06, 0.74, "darkSteel")
            b.box(tx, FY + 0.45, tz - 0.82, 2.1, 0.05, 0.34, "javaGreen", collide=True)
            if not (abs(tx) < 4.0 and tz > 8.0):  # leave front center tables open for InteractiveBench seating
                b.box(tx, FY + 0.45, tz + 0.82, 2.1, 0.05, 0.34, "javaGreen", collide=True)
    return b


def build_hostel_towers():
    """Student Hostel Towers (Paari & Kaari / Nelson Mandela — Twin G+9 = 10-level residential blocks)."""
    b = MeshBuilder()
    H = 34.2  # G + 9 floors
    for side, col in ((-1, "ochre"), (1, "sand")):
        cx = side * 21.0
        b.minmax(cx - 15.0, 0.0, -18.0, cx + 15.0, 0.45, 18.0, "granite", collide=True)
        b.minmax(cx - 14.6, 0.45, -17.6, cx + 14.6, H, 17.6, "cream", collide=True)
        # 10 floors of recessed residential balcony grids & white railings
        for f in range(10):
            fy = 0.45 + f * 3.35
            b.minmax(cx - 15.0, fy + 0.95, -18.0, cx + 15.0, fy + 1.1, 18.0, "offwhite")
            b.minmax(cx - 14.8, fy, -17.8, cx + 14.8, fy + 0.95, -17.5, col)
            b.minmax(cx - 14.8, fy, 17.5, cx + 14.8, fy + 0.95, 17.8, col)
            b.box(cx, fy + 1.75, -17.65, 26.0, 1.15, 0.12, "glassDark")
            b.box(cx, fy + 1.75, 17.65, 26.0, 1.15, 0.12, "glassDark")
        # Rooftop solar water heaters & twin water tanks
        b.cyl(cx - 4.0, H + 1.2, 0.0, 1.8, 1.8, 2.2, "offwhite", segs=12)
        b.cyl(cx + 4.0, H + 1.2, 0.0, 1.8, 1.8, 2.2, "offwhite", segs=12)

    # Shared Central Hostel Warden Archway & Mess Pavilion between the twin G+9 towers
    b.minmax(-6.0, 0.0, -10.0, 6.0, 4.5, 6.0, "cream", collide=True)
    b.minmax(-6.4, 4.5, -10.4, 6.4, 5.0, 6.4, "terracotta")
    return b


def build_sports_arena():
    """SRM Main Sports Ground Spectator Pavilion, Track Apron, Goalposts & Floodlight Masts."""
    b = MeshBuilder()
    # West Spectator Bleacher Stand (-42..-34, -22..+22)
    for tier in range(5):
        b.minmax(-42.0 + tier * 1.1, 0.0, -20.0, -36.5, 0.55 * (tier + 1), 20.0, "concrete", collide=True)
    # Cantilevered White Spectator Canopy
    for pz in (-16.0, -5.5, 5.5, 16.0):
        b.cyl(-41.5, 3.8, pz, 0.22, 0.26, 7.6, "steel", segs=10, collide=True)
    b.box(-38.2, 7.4, 0.0, 8.8, 0.22, 42.0, "offwhite", rot=(0, 0, 0.12))

    # Regulation Football Goalposts at North (z = -28) and South (z = +28) ends of pitch (x = +4)
    gx = 4.0
    for gz in (-27.5, 27.5):
        b.cyl(gx - 3.66, 1.22, gz, 0.07, 0.07, 2.44, "offwhite", collide=True)
        b.cyl(gx + 3.66, 1.22, gz, 0.07, 0.07, 2.44, "offwhite", collide=True)
        b.cyl(gx, 2.44, gz, 0.07, 0.07, 7.4, "offwhite", rot=(0, 0, math.pi * 0.5))

    # 4 Stadium Floodlight Masts
    for fx in (-33.0, 41.0):
        for fz in (-29.0, 29.0):
            b.cyl(fx, 9.5, fz, 0.18, 0.32, 19.0, "steel", segs=8, collide=True)
            b.box(fx, 19.2, fz, 2.4, 1.2, 0.35, "acpDark")
            b.box(fx, 19.2, fz + (-0.2 if fz > 0 else 0.2), 2.1, 0.95, 0.1, "glowWarm")
    return b


ALL_ASSETS = [
    ("main-arch-gate", build_main_arch_gate),
    ("clock-tower", build_clock_tower),
    ("university-building", build_university_building),
    ("tech-park", build_tech_park),
    ("tech-park-2", build_tech_park_2),
    ("tp-ganesan-auditorium", build_tp_ganesan_auditorium),
    ("main-academic-crc", build_crc_academic_block),
    ("fet-engineering", build_fet_engineering),
    ("architecture-block", build_architecture_block),
    ("bioengineering-block", build_bioengineering_block),
    ("dental-college", build_dental_college),
    ("java-green", build_java_green),
    ("hostel-towers", build_hostel_towers),
    ("sports-arena", build_sports_arena),
]


def main():
    os.makedirs(OUT_GLB_DIR, exist_ok=True)
    collider_map = {}
    total_bytes = 0
    for asset_id, fn in ALL_ASSETS:
        builder = fn()
        out_file = os.path.join(OUT_GLB_DIR, f"{asset_id}.glb")
        sz = builder.export_glb(out_file, asset_id)
        total_bytes += sz
        collider_map[asset_id] = builder.colliders
        print(f"Exported {asset_id:24s}.glb | {sz/1024:6.1f} KB | {len(builder.colliders):3d} analytical colliders")

    ts_lines = [
        "// AUTO-GENERATED by scripts/generate_campus_glbs.py — DO NOT EDIT MANUALLY",
        "export interface BuildingLocalCollider {",
        "  /** center [x, y, z] in building local coordinates */",
        "  p: [number, number, number];",
        "  /** half-extents [hx, hy, hz] */",
        "  h: [number, number, number];",
        "  /** optional Euler XYZ rotation [rx, ry, rz] */",
        "  r?: [number, number, number];",
        "}",
        "",
        f"export const BUILDING_COLLIDERS: Record<string, BuildingLocalCollider[]> = {json.dumps(collider_map, separators=(',', ':'))};",
        "",
    ]
    with open(OUT_TS_PATH, "w", encoding="utf-8") as fp:
        fp.write("\n".join(ts_lines))
    print(f"Total GLB suite size: {total_bytes/1024:.1f} KB across {len(ALL_ASSETS)} models.")


if __name__ == "__main__":
    main()
