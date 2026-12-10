import math
from ps1_core import ObjMesh, PALETTE, export_batch


# --- Shared helpers ---
def add_base_slab(m, y_top=0.0, mat="asphalt_dark"):
    m.add_box(-4.0, -0.4, -4.0, 4.0, y_top, 4.0, mat)


def add_sidewalk_strip(m, x0, z0, x1, z1, y_top=0.20):
    m.add_box(x0, 0.0, z0, x1, y_top - 0.04, z1, "curb_gray")
    m.add_box(x0, y_top - 0.04, z0, x1, y_top, z1, "concrete_sidewalk")


def add_corner_quadrant(m, sx, sz, r_inner=0.9):
    """Chamfered 1.2m-wide corner sidewalk at sign (sx, sz) in {-1,+1}."""
    cx, cz = sx * 4.0, sz * 4.0
    ix, iz = sx * 2.8, sz * 2.8
    # Convex chamfered corner block (5-gon)
    pts = [
        (cx, cz),
        (ix, cz),
        (ix, iz + sz * r_inner),
        (ix + sx * r_inner, iz),
        (cx, iz),
    ]
    m.add_prism(pts, 0.0, 0.16, "curb_gray")
    m.add_prism(pts, 0.16, 0.20, "concrete_sidewalk")


def add_crosswalk(m, axis, center_pos):
    """5 zebra stripes across a 5.2m carriageway."""
    for i in range(-2, 3):
        offset = i * 0.95
        if axis == "z":
            m.add_box(offset - 0.25, 0.0, center_pos - 0.65, offset + 0.25, 0.015, center_pos + 0.65, "paint_white")
        else:
            m.add_box(center_pos - 0.65, 0.0, offset - 0.25, center_pos + 0.65, 0.015, offset + 0.25, "paint_white")


def add_manhole(m, cx, cz):
    m.add_prism([(cx - 0.35, cz - 0.35), (cx + 0.35, cz - 0.35), (cx + 0.35, cz + 0.35), (cx - 0.35, cz + 0.35)], 0.0, 0.02, "drain_dark")
    m.add_prism([(cx - 0.26, cz - 0.26), (cx + 0.26, cz - 0.26), (cx + 0.26, cz + 0.26), (cx - 0.26, cz + 0.26)], 0.02, 0.03, "steel_gray")


def build_all(write_files=True):
    models = []

    # 01. Straight 2-lane road
    m = ObjMesh("01_road_straight_2lane")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 4.0)
    add_sidewalk_strip(m, 2.8, -4.0, 4.0, 4.0)
    for z in (-2.7, 0.0, 2.7):
        m.add_box(-0.08, 0.0, z - 0.8, 0.08, 0.015, z + 0.8, "paint_yellow")
    m.add_box(-2.55, 0.0, -4.0, -2.45, 0.015, 4.0, "paint_white")
    m.add_box(2.45, 0.0, -4.0, 2.55, 0.015, 4.0, "paint_white")
    add_manhole(m, 1.3, -1.5)
    models.append(m)

    # 02. 90-degree corner road (-Z to +X)
    m = ObjMesh("02_road_corner_90")
    add_base_slab(m)
    # Outer L-sidewalk decomposed into 3 convex pieces with 45-deg inner bevel
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 2.8)
    add_sidewalk_strip(m, -2.8, 2.8, 4.0, 4.0)
    m.add_box(-4.0, 0.0, 2.8, -2.8, 0.20, 4.0, "concrete_sidewalk")
    add_corner_quadrant(m, 1, -1, r_inner=1.1)
    # Curved dashed center line
    pts = [(0.0, -3.2), (0.2, -1.5), (0.8, -0.8), (1.5, -0.2), (3.2, 0.0)]
    for i in range(len(pts) - 1):
        if i % 2 == 0 or i == 2:
            m.add_angled_strip(pts[i], pts[i + 1], 0.16, 0.0, 0.015, "paint_yellow")
    models.append(m)

    # 03. T-Junction (-Z, +Z, +X)
    m = ObjMesh("03_road_t_junction")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 4.0)
    add_corner_quadrant(m, 1, -1)
    add_corner_quadrant(m, 1, 1)
    add_crosswalk(m, "z", -3.1)
    add_crosswalk(m, "z", 3.1)
    add_crosswalk(m, "x", 3.1)
    m.add_box(-2.4, 0.0, -2.3, -0.1, 0.015, -2.15, "paint_white")
    m.add_box(0.1, 0.0, 2.15, 2.4, 0.015, 2.3, "paint_white")
    m.add_box(2.15, 0.0, -2.4, 2.3, 0.015, -0.1, "paint_white")
    models.append(m)

    # 04. 4-Way Intersection
    m = ObjMesh("04_road_4way_intersection")
    add_base_slab(m)
    for sx in (-1, 1):
        for sz in (-1, 1):
            add_corner_quadrant(m, sx, sz)
    add_crosswalk(m, "z", -3.1)
    add_crosswalk(m, "z", 3.1)
    add_crosswalk(m, "x", -3.1)
    add_crosswalk(m, "x", 3.1)
    m.add_box(-2.3, 0.0, -2.25, -0.15, 0.015, -2.10, "paint_white")
    m.add_box(0.15, 0.0, 2.10, 2.3, 0.015, 2.25, "paint_white")
    m.add_box(-2.25, 0.0, 0.15, -2.10, 0.015, 2.3, "paint_white")
    m.add_box(2.10, 0.0, -2.3, 2.25, 0.015, -0.15, "paint_white")
    add_manhole(m, 0.0, 0.0)
    models.append(m)

    # 05. Dead End / Cul-de-sac (enter -Z)
    m = ObjMesh("05_road_dead_end")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 2.4)
    add_sidewalk_strip(m, 2.8, -4.0, 4.0, 2.4)
    add_sidewalk_strip(m, -4.0, 2.4, 4.0, 4.0)
    # Chamfered inner corners
    m.add_prism([(-2.8, 2.4), (-1.8, 2.4), (-2.8, 1.4)], 0.0, 0.20, "concrete_sidewalk")
    m.add_prism([(2.8, 2.4), (2.8, 1.4), (1.8, 2.4)], 0.0, 0.20, "concrete_sidewalk")
    m.add_box(-0.08, 0.0, -3.5, 0.08, 0.015, -1.2, "paint_yellow")
    m.add_box(-1.5, 0.0, 1.4, 1.5, 0.015, 1.55, "paint_white")
    models.append(m)

    # 06. 4-Lane Avenue
    m = ObjMesh("06_road_4lane_avenue")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -3.2, 4.0)
    add_sidewalk_strip(m, 3.2, -4.0, 4.0, 4.0)
    m.add_box(-0.18, 0.0, -4.0, -0.05, 0.015, 4.0, "paint_yellow")
    m.add_box(0.05, 0.0, -4.0, 0.18, 0.015, 4.0, "paint_yellow")
    for lx in (-1.65, 1.65):
        for z in (-2.7, 0.0, 2.7):
            m.add_box(lx - 0.06, 0.0, z - 0.75, lx + 0.06, 0.015, z + 0.75, "paint_white")
    models.append(m)

    # 07. 4-Lane Mid-block Crosswalk with Refuge Island
    m = ObjMesh("07_road_4lane_crosswalk")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -3.2, 4.0)
    add_sidewalk_strip(m, 3.2, -4.0, 4.0, 4.0)
    for i in range(-3, 4):
        if i == 0:
            continue
        x = i * 0.9
        m.add_box(x - 0.22, 0.0, -0.8, x + 0.22, 0.015, 0.8, "paint_white")
    # Center refuge island
    m.add_box(-0.35, 0.0, -2.0, 0.35, 0.20, 2.0, "curb_gray")
    m.add_box(-0.30, 0.20, -1.95, 0.30, 0.22, 1.95, "concrete_sidewalk")
    for bz in (-1.6, 1.6):
        m.add_box(-0.08, 0.22, bz - 0.08, 0.08, 0.95, bz + 0.08, "paint_yellow")
    models.append(m)

    # 08. Highway Straight (Jersey barriers)
    m = ObjMesh("08_road_highway_straight")
    m.add_box(-4.0, -0.5, -4.0, 4.0, 0.0, 4.0, "concrete_dark")
    m.add_box(-3.5, -0.02, -4.0, 3.5, 0.0, 4.0, "asphalt_dark")
    for bx in (-3.7, 0.0, 3.7):
        m.add_box(bx - 0.28, 0.0, -4.0, bx + 0.28, 0.30, 4.0, "concrete_sidewalk")
        m.add_box(bx - 0.14, 0.30, -4.0, bx + 0.14, 0.85, 4.0, "curb_gray")
    for lx in (-1.85, 1.85):
        for z in (-2.5, 0.0, 2.5):
            m.add_box(lx - 0.07, 0.0, z - 0.7, lx + 0.07, 0.015, z + 0.7, "paint_white")
    models.append(m)

    # 09. Highway Ramp (rises Y=0 at -Z to Y=2.0 at +Z)
    m = ObjMesh("09_road_highway_ramp")
    # Sloped solid embankment
    m.add_poly([(-4.0, -0.4, -4.0), (4.0, -0.4, -4.0), (4.0, -0.4, 4.0), (-4.0, -0.4, 4.0)], "concrete_dark")
    m.add_poly([(-4.0, 0.0, -4.0), (-4.0, 2.0, 4.0), (4.0, 2.0, 4.0), (4.0, 0.0, -4.0)], "asphalt_dark")
    m.add_poly([(-4.0, -0.4, -4.0), (-4.0, 0.0, -4.0), (4.0, 0.0, -4.0), (4.0, -0.4, -4.0)], "concrete_dark")
    m.add_poly([(4.0, -0.4, 4.0), (4.0, 2.0, 4.0), (-4.0, 2.0, 4.0), (-4.0, -0.4, 4.0)], "concrete_dark")
    m.add_poly([(-4.0, -0.4, 4.0), (-4.0, 2.0, 4.0), (-4.0, 0.0, -4.0), (-4.0, -0.4, -4.0)], "concrete_dark")
    m.add_poly([(4.0, -0.4, -4.0), (4.0, 0.0, -4.0), (4.0, 2.0, 4.0), (4.0, -0.4, 4.0)], "concrete_dark")
    # Side barriers following slope
    for bx0, bx1 in ((-4.0, -3.5), (3.5, 4.0)):
        m.add_poly([(bx0, 0.0, -4.0), (bx0, 2.0, 4.0), (bx0, 2.75, 4.0), (bx0, 0.75, -4.0)], "curb_gray")
        m.add_poly([(bx1, 0.75, -4.0), (bx1, 2.75, 4.0), (bx1, 2.0, 4.0), (bx1, 0.0, -4.0)], "curb_gray")
        m.add_poly([(bx0, 0.75, -4.0), (bx0, 2.75, 4.0), (bx1, 2.75, 4.0), (bx1, 0.75, -4.0)], "concrete_sidewalk")
        m.add_poly([(bx0, 0.0, -4.0), (bx1, 0.0, -4.0), (bx1, 0.75, -4.0), (bx0, 0.75, -4.0)], "curb_gray")
        m.add_poly([(bx1, 2.0, 4.0), (bx0, 2.0, 4.0), (bx0, 2.75, 4.0), (bx1, 2.75, 4.0)], "curb_gray")
    models.append(m)

    # 10. Roundabout Quadrant (1/4 modular tile, inner island at +X/+Z corner)
    m = ObjMesh("10_road_roundabout_quad")
    add_base_slab(m)
    # Central island quarter at (+4, +4), radius ~3.2m
    island_pts = [(4.0, 4.0), (0.8, 4.0), (1.3, 2.2), (2.2, 1.3), (4.0, 0.8)]
    m.add_prism(island_pts, 0.0, 0.22, "curb_gray")
    island_grass = [(4.0, 4.0), (1.2, 4.0), (1.6, 2.4), (2.4, 1.6), (4.0, 1.2)]
    m.add_prism(island_grass, 0.22, 0.34, "grass_green")
    # Outer corner sidewalk at (-4, -4)
    outer_pts = [(-4.0, -4.0), (-4.0, -0.8), (-2.4, -1.4), (-1.4, -2.4), (-0.8, -4.0)]
    m.add_prism(outer_pts, 0.0, 0.20, "concrete_sidewalk")
    models.append(m)

    # 11. Bridge Straight
    m = ObjMesh("11_road_bridge_straight")
    m.add_box(-4.0, -0.35, -4.0, 4.0, 0.0, 4.0, "concrete_dark")
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 4.0)
    add_sidewalk_strip(m, 2.8, -4.0, 4.0, 4.0)
    # Bridge parapets + posts
    for px in (-3.9, 3.65):
        m.add_box(px, 0.20, -4.0, px + 0.25, 0.95, 4.0, "concrete_sidewalk")
        for pz in (-3.5, -1.2, 1.2, 3.5):
            m.add_box(px - 0.05, 0.20, pz - 0.2, px + 0.30, 1.15, pz + 0.2, "curb_gray")
    # Two support piers down to Y=-4.0
    for pz in (-2.2, 2.2):
        m.add_box(-3.2, -4.0, pz - 0.45, -1.6, -0.35, pz + 0.45, "concrete_dark")
        m.add_box(1.6, -4.0, pz - 0.45, 3.2, -0.35, pz + 0.45, "concrete_dark")
    m.add_box(-0.08, 0.0, -3.5, 0.08, 0.015, 3.5, "paint_yellow")
    models.append(m)

    # 12. Tunnel Portal
    m = ObjMesh("12_road_tunnel_portal")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 1.0)
    add_sidewalk_strip(m, 2.8, -4.0, 4.0, 1.0)
    # Tunnel concrete walls & roof
    m.add_box(-4.0, 0.0, 1.0, -2.6, 3.8, 4.0, "concrete_dark")
    m.add_box(2.6, 0.0, 1.0, 4.0, 3.8, 4.0, "concrete_dark")
    m.add_box(-4.0, 2.9, 1.0, 4.0, 4.0, 4.0, "concrete_dark")
    # Portal bevel lintel
    m.add_box(-4.0, 2.9, 0.7, 4.0, 4.1, 1.1, "curb_gray")
    # Dark interior backing
    m.add_box(-2.6, 0.0, 3.6, 2.6, 2.9, 4.0, "drain_dark")
    # Grass cap over tunnel
    m.add_box(-4.0, 4.0, 1.2, 4.0, 4.35, 4.0, "grass_green")
    models.append(m)

    # 13. Narrow Service Alley
    m = ObjMesh("13_alley_narrow")
    add_base_slab(m, mat="asphalt_light")
    add_sidewalk_strip(m, -4.0, -4.0, -1.8, 4.0)
    add_sidewalk_strip(m, 1.8, -4.0, 4.0, 4.0)
    # Storm drain grate in center
    m.add_box(-0.45, 0.0, -0.45, 0.45, 0.02, 0.45, "drain_dark")
    for gx in (-0.3, -0.1, 0.1, 0.3):
        m.add_box(gx - 0.03, 0.02, -0.4, gx + 0.03, 0.03, 0.4, "steel_gray")
    models.append(m)

    # 14. Plain Sidewalk Plaza (4x4 beveled slab grid)
    m = ObjMesh("14_sidewalk_plain")
    add_base_slab(m, y_top=0.14, mat="curb_gray")
    for ix in range(4):
        for iz in range(4):
            x0, z0 = -4.0 + ix * 2.0 + 0.04, -4.0 + iz * 2.0 + 0.04
            m.add_box(x0, 0.14, z0, x0 + 1.92, 0.20, z0 + 1.92, "concrete_sidewalk")
    models.append(m)

    # 15. Sidewalk with Tree Planter
    m = ObjMesh("15_sidewalk_corner_planter")
    add_base_slab(m, y_top=0.20, mat="concrete_sidewalk")
    m.add_box(-1.3, 0.20, -1.3, 1.3, 0.38, -1.05, "brick_red")
    m.add_box(-1.3, 0.20, 1.05, 1.3, 0.38, 1.3, "brick_red")
    m.add_box(-1.3, 0.20, -1.05, -1.05, 0.38, 1.05, "brick_red")
    m.add_box(1.05, 0.20, -1.05, 1.3, 0.38, 1.05, "brick_red")
    m.add_box(-1.05, 0.20, -1.05, 1.05, 0.30, 1.05, "dirt_brown")
    models.append(m)

    # 16. Park Grass Tile
    m = ObjMesh("16_sidewalk_park_grass")
    add_base_slab(m, y_top=0.18, mat="curb_gray")
    m.add_box(-3.6, 0.18, -3.6, 3.6, 0.24, 3.6, "grass_green")
    # Border curb stones
    m.add_box(-4.0, 0.18, -4.0, 4.0, 0.26, -3.6, "concrete_sidewalk")
    m.add_box(-4.0, 0.18, 3.6, 4.0, 0.26, 4.0, "concrete_sidewalk")
    m.add_box(-4.0, 0.18, -3.6, -3.6, 0.26, 3.6, "concrete_sidewalk")
    m.add_box(3.6, 0.18, -3.6, 4.0, 0.26, 3.6, "concrete_sidewalk")
    models.append(m)

    # 17. Plaza Fountain Base
    m = ObjMesh("17_sidewalk_plaza_fountain_base")
    add_base_slab(m, y_top=0.20, mat="concrete_sidewalk")
    # Octagonal outer basin
    r = 2.4
    oct_pts = [(r * math.cos(i * math.pi / 4 + math.pi / 8), r * math.sin(i * math.pi / 4 + math.pi / 8)) for i in range(8)]
    m.add_prism(oct_pts, 0.20, 0.52, "curb_gray")
    r_in = 2.0
    oct_in = [(r_in * math.cos(i * math.pi / 4 + math.pi / 8), r_in * math.sin(i * math.pi / 4 + math.pi / 8)) for i in range(8)]
    m.add_prism(oct_in, 0.52, 0.56, "water_blue")
    m.add_box(-0.45, 0.56, -0.45, 0.45, 1.15, 0.45, "concrete_sidewalk")
    models.append(m)

    # 18. Parking Lot Tile (8 stalls + wheel stops)
    m = ObjMesh("18_parking_lot_single")
    add_base_slab(m, mat="asphalt_light")
    for side in (-1, 1):
        for iz in range(-2, 3):
            z_line = iz * 1.9
            if abs(z_line) <= 3.9:
                m.add_box(side * 1.5, 0.0, z_line - 0.04, side * 3.9, 0.015, z_line + 0.04, "paint_white")
        for iz in (-1, 0, 1, 2):
            zc = iz * 1.9 - 0.95
            m.add_box(side * 3.3, 0.0, zc - 0.65, side * 3.55, 0.12, zc + 0.65, "concrete_sidewalk")
    models.append(m)

    # 19. Parking Lot Curb-Cut Entrance
    m = ObjMesh("19_parking_lot_entrance")
    add_base_slab(m, mat="asphalt_light")
    add_sidewalk_strip(m, -4.0, -4.0, -1.8, -2.8)
    add_sidewalk_strip(m, 1.8, -4.0, 4.0, -2.8)
    # Sloped apron (-1.8..1.8)
    m.add_poly([(-1.8, 0.20, -4.0), (1.8, 0.20, -4.0), (1.8, 0.0, -2.8), (-1.8, 0.0, -2.8)], "concrete_sidewalk")
    m.add_box(-0.15, 0.0, -2.2, 0.15, 0.25, 0.2, "curb_gray")
    m.add_box(-0.2, 0.25, -1.2, 0.2, 1.8, -0.4, "hazard_orange")
    models.append(m)

    # 20. Street Tram Rail Straight
    m = ObjMesh("20_rail_track_straight")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 4.0)
    add_sidewalk_strip(m, 2.8, -4.0, 4.0, 4.0)
    for tz in range(-3, 4):
        m.add_box(-1.2, 0.0, tz * 1.1 - 0.12, 1.2, 0.04, tz * 1.1 + 0.12, "wood_brown")
    for rx in (-0.75, 0.75):
        m.add_box(rx - 0.06, 0.04, -4.0, rx + 0.06, 0.12, 4.0, "steel_gray")
    models.append(m)

    # 21. Street Tram Rail Corner (-Z to +X)
    m = ObjMesh("21_rail_track_corner")
    add_base_slab(m)
    add_sidewalk_strip(m, -4.0, -4.0, -2.8, 2.8)
    add_sidewalk_strip(m, -2.8, 2.8, 4.0, 4.0)
    m.add_box(-4.0, 0.0, 2.8, -2.8, 0.20, 4.0, "concrete_sidewalk")
    add_corner_quadrant(m, 1, -1)
    segs = 6
    for offset in (-0.75, 0.75):
        r = 4.0 - offset
        for i in range(segs):
            a0 = math.pi + (i / segs) * (math.pi / 2)
            a1 = math.pi + ((i + 1) / segs) * (math.pi / 2)
            p0 = (4.0 + r * math.cos(a0), -4.0 - r * math.sin(a0))
            p1 = (4.0 + r * math.cos(a1), -4.0 - r * math.sin(a1))
            m.add_angled_strip(p0, p1, 0.12, 0.02, 0.10, "steel_gray")
    models.append(m)

    # 22. Canal Water Straight
    m = ObjMesh("22_canal_water_straight")
    m.add_box(-4.0, -1.8, -4.0, 4.0, -1.4, 4.0, "concrete_dark")
    m.add_box(-2.4, -1.4, -4.0, 2.4, -0.60, 4.0, "water_blue")
    m.add_box(-4.0, -1.4, -4.0, -2.4, 0.35, 4.0, "curb_gray")
    m.add_box(2.4, -1.4, -4.0, 4.0, 0.35, 4.0, "curb_gray")
    m.add_box(-4.0, 0.35, -4.0, -2.3, 0.45, 4.0, "concrete_sidewalk")
    m.add_box(2.3, 0.35, -4.0, 4.0, 0.45, 4.0, "concrete_sidewalk")
    models.append(m)

    # 23. Pedestrian Canal Footbridge
    m = ObjMesh("23_canal_bridge_pedestrian")
    m.add_box(-4.0, -1.8, -4.0, 4.0, -1.4, 4.0, "concrete_dark")
    m.add_box(-2.4, -1.4, -4.0, 2.4, -0.60, 4.0, "water_blue")
    m.add_box(-4.0, -1.4, -4.0, -2.4, 0.40, 4.0, "curb_gray")
    m.add_box(2.4, -1.4, -4.0, 4.0, 0.40, 4.0, "curb_gray")
    # Stepped arched wooden walkway across X
    m.add_box(-3.5, 0.40, -1.1, -2.0, 0.65, 1.1, "wood_brown")
    m.add_box(-2.0, 0.65, -1.1, -0.8, 0.90, 1.1, "wood_brown")
    m.add_box(-0.8, 0.85, -1.1, 0.8, 1.10, 1.1, "wood_brown")
    m.add_box(0.8, 0.65, -1.1, 2.0, 0.90, 1.1, "wood_brown")
    m.add_box(2.0, 0.40, -1.1, 3.5, 0.65, 1.1, "wood_brown")
    # Handrail posts
    for px in (-2.5, -1.2, 0.0, 1.2, 2.5):
        py = 1.10 if abs(px) < 0.5 else (0.90 if abs(px) < 1.5 else 0.65)
        m.add_box(px - 0.08, py, -1.05, px + 0.08, py + 0.75, -0.90, "wood_brown")
        m.add_box(px - 0.08, py, 0.90, px + 0.08, py + 0.75, 1.05, "wood_brown")
    models.append(m)

    # 24. Construction Dirt Lot
    m = ObjMesh("24_construction_dirt_lot")
    add_base_slab(m, y_top=0.06, mat="dirt_brown")
    add_sidewalk_strip(m, -4.0, -4.0, 4.0, -3.4)
    add_sidewalk_strip(m, -4.0, 3.4, 4.0, 4.0)
    add_sidewalk_strip(m, -4.0, -3.4, -3.4, 3.4)
    add_sidewalk_strip(m, 3.4, -3.4, 4.0, 3.4)
    # Dirt mound
    m.add_box(-2.2, 0.06, -1.8, 0.5, 0.45, 1.2, "dirt_brown")
    m.add_box(-1.6, 0.06, -1.2, 0.0, 0.85, 0.7, "dirt_brown")
    # Survey stakes
    for sx, sz in ((-2.8, -2.8), (2.8, -2.8), (-2.8, 2.8), (2.8, 2.8)):
        m.add_box(sx - 0.06, 0.06, sz - 0.06, sx + 0.06, 0.65, sz + 0.06, "hazard_orange")
    models.append(m)

    # 25. Helipad Tile
    m = ObjMesh("25_helipad_tile")
    add_base_slab(m, y_top=0.20, mat="concrete_sidewalk")
    m.add_box(-3.6, 0.20, -3.6, 3.6, 0.22, 3.6, "concrete_dark")
    # Yellow octagon perimeter ring
    segs = 8
    for i in range(segs):
        a0 = i * (2 * math.pi / segs)
        a1 = (i + 1) * (2 * math.pi / segs)
        m.add_angled_strip((2.7 * math.cos(a0), 2.7 * math.sin(a0)), (2.7 * math.cos(a1), 2.7 * math.sin(a1)), 0.24, 0.22, 0.235, "paint_yellow")
    # Center white 'H'
    m.add_box(-1.2, 0.22, -1.5, -0.7, 0.24, 1.5, "paint_white")
    m.add_box(0.7, 0.22, -1.5, 1.2, 0.24, 1.5, "paint_white")
    m.add_box(-0.7, 0.22, -0.25, 0.7, 0.24, 0.25, "paint_white")
    # 4 corner beacon lights
    for cx in (-3.6, 3.6):
        for cz in (-3.6, 3.6):
            m.add_box(cx - 0.15, 0.20, cz - 0.15, cx + 0.15, 0.36, cz + 0.15, "hazard_orange")
    models.append(m)

    return export_batch("batch_01_roads_ground", models, write_files=write_files)


if __name__ == "__main__":
    build_all()