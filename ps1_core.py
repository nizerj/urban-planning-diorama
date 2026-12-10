import os
import math

PALETTE = {
    "asphalt_dark":      (0.18, 0.19, 0.21),
    "asphalt_light":     (0.26, 0.27, 0.30),
    "concrete_sidewalk": (0.62, 0.62, 0.60),
    "curb_gray":         (0.48, 0.49, 0.48),
    "concrete_dark":     (0.35, 0.36, 0.38),
    "concrete_light":    (0.76, 0.75, 0.72),
    "paint_white":       (0.90, 0.90, 0.88),
    "paint_yellow":      (0.92, 0.72, 0.14),
    "grass_green":       (0.24, 0.48, 0.20),
    "foliage_dark":      (0.16, 0.36, 0.15),
    "foliage_bright":    (0.32, 0.58, 0.22),
    "dirt_brown":        (0.42, 0.31, 0.20),
    "water_blue":        (0.14, 0.38, 0.56),
    "steel_gray":        (0.46, 0.49, 0.53),
    "metal_dark":        (0.22, 0.24, 0.27),
    "wood_brown":        (0.48, 0.33, 0.19),
    "wood_light":        (0.66, 0.50, 0.32),
    "brick_red":         (0.56, 0.24, 0.20),
    "brick_brown":       (0.44, 0.27, 0.22),
    "stucco_cream":      (0.84, 0.79, 0.68),
    "stucco_blue":       (0.56, 0.68, 0.78),
    "stucco_pink":       (0.82, 0.62, 0.60),
    "roof_terracotta":   (0.66, 0.32, 0.22),
    "roof_slate":        (0.26, 0.29, 0.34),
    "roof_tar":          (0.20, 0.20, 0.22),
    "window_glass":      (0.22, 0.38, 0.52),
    "glass_bright":      (0.52, 0.74, 0.86),
    "hazard_orange":     (0.90, 0.42, 0.12),
    "taxi_yellow":       (0.94, 0.76, 0.12),
    "police_blue":       (0.14, 0.26, 0.58),
    "fire_red":          (0.80, 0.14, 0.14),
    "ambulance_white":   (0.93, 0.94, 0.95),
    "tire_black":        (0.10, 0.10, 0.11),
    "neon_cyan":         (0.20, 0.88, 0.92),
    "neon_pink":         (0.92, 0.26, 0.62),
    "neon_amber":        (0.96, 0.68, 0.18),
    "skin_light":        (0.88, 0.72, 0.60),
    "skin_tan":          (0.74, 0.54, 0.40),
    "skin_brown":        (0.46, 0.30, 0.20),
    "denim_blue":        (0.20, 0.32, 0.54),
    "suit_charcoal":     (0.18, 0.19, 0.22),
    "gold_bronze":       (0.72, 0.58, 0.24),
    "drain_dark":        (0.10, 0.11, 0.12),
}


EMISSIVE_MATERIALS = frozenset({
    "window_glass",
    "glass_bright",
    "neon_cyan",
    "neon_pink",
    "neon_amber",
})


def write_mtl(out_dir):
    path = os.path.join(out_dir, "ps1_city_palette.mtl")
    with open(path, "w", encoding="utf-8") as f:
        f.write("# PS1 City Planner Expanded Palette\n")
        for name, (r, g, b) in PALETTE.items():
            f.write(f"newmtl {name}\n")
            f.write(f"Ka {r*0.4:.4f} {g*0.4:.4f} {b*0.4:.4f}\n")
            f.write(f"Kd {r:.4f} {g:.4f} {b:.4f}\n")
            f.write("Ks 0.0500 0.0500 0.0500\nNs 8.0\nd 1.0\nillum 2\n\n")


class ObjMesh:
    def __init__(self, name):
        self.name = name
        self.verts = []
        self.uvs = []
        self.norms = []
        self.faces_by_mat = {}

    def _add_v(self, x, y, z):
        self.verts.append((x, y, z))
        return len(self.verts)

    def _add_vt(self, u, v):
        self.uvs.append((u, v))
        return len(self.uvs)

    def _add_vn(self, nx, ny, nz):
        self.norms.append((nx, ny, nz))
        return len(self.norms)

    @staticmethod
    def _norm(p0, p1, p2):
        ax, ay, az = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        bx, by, bz = p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]
        nx = ay * bz - az * by
        ny = az * bx - ax * bz
        nz = ax * by - ay * bx
        l = math.sqrt(nx * nx + ny * ny + nz * nz)
        return (nx / l, ny / l, nz / l) if l > 1e-8 else (0.0, 1.0, 0.0)

    @staticmethod
    def _uv(p, n):
        ax, ay, az = abs(n[0]), abs(n[1]), abs(n[2])
        s = 0.25
        if ay >= ax and ay >= az:
            return (p[0] * s, p[2] * s)
        elif ax >= ay and ax >= az:
            return (p[2] * s, p[1] * s)
        return (p[0] * s, p[1] * s)

    def add_poly(self, pts, mat):
        if len(pts) < 3:
            return
        n = self._norm(pts[0], pts[1], pts[2])
        ni = self._add_vn(*n)
        idx = []
        for p in pts:
            vi = self._add_v(*p)
            ti = self._add_vt(*self._uv(p, n))
            idx.append((vi, ti, ni))
        self.faces_by_mat.setdefault(mat, []).append(idx)

    def add_box(self, x0, y0, z0, x1, y1, z1, mat):
        x0, x1 = min(x0, x1), max(x0, x1)
        y0, y1 = min(y0, y1), max(y0, y1)
        z0, z1 = min(z0, z1), max(z0, z1)
        self.add_poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], mat)
        self.add_poly([(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], mat)
        self.add_poly([(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], mat)
        self.add_poly([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], mat)
        self.add_poly([(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], mat)
        self.add_poly([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], mat)

    def add_tapered_box(self, x0, z0, x1, z1, tx0, tz0, tx1, tz1, y0, y1, mat):
        x0, x1 = min(x0, x1), max(x0, x1)
        z0, z1 = min(z0, z1), max(z0, z1)
        tx0, tx1 = min(tx0, tx1), max(tx0, tx1)
        tz0, tz1 = min(tz0, tz1), max(tz0, tz1)
        y0, y1 = min(y0, y1), max(y0, y1)
        self.add_poly([(x0, y0, z1), (x1, y0, z1), (tx1, y1, tz1), (tx0, y1, tz1)], mat)
        self.add_poly([(x1, y0, z0), (x0, y0, z0), (tx0, y1, tz0), (tx1, y1, tz0)], mat)
        self.add_poly([(x1, y0, z1), (x1, y0, z0), (tx1, y1, tz0), (tx1, y1, tz1)], mat)
        self.add_poly([(x0, y0, z0), (x0, y0, z1), (tx0, y1, tz1), (tx0, y1, tz0)], mat)
        if abs(tx1 - tx0) > 1e-5 and abs(tz1 - tz0) > 1e-5:
            self.add_poly([(tx0, y1, tz1), (tx1, y1, tz1), (tx1, y1, tz0), (tx0, y1, tz0)], mat)
        self.add_poly([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], mat)

    def add_prism(self, pts_xz, y0, y1, mat):
        y0, y1 = min(y0, y1), max(y0, y1)
        n = len(pts_xz)
        area = sum(pts_xz[i][0] * (-pts_xz[(i + 1) % n][1]) - pts_xz[(i + 1) % n][0] * (-pts_xz[i][1]) for i in range(n))
        if area < 0:
            pts_xz = list(reversed(pts_xz))
        self.add_poly([(x, y1, z) for x, z in pts_xz], mat)
        self.add_poly([(x, y0, z) for x, z in reversed(pts_xz)], mat)
        for i in range(n):
            xa, za = pts_xz[i]
            xb, zb = pts_xz[(i + 1) % n]
            self.add_poly([(xa, y0, za), (xb, y0, zb), (xb, y1, zb), (xa, y1, za)], mat)

    def add_angled_strip(self, p0, p1, width, y0, y1, mat):
        """Boxy strip between 2D XZ points p0 and p1."""
        dx, dz = p1[0] - p0[0], p1[1] - p0[1]
        l = math.hypot(dx, dz)
        if l < 1e-6:
            return
        nx, nz = (-dz / l) * (width * 0.5), (dx / l) * (width * 0.5)
        poly = [
            (p0[0] + nx, p0[1] + nz),
            (p1[0] + nx, p1[1] + nz),
            (p1[0] - nx, p1[1] - nz),
            (p0[0] - nx, p0[1] - nz),
        ]
        self.add_prism(poly, y0, y1, mat)

    def compute_vertex_ao(self, pos, norm):
        """Analytical per-vertex AO factor for PS1 architectural miniatures."""
        y = pos[1]
        ny = norm[1]
        if y <= 0.25:
            return 0.72
        if ny < -0.25:
            return 0.80
        if ny > 0.65:
            return 1.05
        return 0.94

    def compute_baked_ao(self):
        """Return triangulated flat-shaded vertex data with baked AO and emissive alpha.

        Returns (positions, normals, colors_rgba, indices) where each triangle has
        3 unique vertices so flat normals and per-material colors are preserved.
        """
        positions = []
        normals = []
        colors = []
        indices = []

        for mat, faces in self.faces_by_mat.items():
            base_rgb = PALETTE.get(mat, (0.8, 0.8, 0.8))
            emissive = 1.0 if mat in EMISSIVE_MATERIALS else 0.0
            for face in faces:
                if len(face) < 3:
                    continue
                # Fan triangulation from vertex 0
                for i in range(1, len(face) - 1):
                    tri = (face[0], face[i], face[i + 1])
                    for vi, _ti, ni in tri:
                        pos = self.verts[vi - 1]
                        norm = self.norms[ni - 1]
                        ao = self.compute_vertex_ao(pos, norm)
                        r = min(1.0, max(0.0, base_rgb[0] * ao))
                        g = min(1.0, max(0.0, base_rgb[1] * ao))
                        b = min(1.0, max(0.0, base_rgb[2] * ao))
                        indices.append(len(positions))
                        positions.append(pos)
                        normals.append(norm)
                        colors.append((r, g, b, emissive))

        return positions, normals, colors, indices

    def add_cylinder(self, cx, cz, y0, y1, r, segs, mat, r_top=None):
        rt = r if r_top is None else r_top
        bot = [(cx + r * math.cos(2 * math.pi * i / segs), y0, cz - r * math.sin(2 * math.pi * i / segs)) for i in range(segs)]
        self.add_poly(list(reversed(bot)), mat)
        if rt > 1e-4:
            top = [(cx + rt * math.cos(2 * math.pi * i / segs), y1, cz - rt * math.sin(2 * math.pi * i / segs)) for i in range(segs)]
            self.add_poly(top, mat)
            for i in range(segs):
                j = (i + 1) % segs
                self.add_poly([bot[i], bot[j], top[j], top[i]], mat)
        else:
            apex = (cx, y1, cz)
            for i in range(segs):
                j = (i + 1) % segs
                self.add_poly([bot[i], bot[j], apex], mat)

    def add_gable_roof(self, x0, z0, x1, z1, y0, y_peak, mat, ridge_axis="z"):
        x0, x1 = min(x0, x1), max(x0, x1)
        z0, z1 = min(z0, z1), max(z0, z1)
        if ridge_axis == "z":
            xm = 0.5 * (x0 + x1)
            self.add_poly([(x0, y0, z0), (x0, y0, z1), (xm, y_peak, z1), (xm, y_peak, z0)], mat)
            self.add_poly([(x1, y0, z1), (x1, y0, z0), (xm, y_peak, z0), (xm, y_peak, z1)], mat)
            self.add_poly([(x0, y0, z1), (x1, y0, z1), (xm, y_peak, z1)], mat)
            self.add_poly([(x1, y0, z0), (x0, y0, z0), (xm, y_peak, z0)], mat)
        else:
            zm = 0.5 * (z0 + z1)
            self.add_poly([(x0, y0, z1), (x1, y0, z1), (x1, y_peak, zm), (x0, y_peak, zm)], mat)
            self.add_poly([(x1, y0, z0), (x0, y0, z0), (x0, y_peak, zm), (x1, y_peak, zm)], mat)
            self.add_poly([(x0, y0, z0), (x0, y0, z1), (x0, y_peak, zm)], mat)
            self.add_poly([(x1, y0, z1), (x1, y0, z0), (x1, y_peak, zm)], mat)
        self.add_poly([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], mat)

    def add_hip_roof(self, x0, z0, x1, z1, y0, y_peak, mat):
        dx, dz = abs(x1 - x0), abs(z1 - z0)
        if dx >= dz:
            ins = min(dx * 0.35, dz * 0.45)
            zm = 0.5 * (z0 + z1)
            self.add_tapered_box(x0, z0, x1, z1, x0 + ins, zm - 0.05, x1 - ins, zm + 0.05, y0, y_peak, mat)
        else:
            ins = min(dz * 0.35, dx * 0.45)
            xm = 0.5 * (x0 + x1)
            self.add_tapered_box(x0, z0, x1, z1, xm - 0.05, z0 + ins, xm + 0.05, z1 - ins, y0, y_peak, mat)

    def save(self, out_dir):
        path = os.path.join(out_dir, f"{self.name}.obj")
        with open(path, "w", encoding="utf-8") as f:
            f.write(f"# PS1 City Asset: {self.name}\nmtllib ps1_city_palette.mtl\no {self.name}\n")
            for x, y, z in self.verts:
                f.write(f"v {x:.4f} {y:.4f} {z:.4f}\n")
            for u, v in self.uvs:
                f.write(f"vt {u:.4f} {v:.4f}\n")
            for nx, ny, nz in self.norms:
                f.write(f"vn {nx:.4f} {ny:.4f} {nz:.4f}\n")
            for mat, faces in self.faces_by_mat.items():
                f.write(f"usemtl {mat}\n")
                for face in faces:
                    f.write("f " + " ".join(f"{v}/{t}/{n}" for v, t, n in face) + "\n")


# --- High-level Asset Helpers ---
def add_lot_pad(m, mat="grass_green", y_top=0.10):
    m.add_box(-4.0, -0.4, -4.0, 4.0, 0.0, 4.0, "concrete_dark")
    m.add_box(-4.0, 0.0, -4.0, 4.0, y_top, 4.0, mat)


def add_windows(m, x0, z0, x1, z1, y_base, floors, floor_h=3.0, mat="window_glass", step=1.35, w_w=0.65, w_h=1.25):
    for fl in range(floors):
        wy0 = y_base + fl * floor_h + 0.7
        wy1 = wy0 + w_h
        x = x0 + 0.75
        while x + w_w <= x1 - 0.45:
            m.add_box(x, wy0, z1, x + w_w, wy1, z1 + 0.04, mat)
            m.add_box(x, wy0, z0 - 0.04, x + w_w, wy1, z0, mat)
            x += step
        z = z0 + 0.75
        while z + w_w <= z1 - 0.45:
            m.add_box(x0 - 0.04, wy0, z, x0, wy1, z + w_w, mat)
            m.add_box(x1, wy0, z, x1 + 0.04, wy1, z + w_w, mat)
            z += step


def add_window_bands(m, x0, z0, x1, z1, y_base, floors, floor_h=3.0, mat="window_glass"):
    for fl in range(floors):
        wy0 = y_base + fl * floor_h + 0.65
        m.add_box(x0 - 0.03, wy0, z0 - 0.03, x1 + 0.03, wy0 + floor_h * 0.52, z1 + 0.03, mat)


def add_rooftop_ac(m, cx, cz, y, s=1.0):
    m.add_box(cx - 0.6 * s, y, cz - 0.5 * s, cx + 0.6 * s, y + 0.55 * s, cz + 0.5 * s, "steel_gray")
    m.add_cylinder(cx, cz, y + 0.55 * s, y + 0.68 * s, 0.35 * s, 8, "metal_dark")


def add_rooftop_water_tower(m, cx, cz, y):
    for dx in (-0.45, 0.45):
        for dz in (-0.45, 0.45):
            m.add_box(cx + dx - 0.07, y, cz + dz - 0.07, cx + dx + 0.07, y + 1.1, cz + dz + 0.07, "steel_gray")
    m.add_cylinder(cx, cz, y + 1.1, y + 2.5, 0.72, 8, "wood_brown")
    m.add_cylinder(cx, cz, y + 2.5, y + 3.05, 0.78, 8, "roof_slate", r_top=0.0)


def add_wheel(m, x, y, z, r=0.32, w=0.22):
    m.add_box(x - w * 0.5, y - r, z - r, x + w * 0.5, y + r, z + r, "tire_black")
    m.add_box(x - w * 0.55, y - r * 0.45, z - r * 0.45, x + w * 0.55, y + r * 0.45, z + r * 0.45, "steel_gray")


def add_person(m, shirt="stucco_blue", pants="denim_blue", skin="skin_light", hair="wood_brown",
               scale=1.0, stride=0.0, arm_l=0.0, arm_r=0.0, hat=None):
    s = scale
    # Legs
    m.add_box(-0.18 * s, 0.0, -0.09 * s + stride * s, -0.02 * s, 0.78 * s, 0.09 * s + stride * s, pants)
    m.add_box(0.02 * s, 0.0, -0.09 * s - stride * s, 0.18 * s, 0.78 * s, 0.09 * s - stride * s, pants)
    # Torso
    m.add_box(-0.22 * s, 0.78 * s, -0.13 * s, 0.22 * s, 1.38 * s, 0.13 * s, shirt)
    # Arms
    m.add_box(-0.34 * s, (0.82 + arm_l) * s, -0.09 * s, -0.22 * s, (1.36 + arm_l) * s, 0.09 * s, shirt)
    m.add_box(0.22 * s, (0.82 + arm_r) * s, -0.09 * s, 0.34 * s, (1.36 + arm_r) * s, 0.09 * s, shirt)
    # Head & hair
    m.add_box(-0.14 * s, 1.40 * s, -0.14 * s, 0.14 * s, 1.68 * s, 0.14 * s, skin)
    m.add_box(-0.15 * s, 1.60 * s, -0.15 * s, 0.15 * s, 1.72 * s, 0.15 * s, hair)
    if hat:
        m.add_box(-0.17 * s, 1.66 * s, -0.17 * s, 0.17 * s, 1.78 * s, 0.20 * s, hat)


def export_batch(folder, models, write_files=True):
    if not write_files:
        return models
    out_dir = os.path.join("ps1_city_assets", folder)
    os.makedirs(out_dir, exist_ok=True)
    write_mtl(out_dir)
    for mdl in models:
        mdl.save(out_dir)
    print(f"Generated {len(models)} models in '{out_dir}'.")
    return models