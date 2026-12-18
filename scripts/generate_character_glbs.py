"""
Offline glTF 2.0 Rigged Humanoid & Skeletal Animation Compiler (`student-male.glb`, `student-female.glb`).

Creates genuine skinned glTF 2.0 binary (.glb) characters with:
- 17-joint humanoid skeleton (`Hips`, `Spine`, `Chest`, `Neck`, `Head`,
  `LeftShoulder`, `LeftForeArm`, `LeftHand`, `RightShoulder`, `RightForeArm`, `RightHand`,
  `LeftUpLeg`, `LeftLeg`, `LeftFoot`, `RightUpLeg`, `RightLeg`, `RightFoot`)
- Smooth capsule/lathe humanoid limb & torso submeshes skinned via `JOINTS_0` + `WEIGHTS_0`
  and named PBR material slots (`MatSkin`, `MatTop`, `MatSleeve`, `MatBottomUpper`,
  `MatBottomLower`, `MatFootBase`) so clothing styles (e.g., shorts vs jeans, t-shirt vs hoodie,
  sandals vs sneakers) and colours update cleanly on the skinned mesh!
- 12 embedded skeletal glTF `animations`:
  `Idle`, `Walking`, `Running`, `Sprinting`, `Jumping`, `Falling`, `Landing`,
  `Turning`, `Sitting`, `StandingUp`, `Talking`, `Waving`.
"""
import json
import math
import os
import struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "models", "characters")


def quat_from_euler_xyz(rx, ry, rz):
    cx, sx = math.cos(rx * 0.5), math.sin(rx * 0.5)
    cy, sy = math.cos(ry * 0.5), math.sin(ry * 0.5)
    cz, sz = math.cos(rz * 0.5), math.sin(rz * 0.5)
    # XYZ intrinsic / Three.js Euler('XYZ')
    return [
        round(sx * cy * cz + cx * sy * sz, 6),
        round(cx * sy * cz - sx * cy * sz, 6),
        round(cx * cy * sz + sx * sy * cz, 6),
        round(cx * cy * cz - sx * sy * sz, 6),
    ]


def mat4_inv_translation(tx, ty, tz):
    # Column-major 4x4 inverse bind matrix for pure translation world bind pose
    return [
        1.0, 0.0, 0.0, 0.0,
        0.0, 1.0, 0.0, 0.0,
        0.0, 0.0, 1.0, 0.0,
        -tx, -ty, -tz, 1.0,
    ]


def make_capsule_part(cx, cy, cz, rx, rz_rad, length, seg_u=14, seg_v=8):
    """Generates smooth rounded limb/torso segment in world bind space around (cx, cy, cz)."""
    pos = []
    nrm = []
    idx = []
    half_cyl = max(0.0, length * 0.5 - max(rx, rz_rad) * 0.55)
    rings = []
    # bottom hemisphere -> cylinder -> top hemisphere
    for iv in range(seg_v + 1):
        frac = iv / seg_v
        ang = -math.pi * 0.5 + frac * math.pi  # -pi/2 .. +pi/2
        ring_r = math.cos(ang)
        if ang < 0:
            y = cy - half_cyl + math.sin(ang) * max(rx, rz_rad) * 0.75
        else:
            y = cy + half_cyl + math.sin(ang) * max(rx, rz_rad) * 0.75
        ny = math.sin(ang)
        rings.append((y, ring_r, ny))

    for y, rr, ny in rings:
        for iu in range(seg_u):
            a = (iu / seg_u) * math.tau
            ca, sa = math.cos(a), math.sin(a)
            pos.extend((cx + ca * rx * rr, y, cz + sa * rz_rad * rr))
            nx = ca * math.cos(math.asin(max(-1.0, min(1.0, ny))))
            nz = sa * math.cos(math.asin(max(-1.0, min(1.0, ny))))
            nl = max(1e-5, math.sqrt(nx * nx + ny * ny + nz * nz))
            nrm.extend((nx / nl, ny / nl, nz / nl))

    for iv in range(seg_v):
        for iu in range(seg_u):
            iu_next = (iu + 1) % seg_u
            a = iv * seg_u + iu
            b = iv * seg_u + iu_next
            c = (iv + 1) * seg_u + iu_next
            d = (iv + 1) * seg_u + iu
            # outward CCW winding: a=(iv,iu), d=(iv+1,iu), c=(iv+1,iu+1), b=(iv,iu+1)
            idx.extend((a, b, c, a, c, d))
    return pos, nrm, idx


def make_torso_lathe(hip_y, torso_h, profile, depth_ratio, seg_u=18):
    """Smooth contoured torso mesh in world bind space."""
    pos, nrm, idx = [], [], []
    n_rings = len(profile)
    for ir, (rad, h_frac) in enumerate(profile):
        y = hip_y + h_frac * torso_h
        # approximate vertical slope for normal
        r_prev, h_prev = profile[max(0, ir - 1)]
        r_next, h_next = profile[min(n_rings - 1, ir + 1)]
        dy = max(1e-4, (h_next - h_prev) * torso_h)
        dr = r_next - r_prev
        for iu in range(seg_u):
            a = (iu / seg_u) * math.tau
            ca, sa = math.cos(a), math.sin(a)
            pos.extend((ca * rad, y, sa * rad * depth_ratio))
            nx, ny, nz = ca, -dr / dy, sa / max(0.3, depth_ratio)
            nl = math.sqrt(nx * nx + ny * ny + nz * nz)
            nrm.extend((nx / nl, ny / nl, nz / nl))
    for ir in range(n_rings - 1):
        for iu in range(seg_u):
            inext = (iu + 1) % seg_u
            a = ir * seg_u + iu
            b = ir * seg_u + inext
            c = (ir + 1) * seg_u + inext
            d = (ir + 1) * seg_u + iu
            idx.extend((a, b, c, a, c, d))
    return pos, nrm, idx


def build_character_glb(gender, out_path):
    is_f = gender == "female"
    hip_y = 0.90 if is_f else 0.95
    thigh_l = 0.43 if is_f else 0.45
    shin_l = 0.39 if is_f else 0.42
    spine_l = 0.22 if is_f else 0.24
    chest_l = 0.27 if is_f else 0.29
    neck_l = 0.08
    head_r = 0.103 if is_f else 0.109
    sh_x = 0.178 if is_f else 0.206
    hip_x = 0.096 if is_f else 0.098
    uarm_l = 0.265 if is_f else 0.285
    farm_l = 0.24 if is_f else 0.26

    # 17 Skeleton Joints: (name, parent_joint_idx, local_translation)
    # Character faces -Z in local space (matching our PlayerController!)
    # Left side of character (facing -Z) is -X; Right side is +X!
    joints_spec = [
        ("Hips",          -1, (0.0, hip_y, 0.0)),                           # 0
        ("Spine",          0, (0.0, 0.04, 0.0)),                            # 1
        ("Chest",          1, (0.0, spine_l, 0.0)),                         # 2
        ("Neck",           2, (0.0, chest_l, 0.0)),                         # 3
        ("Head",           3, (0.0, neck_l, 0.0)),                          # 4
        ("LeftShoulder",   2, (-sh_x, chest_l * 0.82, 0.0)),                # 5
        ("LeftForeArm",    5, (0.0, -uarm_l, 0.0)),                         # 6
        ("LeftHand",       6, (0.0, -farm_l, 0.0)),                         # 7
        ("RightShoulder",  2, (sh_x, chest_l * 0.82, 0.0)),                 # 8
        ("RightForeArm",   8, (0.0, -uarm_l, 0.0)),                         # 9
        ("RightHand",      9, (0.0, -farm_l, 0.0)),                         # 10
        ("LeftUpLeg",      0, (-hip_x, -0.02, 0.0)),                        # 11
        ("LeftLeg",       11, (0.0, -thigh_l, 0.0)),                        # 12
        ("LeftFoot",      12, (0.0, -shin_l, 0.0)),                         # 13
        ("RightUpLeg",     0, (hip_x, -0.02, 0.0)),                         # 14
        ("RightLeg",      14, (0.0, -thigh_l, 0.0)),                        # 15
        ("RightFoot",     15, (0.0, -shin_l, 0.0)),                         # 16
    ]

    # Compute world bind positions of all 17 joints
    world_pos = []
    for name, parent, loc in joints_spec:
        if parent < 0:
            world_pos.append(loc)
        else:
            px, py, pz = world_pos[parent]
            world_pos.append((px + loc[0], py + loc[1], pz + loc[2]))

    j_idx = {spec[0]: i for i, spec in enumerate(joints_spec)}

    # Named PBR Material Slots (recoloured & toggled dynamically by Character Studio!)
    mat_slots = [
        ("MatSkin",        [0.78, 0.55, 0.37, 1.0], 0.02, 0.62),
        ("MatTop",         [0.18, 0.29, 0.48, 1.0], 0.02, 0.88),
        ("MatSleeveUpper", [0.18, 0.29, 0.48, 1.0], 0.02, 0.88),
        ("MatSleeveLower", [0.78, 0.55, 0.37, 1.0], 0.02, 0.62),
        ("MatBottomUpper", [0.14, 0.18, 0.28, 1.0], 0.02, 0.86),
        ("MatBottomLower", [0.14, 0.18, 0.28, 1.0], 0.02, 0.86),
    ]
    mat_slot_idx = {m[0]: i for i, m in enumerate(mat_slots)}

    # Submesh primitives bucketed by material slot:
    # slot -> [pos, nrm, joints4, weights4, idx]
    buckets = {m[0]: [[], [], [], [], []] for m in mat_slots}

    def add_skinned_part(slot, p_n_i, j_primary, j_secondary=None, y_blend_range=None):
        pos, nrm, idx = p_n_i
        b_pos, b_nrm, b_j, b_w, b_idx = buckets[slot]
        base = len(b_pos) // 3
        b_pos.extend(pos)
        b_nrm.extend(nrm)
        v_count = len(pos) // 3
        for vi in range(v_count):
            vy = pos[vi * 3 + 1]
            if j_secondary is not None and y_blend_range is not None:
                y0, y1 = y_blend_range
                t = max(0.0, min(1.0, (vy - y0) / max(1e-4, y1 - y0)))
                b_j.extend((j_primary, j_secondary, 0, 0))
                b_w.extend((1.0 - t, t, 0.0, 0.0))
            else:
                b_j.extend((j_primary, 0, 0, 0))
                b_w.extend((1.0, 0.0, 0.0, 0.0))
        b_idx.extend(base + k for k in idx)

    # 1. Contoured Torso (blended smoothly across Hips -> Spine -> Chest)
    torso_h = spine_l + chest_l + 0.04
    torso_prof = (
        [(0.02, 0.0), (0.165, 0.05), (0.17, 0.16), (0.132, 0.42), (0.156, 0.68), (0.162, 0.84), (0.145, 0.94), (0.068, 1.0)]
        if is_f else
        [(0.02, 0.0), (0.164, 0.05), (0.168, 0.16), (0.154, 0.38), (0.178, 0.66), (0.194, 0.84), (0.168, 0.95), (0.074, 1.0)]
    )
    add_skinned_part(
        "MatTop",
        make_torso_lathe(hip_y + 0.01, torso_h, torso_prof, 0.64),
        j_idx["Spine"],
        j_idx["Chest"],
        (hip_y + 0.10, hip_y + spine_l + 0.12),
    )

    # Pelvis
    add_skinned_part(
        "MatBottomUpper",
        make_capsule_part(0.0, hip_y - 0.01, 0.0, hip_x + 0.078, 0.108, 0.18),
        j_idx["Hips"],
    )

    # Neck & Anatomically Sculpted Head + Jaw + Nose + Ears
    nx, ny, nz = world_pos[j_idx["Neck"]]
    hx, hy, hz = world_pos[j_idx["Head"]]
    add_skinned_part("MatSkin", make_capsule_part(nx, ny + neck_l * 0.45, nz, head_r * 0.43, head_r * 0.43, neck_l + 0.05), j_idx["Neck"])
    # Cranium
    add_skinned_part("MatSkin", make_capsule_part(hx, hy + head_r * 0.88, hz, head_r * 0.91, head_r * 0.98, head_r * 2.08, seg_u=22, seg_v=12), j_idx["Head"])
    # Sculpted lower jawline & chin
    jaw_w = head_r * (0.64 if is_f else 0.72)
    add_skinned_part("MatSkin", make_capsule_part(hx, hy + head_r * 0.42, hz - head_r * 0.16, jaw_w, head_r * 0.72, head_r * 0.92, seg_u=16, seg_v=8), j_idx["Head"])
    # Nose bridge & tip
    add_skinned_part("MatSkin", make_capsule_part(hx, hy + head_r * 0.74, hz - head_r * 0.96, 0.015, 0.022, 0.048, seg_u=10, seg_v=6), j_idx["Head"])
    # Left & Right Ears
    for sgn in (-1, 1):
        add_skinned_part("MatSkin", make_capsule_part(hx + sgn * head_r * 0.91, hy + head_r * 0.80, hz + 0.005, 0.014, 0.023, 0.052, seg_u=10, seg_v=6), j_idx["Head"])

    # Arms, Forearms & Sculpted Hands (with palm + thumb silhouette)
    arm_r = 0.043 if is_f else 0.051
    farm_r = 0.036 if is_f else 0.043
    for side, pre in ((-1, "Left"), (1, "Right")):
        sx, sy, sz = world_pos[j_idx[f"{pre}Shoulder"]]
        ex, ey, ez = world_pos[j_idx[f"{pre}ForeArm"]]
        wx, wy, wz = world_pos[j_idx[f"{pre}Hand"]]
        add_skinned_part("MatSleeveUpper", make_capsule_part(sx, sy - uarm_l * 0.48, sz, arm_r * 1.12, arm_r * 1.12, uarm_l + 0.03), j_idx[f"{pre}Shoulder"])
        add_skinned_part("MatSleeveLower", make_capsule_part(ex, ey - farm_l * 0.48, ez, farm_r, farm_r, farm_l + 0.02), j_idx[f"{pre}ForeArm"])
        # Palm + fingers block + thumb
        add_skinned_part("MatSkin", make_capsule_part(wx, wy - 0.05, wz - 0.004, 0.034, 0.022, 0.105, seg_u=12, seg_v=6), j_idx[f"{pre}Hand"])
        add_skinned_part("MatSkin", make_capsule_part(wx - side * 0.026, wy - 0.035, wz - 0.022, 0.013, 0.014, 0.045, seg_u=8, seg_v=5), j_idx[f"{pre}Hand"])

    # Thighs (`MatBottomUpper`), Shins (`MatBottomLower`) & Feet (`MatSkin` base, covered by modular shoes/sandals)
    th_r = 0.076 if is_f else 0.080
    sh_r = 0.053 if is_f else 0.059
    for pre in ("Left", "Right"):
        ux, uy, uz = world_pos[j_idx[f"{pre}UpLeg"]]
        kx, ky, kz = world_pos[j_idx[f"{pre}Leg"]]
        fx, fy, fz = world_pos[j_idx[f"{pre}Foot"]]
        add_skinned_part("MatBottomUpper", make_capsule_part(ux, uy - thigh_l * 0.5, uz, th_r, th_r * 1.05, thigh_l + 0.04), j_idx[f"{pre}UpLeg"])
        add_skinned_part("MatBottomLower", make_capsule_part(kx, ky - shin_l * 0.5, kz, sh_r, sh_r * 1.04, shin_l + 0.03), j_idx[f"{pre}Leg"])
        add_skinned_part("MatSkin", make_capsule_part(fx, fy - 0.035, fz - 0.042, 0.042, 0.095, 0.06, seg_u=10, seg_v=6), j_idx[f"{pre}Foot"])

    # ==========================================================================
    # 12 EMBEDDED SKELETAL ANIMATION CLIPS (Seamless Looping & State Clips)
    # ==========================================================================
    def build_cycle(duration, n_samples, pose_fn):
        times = [round((i / (n_samples - 1)) * duration, 5) for i in range(n_samples)]
        rot_tracks = {j_name: [] for j_name, _, _ in joints_spec}
        hips_trans = []
        for i, t in enumerate(times):
            phase = (i / (n_samples - 1)) * math.tau
            dy, eulers = pose_fn(phase, t / max(duration, 1e-4))
            hips_trans.extend((0.0, round(hip_y + dy, 5), 0.0))
            for j_name, _, _ in joints_spec:
                rx, ry, rz = eulers.get(j_name, (0.0, 0.0, 0.0))
                rot_tracks[j_name].extend(quat_from_euler_xyz(rx, ry, rz))
        return times, hips_trans, rot_tracks

    def idle_pose(ph, _u):
        b = math.sin(ph)
        s = math.sin(ph * 0.5)
        return (0.005 * b, {
            "Hips": (0.0, 0.025 * s, 0.0),
            "Spine": (0.015 * b, -0.02 * s, 0.0),
            "Chest": (0.015 * b, 0.0, 0.0),
            "Head": (0.02 * math.cos(ph), 0.04 * s, 0.0),
            "LeftShoulder": (0.03 + 0.02 * b, 0.0, 0.08),
            "RightShoulder": (0.03 - 0.02 * b, 0.0, -0.08),
            "LeftForeArm": (0.16, 0.0, 0.0),
            "RightForeArm": (0.18, 0.0, 0.0),
            "LeftUpLeg": (0.02, 0.0, -0.015),
            "RightUpLeg": (-0.02, 0.0, 0.015),
            "LeftLeg": (-0.04, 0.0, 0.0),
            "RightLeg": (-0.05, 0.0, 0.0),
        })

    def loco_pose(leg_amp, knee_amp, arm_amp, elbow_base, lean, bob):
        def fn(ph, _u):
            s = math.sin(ph)
            c = math.cos(ph)
            lt = s * leg_amp + (0.12 if lean < -0.12 else 0.0)
            rt = -s * leg_amp + (0.12 if lean < -0.12 else 0.0)
            lk = -(max(0.0, c) * knee_amp + 0.08)
            rk = -(max(0.0, -c) * knee_amp + 0.08)
            return (-bob * (0.5 + 0.5 * math.cos(ph * 2.0)), {
                "Hips": (0.0, s * 0.09, s * 0.025),
                "Spine": (lean * 0.55, -s * 0.08, 0.0),
                "Chest": (lean * 0.45, -s * 0.09, 0.0),
                "Head": (-lean * 0.7, 0.0, 0.0),
                "LeftUpLeg": (lt, 0.0, 0.0),
                "RightUpLeg": (rt, 0.0, 0.0),
                "LeftLeg": (lk, 0.0, 0.0),
                "RightLeg": (rk, 0.0, 0.0),
                "LeftFoot": (-lt * 0.35 - lk * 0.5, 0.0, 0.0),
                "RightFoot": (-rt * 0.35 - rk * 0.5, 0.0, 0.0),
                "LeftShoulder": (-s * arm_amp, 0.0, 0.09),
                "RightShoulder": (s * arm_amp, 0.0, -0.09),
                "LeftForeArm": (elbow_base + max(0.0, -s) * 0.35, 0.0, 0.0),
                "RightForeArm": (elbow_base + max(0.0, s) * 0.35, 0.0, 0.0),
            })
        return fn

    def jump_pose(ph, _u):
        w = 0.04 * math.sin(ph)
        return (0.02, {
            "Spine": (-0.10, 0.0, 0.0),
            "LeftUpLeg": (0.68 + w, 0.0, 0.0),
            "RightUpLeg": (0.18 - w, 0.0, 0.0),
            "LeftLeg": (-1.15, 0.0, 0.0),
            "RightLeg": (-0.52, 0.0, 0.0),
            "LeftFoot": (0.28, 0.0, 0.0),
            "RightFoot": (0.20, 0.0, 0.0),
            "LeftShoulder": (0.48, 0.0, 0.38),
            "RightShoulder": (0.35, 0.0, -0.38),
            "LeftForeArm": (0.65, 0.0, 0.0),
            "RightForeArm": (0.65, 0.0, 0.0),
        })

    def fall_pose(ph, _u):
        w = 0.06 * math.sin(ph * 2.0)
        return (0.0, {
            "Spine": (0.06, 0.0, 0.0),
            "LeftUpLeg": (0.28 + w, 0.0, -0.05),
            "RightUpLeg": (0.08 - w, 0.0, 0.05),
            "LeftLeg": (-0.55, 0.0, 0.0),
            "RightLeg": (-0.42, 0.0, 0.0),
            "LeftShoulder": (0.2, 0.0, 0.72 + w),
            "RightShoulder": (0.2, 0.0, -0.72 - w),
            "LeftForeArm": (0.55, 0.0, 0.0),
            "RightForeArm": (0.55, 0.0, 0.0),
        })

    def land_pose(_ph, u):
        crouch = math.sin(u * math.pi)
        return (-0.16 * crouch, {
            "Spine": (-0.22 * crouch, 0.0, 0.0),
            "LeftUpLeg": (0.55 * crouch, 0.0, 0.0),
            "RightUpLeg": (0.55 * crouch, 0.0, 0.0),
            "LeftLeg": (-0.95 * crouch, 0.0, 0.0),
            "RightLeg": (-0.95 * crouch, 0.0, 0.0),
            "LeftShoulder": (0.25 * crouch, 0.0, 0.25),
            "RightShoulder": (0.25 * crouch, 0.0, -0.25),
            "LeftForeArm": (0.5 * crouch + 0.15, 0.0, 0.0),
            "RightForeArm": (0.5 * crouch + 0.15, 0.0, 0.0),
        })

    def turn_pose(ph, _u):
        s = abs(math.sin(ph))
        c = math.sin(ph)
        return (-0.02 * s, {
            "Hips": (0.0, 0.12 * c, 0.0),
            "Chest": (0.0, 0.10 * c, 0.0),
            "LeftUpLeg": (0.22 * max(0.0, c), 0.0, 0.0),
            "RightUpLeg": (0.22 * max(0.0, -c), 0.0, 0.0),
            "LeftLeg": (-0.38 * max(0.0, c), 0.0, 0.0),
            "RightLeg": (-0.38 * max(0.0, -c), 0.0, 0.0),
            "LeftShoulder": (0.12, 0.0, 0.12),
            "RightShoulder": (0.12, 0.0, -0.12),
            "LeftForeArm": (0.28, 0.0, 0.0),
            "RightForeArm": (0.28, 0.0, 0.0),
        })

    def sit_pose(ph, _u):
        b = math.sin(ph)
        return (-(hip_y - 0.47), {
            "Spine": (0.03 + 0.015 * b, 0.0, 0.0),
            "Head": (0.04, 0.04 * math.cos(ph), 0.0),
            "LeftUpLeg": (1.50, 0.0, -0.06),
            "RightUpLeg": (1.50, 0.0, 0.06),
            "LeftLeg": (-1.46, 0.0, 0.0),
            "RightLeg": (-1.46, 0.0, 0.0),
            "LeftShoulder": (0.42, 0.0, 0.10),
            "RightShoulder": (0.42, 0.0, -0.10),
            "LeftForeArm": (0.72, 0.0, 0.0),
            "RightForeArm": (0.72, 0.0, 0.0),
        })

    def standup_pose(_ph, u):
        k = 1.0 - u
        lean = math.sin(u * math.pi) * -0.28
        return (-(hip_y - 0.47) * k, {
            "Spine": (lean, 0.0, 0.0),
            "LeftUpLeg": (1.50 * k, 0.0, 0.0),
            "RightUpLeg": (1.50 * k, 0.0, 0.0),
            "LeftLeg": (-1.46 * k, 0.0, 0.0),
            "RightLeg": (-1.46 * k, 0.0, 0.0),
            "LeftShoulder": (0.45 * k, 0.0, 0.12),
            "RightShoulder": (0.45 * k, 0.0, -0.12),
            "LeftForeArm": (0.65 * k + 0.16, 0.0, 0.0),
            "RightForeArm": (0.65 * k + 0.16, 0.0, 0.0),
        })

    def talk_pose(ph, _u):
        g1 = math.sin(ph)
        g2 = math.cos(ph * 2.0)
        return (0.004 * g1, {
            "Spine": (0.02, 0.05 * g1, 0.0),
            "Head": (0.06 * g2, 0.08 * g1, 0.03 * g1),
            "LeftShoulder": (0.38 + 0.16 * g1, 0.0, 0.14),
            "RightShoulder": (0.42 - 0.16 * g1, 0.0, -0.14),
            "LeftForeArm": (1.05 + 0.22 * g2, 0.25, 0.0),
            "RightForeArm": (1.00 - 0.22 * g2, -0.25, 0.0),
        })

    def wave_pose(ph, _u):
        w = math.sin(ph * 3.0)
        return (0.004 * math.sin(ph), {
            "Spine": (0.0, -0.06, 0.03),
            "Head": (-0.04, -0.08, -0.04),
            "LeftShoulder": (0.04, 0.0, 0.09),
            "LeftForeArm": (0.18, 0.0, 0.0),
            "RightShoulder": (0.25, 0.0, -2.35),
            "RightForeArm": (0.55 + 0.35 * w, 0.0, -0.25 * w),
        })

    clips_spec = [
        ("Idle",       2.6, 17, idle_pose),
        ("Walking",    1.0, 21, loco_pose(0.52, 0.88, 0.44, 0.26, -0.04, 0.028)),
        ("Running",    0.72, 21, loco_pose(0.78, 1.28, 0.76, 1.15, -0.15, 0.048)),
        ("Sprinting",  0.56, 21, loco_pose(0.98, 1.52, 0.98, 1.38, -0.25, 0.058)),
        ("Jumping",    0.8, 11, jump_pose),
        ("Falling",    0.9, 13, fall_pose),
        ("Landing",    0.35, 11, land_pose),
        ("Turning",    0.7, 15, turn_pose),
        ("Sitting",    2.4, 15, sit_pose),
        ("StandingUp", 0.55, 13, standup_pose),
        ("Talking",    2.2, 19, talk_pose),
        ("Waving",     1.6, 21, wave_pose),
    ]

    # ==========================================================================
    # PACK BINARY GLTF 2.0 WITH SKIN + 12 SKELETAL ANIMATIONS
    # ==========================================================================
    bin_buf = bytearray()
    buffer_views = []
    accessors = []

    def add_bv(raw_bytes, target=None):
        while len(bin_buf) % 4 != 0:
            bin_buf.append(0)
        off = len(bin_buf)
        bin_buf.extend(raw_bytes)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)}
        if target is not None:
            bv["target"] = target
        idx_bv = len(buffer_views)
        buffer_views.append(bv)
        return idx_bv

    # Node layout:
    # Node 0: ArmatureRoot (children: [1 (SkinnedMeshNode), 2 (HipsJoint)])
    # Node 1: SkinnedMeshNode (mesh: 0, skin: 0)
    # Nodes 2..18: Joints 0..16 (`joint_node_id = 2 + joint_idx`)
    joint_node_ids = [2 + i for i in range(len(joints_spec))]
    child_map = {i: [] for i in range(len(joints_spec))}
    for i, (_, p, _) in enumerate(joints_spec):
        if p >= 0:
            child_map[p].append(joint_node_ids[i])

    nodes = [
        {"name": f"Student_{gender}_Root", "children": [1, 2]},
        {"name": f"Student_{gender}_Body", "mesh": 0, "skin": 0},
    ]
    for i, (j_name, _, loc) in enumerate(joints_spec):
        nd = {"name": j_name, "translation": [round(loc[0], 5), round(loc[1], 5), round(loc[2], 5)]}
        if child_map[i]:
            nd["children"] = child_map[i]
        nodes.append(nd)

    # Inverse Bind Matrices accessor
    ibm_floats = []
    for wx, wy, wz in world_pos:
        ibm_floats.extend(mat4_inv_translation(wx, wy, wz))
    bv_ibm = add_bv(struct.pack(f"<{len(ibm_floats)}f", *ibm_floats))
    acc_ibm = len(accessors)
    accessors.append({
        "bufferView": bv_ibm,
        "componentType": 5126,
        "count": len(joints_spec),
        "type": "MAT4",
    })

    # Skinned Mesh Primitives
    primitives = []
    for slot_name, _, _, _ in mat_slots:
        b_pos, b_nrm, b_j, b_w, b_idx = buckets[slot_name]
        if not b_idx:
            continue
        v_cnt = len(b_pos) // 3
        xs, ys, zs = b_pos[0::3], b_pos[1::3], b_pos[2::3]
        bv_p = add_bv(struct.pack(f"<{len(b_pos)}f", *b_pos), 34962)
        bv_n = add_bv(struct.pack(f"<{len(b_nrm)}f", *b_nrm), 34962)
        bv_j = add_bv(struct.pack(f"<{len(b_j)}H", *b_j), 34962)
        bv_w = add_bv(struct.pack(f"<{len(b_w)}f", *b_w), 34962)
        bv_i = add_bv(struct.pack(f"<{len(b_idx)}I", *b_idx), 34963)

        acc_p = len(accessors)
        accessors.append({"bufferView": bv_p, "componentType": 5126, "count": v_cnt, "type": "VEC3",
                          "min": [min(xs), min(ys), min(zs)], "max": [max(xs), max(ys), max(zs)]})
        acc_n = len(accessors)
        accessors.append({"bufferView": bv_n, "componentType": 5126, "count": v_cnt, "type": "VEC3"})
        acc_j = len(accessors)
        accessors.append({"bufferView": bv_j, "componentType": 5123, "count": v_cnt, "type": "VEC4"})
        acc_w = len(accessors)
        accessors.append({"bufferView": bv_w, "componentType": 5126, "count": v_cnt, "type": "VEC4"})
        acc_i = len(accessors)
        accessors.append({"bufferView": bv_i, "componentType": 5125, "count": len(b_idx), "type": "SCALAR"})

        primitives.append({
            "attributes": {"POSITION": acc_p, "NORMAL": acc_n, "JOINTS_0": acc_j, "WEIGHTS_0": acc_w},
            "indices": acc_i,
            "material": mat_slot_idx[slot_name],
        })

    # Skeletal Animations
    animations_gltf = []
    for clip_name, dur, n_s, pose_fn in clips_spec:
        times, hips_tr, rot_tracks = build_cycle(dur, n_s, pose_fn)
        bv_t = add_bv(struct.pack(f"<{len(times)}f", *times))
        acc_t = len(accessors)
        accessors.append({
            "bufferView": bv_t, "componentType": 5126, "count": len(times), "type": "SCALAR",
            "min": [times[0]], "max": [times[-1]],
        })

        samplers = []
        channels = []

        # Hips translation track
        bv_ht = add_bv(struct.pack(f"<{len(hips_tr)}f", *hips_tr))
        acc_ht = len(accessors)
        accessors.append({"bufferView": bv_ht, "componentType": 5126, "count": len(times), "type": "VEC3"})
        s_idx = len(samplers)
        samplers.append({"input": acc_t, "interpolation": "LINEAR", "output": acc_ht})
        channels.append({"sampler": s_idx, "target": {"node": joint_node_ids[0], "path": "translation"}})

        # All 17 joint rotation tracks
        for ji, (j_name, _, _) in enumerate(joints_spec):
            q_vals = rot_tracks[j_name]
            bv_q = add_bv(struct.pack(f"<{len(q_vals)}f", *q_vals))
            acc_q = len(accessors)
            accessors.append({"bufferView": bv_q, "componentType": 5126, "count": len(times), "type": "VEC4"})
            s_idx = len(samplers)
            samplers.append({"input": acc_t, "interpolation": "LINEAR", "output": acc_q})
            channels.append({"sampler": s_idx, "target": {"node": joint_node_ids[ji], "path": "rotation"}})

        animations_gltf.append({"name": clip_name, "samplers": samplers, "channels": channels})

    materials_gltf = [
        {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": rgba,
                "metallicFactor": met,
                "roughnessFactor": rough,
            },
        }
        for name, rgba, met, rough in mat_slots
    ]

    while len(bin_buf) % 4 != 0:
        bin_buf.append(0)

    gltf = {
        "asset": {"version": "2.0", "generator": "SRM-LIFE-2.0-Rigged-Character-Compiler"},
        "scene": 0,
        "scenes": [{"name": f"Student_{gender}", "nodes": [0]}],
        "nodes": nodes,
        "meshes": [{"name": f"Student_{gender}_Mesh", "primitives": primitives}],
        "skins": [{"name": f"Student_{gender}_Skeleton", "inverseBindMatrices": acc_ibm, "skeleton": 2, "joints": joint_node_ids}],
        "materials": materials_gltf,
        "animations": animations_gltf,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_buf)}],
    }

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_buf)
    with open(out_path, "wb") as fp:
        fp.write(struct.pack("<III", 0x46546C67, 2, total_len))
        fp.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
        fp.write(json_bytes)
        fp.write(struct.pack("<II", len(bin_buf), 0x004E4942))
        fp.write(bin_buf)
    return os.path.getsize(out_path)


def main():
    for g in ("male", "female"):
        out = os.path.join(OUT_DIR, f"student-{g}.glb")
        sz = build_character_glb(g, out)
        print(f"Exported student-{g}.glb | {sz/1024:.1f} KB | 17 joints | 12 skeletal AnimationClips")


if __name__ == "__main__":
    main()
