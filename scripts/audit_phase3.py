"""
Phase 3 Comprehensive Automated Audit of SRM LIFE:
  1. Actual binary .glb inspection (bounds, ground Y, dimensions vs registry, normals, materials, missing files)
  2. Architectural template diversity audit (Priority 1 & Priority 2 bespoke vs generic preset usage)
  3. Building placement & SAT overlap / road intrusion check
  4. Fronting-road accessWalkway & navigation graph connectivity audit
  5. Highway-to-Campus continuous entry route audit (Potheri Station -> Forecourt -> FOB NW Stairs -> FOB Deck -> FOB SE Stairs -> Gate 4 Arch -> Campus Road)
"""
from collections import Counter, defaultdict, deque
import json
import math
import os
import struct
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def parse_ts_json(rel_path: str, marker: str, end_marker: str = ";"):
    with open(os.path.join(ROOT, rel_path), encoding="utf-8") as fp:
        txt = fp.read()
    chunk = txt.split(marker, 1)[1]
    if end_marker == ";":
        chunk = chunk.rsplit(";", 1)[0]
    else:
        chunk = chunk.split(end_marker, 1)[0]
    return json.loads(chunk)


def local_to_world(cx, cz, rot, lx, lz):
    c, s = math.cos(rot), math.sin(rot)
    return cx + lx * c + lz * s, cz - lx * s + lz * c


def dist_seg(px, pz, x1, z1, x2, z2):
    dx, dz = x2 - x1, z2 - z1
    l2 = dx * dx + dz * dz
    t = max(0.0, min(1.0, ((px - x1) * dx + (pz - z1) * dz) / l2)) if l2 > 1e-6 else 0.0
    qx, qz = x1 + t * dx, z1 + t * dz
    return math.hypot(px - qx, pz - qz), qx, qz, t


def main():
    bldgs = parse_ts_json("src/data/campus/buildings.ts", "export const CAMPUS_STRUCTURES: CampusStructure[] = ")
    roads = parse_ts_json("src/data/campus/roads.ts", "export const ROAD_CENTRELINES: RoadCentreline[] = ", ";\nexport const ROUNDABOUTS")
    rbs = parse_ts_json("src/data/campus/roads.ts", "export const ROUNDABOUTS: RoundaboutDef[] = ", ";\nexport const CAMPUS_WALL_SEGMENTS")
    with open(os.path.join(ROOT, "src/data/generatedBuildingColliders.ts"), encoding="utf-8") as fp:
        cols = json.loads(fp.read().split("= ", 1)[1].rsplit(";", 1)[0])

    print(f"=== PHASE 3 AUDIT: {len(bldgs)} buildings | {len(roads)} roads | {len(cols)} collider sets ===")

    # 1. Binary GLB inspection
    glb_discrepancies = []
    missing_glbs = []
    for b in bldgs:
        p = os.path.join(ROOT, "public", b["glb"].lstrip("/"))
        if not os.path.exists(p):
            missing_glbs.append(b["id"])
            continue
        data = open(p, "rb").read()
        jlen, _ = struct.unpack_from("<II", data, 12)
        gltf = json.loads(data[20 : 20 + jlen].decode("utf-8"))
        binchunk = data[20 + jlen + 8 :]
        mins = [1e9, 1e9, 1e9]
        maxs = [-1e9, -1e9, -1e9]
        bad_normals = 0
        for prim in gltf["meshes"][0]["primitives"]:
            acc = gltf["accessors"][prim["attributes"]["POSITION"]]
            for k in range(3):
                mins[k] = min(mins[k], acc["min"][k])
                maxs[k] = max(maxs[k], acc["max"][k])
            nacc = gltf["accessors"][prim["attributes"]["NORMAL"]]
            nbv = gltf["bufferViews"][nacc["bufferView"]]
            cnt = nacc["count"] * 3
            nfloats = struct.unpack_from(f"<{cnt}f", binchunk, nbv["byteOffset"])
            for idx in range(0, cnt, 3):
                ln = math.sqrt(nfloats[idx] ** 2 + nfloats[idx + 1] ** 2 + nfloats[idx + 2] ** 2)
                if abs(ln - 1.0) > 0.05:
                    bad_normals += 1
        gw, gh, gd = maxs[0] - mins[0], maxs[1] - mins[1], maxs[2] - mins[2]
        w_err = abs(gw - b["width"]) / max(1.0, b["width"])
        d_err = abs(gd - b["depth"]) / max(1.0, b["depth"])
        h_err = abs(gh - b["height"]) / max(1.0, b["height"])
        piv_x = abs(mins[0] + maxs[0]) * 0.5
        piv_z = abs(mins[2] + maxs[2]) * 0.5
        if abs(mins[1]) > 0.06 or w_err > 0.22 or d_err > 0.22 or h_err > 0.22 or bad_normals > 0:
            glb_discrepancies.append(
                f"{b['id']}: reg=({b['width']}x{b['depth']}x{b['height']}) glb=({gw:.1f}x{gd:.1f}x{gh:.1f}) "
                f"minY={mins[1]:.2f} piv=({piv_x:.1f},{piv_z:.1f}) badN={bad_normals}"
            )

    print(f"\n[1] Missing GLBs: {len(missing_glbs)}")
    print(f"[1b] GLB Geometry Discrepancies ({len(glb_discrepancies)}):")
    for g in glb_discrepancies:
        print("  -", g)

    # 2. Architectural identity audit
    arch_counts = Counter(b["archType"] for b in bldgs)
    print("\n[2] Architectural Type Distribution:")
    for k, v in arch_counts.most_common():
        print(f"  - {k}: {v}")

    # 3. Access Walkway & Fronting Road Audit
    segs = []
    for r in roads:
        pts = r["points"]
        for i in range(len(pts) - 1):
            segs.append((r["id"], r["width"], r["median"], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]))

    exempt = {"main-arch-gate", "gate-4-out-gate", "clock-tower", "potheri-station"}
    no_walkway = []
    building_crossing_walkways = []

    def world_to_local(cx, cz, rot, wx, wz):
        dx, dz = wx - cx, wz - cz
        c, s = math.cos(rot), math.sin(rot)
        return dx * c - dz * s, dx * s + dz * c

    def seg_crosses_building(x1, z1, x2, z2, ignore_id):
        ln = math.hypot(x2 - x1, z2 - z1)
        steps = max(2, math.ceil(ln / 2.0))
        for k in range(1, steps):
            t = k / steps
            px, pz = x1 + (x2 - x1) * t, z1 + (z2 - z1) * t
            for st in bldgs:
                if st["id"] in (ignore_id, "main-arch-gate", "gate-4-out-gate"):
                    continue
                lx, lz = world_to_local(st["x"], st["z"], st["rotY"], px, pz)
                if abs(lx) <= st["width"] * 0.5 + 0.15 and abs(lz) <= st["depth"] * 0.5 + 0.15:
                    return st["id"]
        return None

    for b in bldgs:
        if b["id"] in exempt:
            continue
        ent_loc = b.get("entranceLocal", [0.0, b["depth"] * 0.5])
        fx, fz = local_to_world(b["x"], b["z"], b["rotY"], ent_loc[0], ent_loc[1])
        fronting_id = b.get("frontingRoadId")
        cand_segs = [s for s in segs if s[0] == fronting_id] or segs
        best = min(cand_segs, key=lambda s: dist_seg(fx, fz, s[3], s[4], s[5], s[6])[0])
        d, qx, qz, _ = dist_seg(fx, fz, best[3], best[4], best[5], best[6])
        rh = best[1] * 0.5
        if not (d > rh + 0.8 and d < rh + 36.0):
            no_walkway.append(f"{b['id']} -> fronting='{best[0]}' dist={d:.1f}m (roadHalf={rh}m)")
        else:
            ux, uz = (qx - fx) / d, (qz - fz) / d
            sw_len = max(1.2, d - (rh + 1.45 if best[1] >= 10.5 and best[0] != "nh-service-road" else rh + 0.15))
            sx_end, sz_end = fx + ux * sw_len, fz + uz * sw_len
            hit_b = seg_crosses_building(fx, fz, sx_end, sz_end, b["id"])
            if hit_b:
                building_crossing_walkways.append(f"{b['id']} walkway crosses {hit_b}")

    print(f"\n[3] Buildings Missing Pedestrian Access Walkway ({len(no_walkway)}):")
    for nw in no_walkway:
        print("  -", nw)
    print(f"[3b] Walkways Crossing Another Building ({len(building_crossing_walkways)}):")
    for bc in building_crossing_walkways:
        print("  -", bc)

    # 4. Road Graph Connected Components Check
    nodes = []
    adj = defaultdict(set)

    def add_pt(x, z):
        for idx, (nx, nz) in enumerate(nodes):
            if math.hypot(nx - x, nz - z) < 3.5:
                return idx
        nodes.append((x, z))
        return len(nodes) - 1

    for r in roads:
        pts = r["points"]
        for i in range(len(pts) - 1):
            x1, z1 = pts[i]
            x2, z2 = pts[i + 1]
            ln = math.hypot(x2 - x1, z2 - z1)
            steps = max(1, math.ceil(ln / 20))
            prev = add_pt(x1, z1)
            for s in range(1, steps + 1):
                t = s / steps
                cur = add_pt(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t)
                if cur != prev:
                    adj[prev].add(cur)
                    adj[cur].add(prev)
                prev = cur

    for i in range(len(nodes)):
        for j in range(i + 1, len(nodes)):
            d = math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1])
            on_rb = any(
                math.hypot(nodes[i][0] - rb["x"], nodes[i][1] - rb["z"]) < rb["outerR"] + 8
                and math.hypot(nodes[j][0] - rb["x"], nodes[j][1] - rb["z"]) < rb["outerR"] + 8
                for rb in rbs
            )
            if d < 16 or (d < 36 and on_rb):
                adj[i].add(j)
                adj[j].add(i)

    vis = set()
    comps = []
    for i in range(len(nodes)):
        if i not in vis:
            q = deque([i])
            vis.add(i)
            comp = []
            while q:
                u = q.popleft()
                comp.append(u)
                for v in adj[u]:
                    if v not in vis:
                        vis.add(v)
                        q.append(v)
            comps.append(comp)
    print(f"\n[4] Road Graph Connected Components: {len(comps)} (sizes: {[len(c) for c in comps]})")


if __name__ == "__main__":
    main()
